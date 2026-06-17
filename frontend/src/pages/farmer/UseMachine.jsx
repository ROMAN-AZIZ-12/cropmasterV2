import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getFarmlandsByFarmerNIC, getAllMachineries, addMachinery, recordMachineryUsage } from '../../services/api';

export default function UseMachine() {
  const { logout, auth } = useAuth();
  const navigate = useNavigate();
  const [farmlands, setFarmlands] = useState([]);
  const [machineries, setMachineries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState('add');

  const [machineryForm, setMachineryForm] = useState({
    name: '',
    type: '',
    cost: '',
    envir_impact: '',
    safety_info: ''
  });

  const [usageForm, setUsageForm] = useState({
    farmlandid: '',
    machineid: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [farmladsRes, machineriesRes] = await Promise.all([
        getFarmlandsByFarmerNIC(auth.nic),
        getAllMachineries()
      ]);
      setFarmlands(farmladsRes.data.data || []);
      setMachineries(machineriesRes.data.data || []);
      if (farmladsRes.data.data && farmladsRes.data.data.length > 0) {
        setUsageForm({ ...usageForm, farmlandid: farmladsRes.data.data[0].farmlandid });
      }
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleAddMachinery = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await addMachinery({
        ...machineryForm,
        cost: parseFloat(machineryForm.cost)
      });
      alert('Machinery added successfully');
      setMachineryForm({ name: '', type: '', cost: '', envir_impact: '', safely: '' });
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add machinery');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRecordUsage = async (e) => {
    e.preventDefault();
    if (!usageForm.farmlandid || !usageForm.machineid) {
      alert('Please select both farmland and machinery');
      return;
    }
    setSubmitting(true);
    try {
      const machineryData = {
        farmlandid: parseInt(usageForm.farmlandid),
        machineryid: parseInt(usageForm.machineid),
        machinery_name: machineries.find(m => m.machineid === parseInt(usageForm.machineid))?.name,
        nic: auth.nic,
        date: new Date().toISOString().split('T')[0]
      };
      console.log('Recording machinery usage with data:', machineryData);
      await recordMachineryUsage(machineryData);
      alert('Machinery usage recorded successfully');
      setUsageForm({ farmlandid: usageForm.farmlandid, machineid: '' });
      fetchData();
    } catch (err) {
      console.error('Error recording machinery usage:', err);
      alert(err.response?.data?.message || 'Failed to record usage');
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
        <p className="text-stone/60 text-sm fade-in">Loading machinery data...</p>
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
              Machinery Management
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
          <h1 className="page-title">Machinery Management</h1>
          <p className="page-subtitle">Add machinery to catalog and record machinery usage on farmlands</p>
          <div className="breadcrumb">
            <a href="/farmerhome" style={{ cursor: 'pointer' }}>Dashboard</a>
            <span>/</span>
            <span>Machinery Management</span>
          </div>
          <div className="divider"></div>
        </div>
        {error && <div className="alert-error mb-8 fade-in">{error}</div>}

        {farmlands.length === 0 ? (
          <div className="card text-center py-12 fade-in">
            <p className="text-stone/60">No farmlands assigned. Contact your landowner.</p>
          </div>
        ) : (
          <div className="fade-in">
            <div className="flex gap-3 mb-8">
              <button
                onClick={() => setActiveTab('add')}
                className={`px-6 py-2 rounded-lg font-semibold transition-all ${activeTab === 'add' ? 'btn-primary text-white' : 'btn-outline'}`}
              >
                Add Machinery
              </button>
              <button
                onClick={() => setActiveTab('record')}
                className={`px-6 py-2 rounded-lg font-semibold transition-all ${activeTab === 'record' ? 'btn-primary text-white' : 'btn-outline'}`}
              >
                Record Usage
              </button>
            </div>

            {activeTab === 'add' && (
              <div className="card max-w-2xl">
                <h2 className="font-display text-2xl text-primary mb-6">Add Machinery to Catalog</h2>
                <form onSubmit={handleAddMachinery} className="space-y-5">
                  <div>
                    <label className="block text-sm font-medium mb-1">Machinery Name *</label>
                    <input
                      type="text"
                      value={machineryForm.name}
                      onChange={(e) => setMachineryForm({ ...machineryForm, name: e.target.value })}
                      placeholder="e.g., Tractor"
                      className="input-field"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Type *</label>
                    <input
                      type="text"
                      value={machineryForm.type}
                      onChange={(e) => setMachineryForm({ ...machineryForm, type: e.target.value })}
                      placeholder="e.g., Agricultural"
                      className="input-field"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Cost *</label>
                    <input
                      type="number"
                      step="0.01"
                      value={machineryForm.cost}
                      onChange={(e) => setMachineryForm({ ...machineryForm, cost: e.target.value })}
                      placeholder="e.g., 50000"
                      className="input-field"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Environmental Impact *</label>
                    <textarea
                      value={machineryForm.envir_impact}
                      onChange={(e) => setMachineryForm({ ...machineryForm, envir_impact: e.target.value })}
                      placeholder="Environmental impact information..."
                      className="input-field"
                      rows="3"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Safety Information *</label>
                    <textarea
                      value={machineryForm.safely}
                      onChange={(e) => setMachineryForm({ ...machineryForm, safely: e.target.value })}
                      placeholder="Safety precautions..."
                      className="input-field"
                      rows="3"
                      required
                    />
                  </div>

                  <button type="submit" className="btn-primary w-full" disabled={submitting}>
                    {submitting ? 'Saving...' : 'Add Machinery'}
                  </button>
                </form>
              </div>
            )}

            {activeTab === 'record' && (
              <div className="card max-w-2xl">
                <h2 className="text-xl font-bold text-primary mb-6">Record Machinery Usage</h2>
                <form onSubmit={handleRecordUsage} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Select Farmland *</label>
                    <select
                      value={usageForm.farmlandid}
                      onChange={(e) => setUsageForm({ ...usageForm, farmlandid: e.target.value })}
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

                  <div>
                    <label className="block text-sm font-medium mb-1">Select Machinery *</label>
                    <select
                      value={usageForm.machineid}
                      onChange={(e) => setUsageForm({ ...usageForm, machineid: e.target.value })}
                      className="select-field"
                      required
                    >
                      <option value="">Choose machinery...</option>
                      {machineries.map(m => (
                        <option key={m.machineid} value={m.machineid}>
                          {m.name} (${m.cost})
                        </option>
                      ))}
                    </select>
                  </div>

                  <button type="submit" className="btn-primary w-full" disabled={submitting}>
                    {submitting ? 'Saving...' : 'Record Usage'}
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
