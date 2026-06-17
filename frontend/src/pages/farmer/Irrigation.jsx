import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getFarmlandsByFarmerNIC, getAllIrrigations, addIrrigation, updateFarmlandIrrigation } from '../../services/api';

export default function Irrigation() {
  const { logout, auth } = useAuth();
  const navigate = useNavigate();
  const [farmlands, setFarmlands] = useState([]);
  const [irrigations, setIrrigations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState('add');

  const [irrigationForm, setIrrigationForm] = useState({
    delivery: '',
    source: '',
    method: '',
    maintainernic: ''
  });

  const [assignForm, setAssignForm] = useState({
    farmlandid: '',
    systemid: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [farmladsRes, irrigationsRes] = await Promise.all([
        getFarmlandsByFarmerNIC(auth.nic),
        getAllIrrigations()
      ]);
      setFarmlands(farmladsRes.data.data || []);
      setIrrigations(irrigationsRes.data.data || []);
      if (farmladsRes.data.data && farmladsRes.data.data.length > 0) {
        setAssignForm({ ...assignForm, farmlandid: farmladsRes.data.data[0].farmlandid });
      }
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleAddIrrigation = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await addIrrigation(irrigationForm);
      alert('Irrigation method added successfully');
      setIrrigationForm({ delivery: '', source: '', method: '', maintainernic: '' });
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add irrigation');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAssignIrrigation = async (e) => {
    e.preventDefault();
    if (!assignForm.farmlandid || !assignForm.systemid) {
      alert('Please select both farmland and irrigation method');
      return;
    }
    
    // Check if farmland already has irrigation assigned and get confirmation
    const selectedFarmland = farmlands.find(f => f.farmlandid == assignForm.farmlandid);
    if (selectedFarmland?.irrigationMethod) {
      const confirmReassign = window.confirm(
        `This farmland already has irrigation method: "${selectedFarmland.irrigationMethod}". \nAssigning a new method will replace the current one. \nDo you want to continue?`
      );
      if (!confirmReassign) return;
    }
    
    setSubmitting(true);
    try {
      console.log('Assigning irrigation with data:', assignForm);
      await updateFarmlandIrrigation(assignForm.farmlandid, assignForm.systemid);
      alert('Irrigation assigned successfully');
      setAssignForm({ farmlandid: assignForm.farmlandid, systemid: '' });
      fetchData();
    } catch (err) {
      console.error('Error assigning irrigation:', err);
      alert(err.response?.data?.message || 'Failed to assign irrigation');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (loading) {
    return (
      <div className="min-h-screen page-wrapper flex flex-col items-center justify-center gap-4">
        <div className="spinner"></div>
        <p className="text-stone/60 text-sm fade-in">Loading irrigation data...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen page-wrapper">
      {/* Navbar */}
      <nav className="topnav">
        <div className="nav-content">
          <div>
            <p style={{fontSize:'0.75rem', color:'#52B788', fontWeight:600, letterSpacing:'0.08em', textTransform:'uppercase', marginBottom:'2px', margin:0}}>
              🌾 CropMaster
            </p>
            <h1 style={{fontFamily:'Georgia, serif', fontSize:'1.3rem', fontWeight:700, color:'#1B4332', margin:0}}>
              Irrigation Management
            </h1>
          </div>
        </div>
        <div className="nav-user">
          <div className="nav-user-label">Logged in as</div>
          <div className="nav-user-name">{auth?.nic || 'Farmer'}</div>
        </div>
        <div className="flex gap-2" style={{ marginLeft: 'auto' }}>
          <button onClick={() => navigate('/farmerhome')} className="btn-secondary">Back to Dashboard</button>
          <button onClick={handleLogout} className="btn-logout">Logout</button>
        </div>
      </nav>

      {/* Page Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Page Header */}
        <div className="page-header">
          <h1 className="page-title">Irrigation Management</h1>
          <p className="page-subtitle">Create and assign irrigation methods to your farmlands</p>
          <div className="breadcrumb">
            <a href="/farmerhome" style={{ cursor: 'pointer' }}>Dashboard</a>
            <span>/</span>
            <span>Irrigation Management</span>
          </div>
          <div className="divider" />
        </div>

        {error && <div className="alert-error mb-6 fade-in">{error}</div>}

        {farmlands.length === 0 ? (
          <div className="card text-center py-12">
            <p className="text-stone/60">No farmlands assigned. Contact your landowner.</p>
          </div>
        ) : (
          <div>
            <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
              <button
                onClick={() => setActiveTab('add')}
                className={activeTab === 'add' ? 'btn-primary' : 'btn-secondary'}
              >
                Create Irrigation
              </button>
              <button
                onClick={() => setActiveTab('assign')}
                className={activeTab === 'assign' ? 'btn-primary' : 'btn-secondary'}
              >
                Assign to Farmland
              </button>
            </div>

            {activeTab === 'add' && (
              <div className="form-panel" style={{ maxWidth: '600px' }}>
                <h3>Create Irrigation Method</h3>
                <form onSubmit={handleAddIrrigation} className="space-y-4">
                  <div className="form-group">
                    <label>Delivery Method *</label>
                    <input
                      type="text"
                      value={irrigationForm.delivery}
                      onChange={(e) => setIrrigationForm({ ...irrigationForm, delivery: e.target.value })}
                      placeholder="e.g., Drip, Sprinkler, Flood"
                      className="input-field"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Water Source *</label>
                    <input
                      type="text"
                      value={irrigationForm.source}
                      onChange={(e) => setIrrigationForm({ ...irrigationForm, source: e.target.value })}
                      placeholder="e.g., Well, Canal, Bore"
                      className="input-field"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Method Details *</label>
                    <input
                      type="text"
                      value={irrigationForm.method}
                      onChange={(e) => setIrrigationForm({ ...irrigationForm, method: e.target.value })}
                      placeholder="e.g., Automated, Manual"
                      className="input-field"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Maintainer NIC *</label>
                    <input
                      type="text"
                      value={irrigationForm.maintainernic}
                      onChange={(e) => setIrrigationForm({ ...irrigationForm, maintainernic: e.target.value })}
                      placeholder="e.g., 12345-1234567-1"
                      className="input-field"
                      required
                    />
                  </div>

                  <button type="submit" className="btn-primary" style={{ marginTop: '1.5rem' }} disabled={submitting}>
                    {submitting ? 'Saving...' : 'Create Method'}
                  </button>
                </form>
              </div>
            )}

            {activeTab === 'assign' && (
              <div className="form-panel" style={{ maxWidth: '600px' }}>
                <h3>Assign Irrigation to Farmland</h3>
                
                {assignForm.farmlandid && farmlands.find(f => f.farmlandid == assignForm.farmlandid) && (
                  <div style={{ marginBottom: '1.5rem', padding: '1rem', backgroundColor: '#dbeafe', border: '1px solid #93c5fd', borderRadius: '0.5rem' }}>
                    <p style={{ fontSize: '0.875rem', fontWeight: '600', color: '#1e3a8a', marginBottom: '0.25rem' }}>Current Assignment:</p>
                    <p style={{ fontSize: '0.875rem', color: '#1e40af' }}>
                      {farmlands.find(f => f.farmlandid == assignForm.farmlandid)?.irrigationMethod 
                        ? `Method: ${farmlands.find(f => f.farmlandid == assignForm.farmlandid)?.irrigationMethod}` 
                        : 'No irrigation method currently assigned'}
                    </p>
                  </div>
                )}
                
                <form onSubmit={handleAssignIrrigation} className="space-y-4">
                  <div className="form-group">
                    <label>Select Farmland *</label>
                    <select
                      value={assignForm.farmlandid}
                      onChange={(e) => setAssignForm({ ...assignForm, farmlandid: e.target.value })}
                      className="select-field"
                      required
                    >
                      {farmlands.map(f => (
                        <option key={f.farmlandid} value={f.farmlandid}>
                          {f.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Select Irrigation Method *</label>
                    <select
                      value={assignForm.systemid}
                      onChange={(e) => setAssignForm({ ...assignForm, systemid: e.target.value })}
                      className="select-field"
                      required
                    >
                      <option value="">Choose method...</option>
                      {irrigations.map(i => (
                        <option key={i.systemid} value={i.systemid}>
                          {i.delivery} ({i.source})
                        </option>
                      ))}
                    </select>
                  </div>

                  <button type="submit" className="btn-primary" style={{ marginTop: '1.5rem' }} disabled={submitting}>
                    {submitting ? 'Saving...' : 'Assign'}
                  </button>
                </form>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
