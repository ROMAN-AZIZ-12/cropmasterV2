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
  const [activeTab, setActiveTab] = useState('add');

  const [irrigationForm, setIrrigationForm] = useState({
    delivery: '',
    source: '',
    method: '',
    maintainer: ''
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
    try {
      await addIrrigation(irrigationForm);
      alert('Irrigation method added successfully');
      setIrrigationForm({ delivery: '', source: '', method: '', maintainer: '' });
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add irrigation');
    }
  };

  const handleAssignIrrigation = async (e) => {
    e.preventDefault();
    if (!assignForm.farmlandid || !assignForm.systemid) {
      alert('Please select both farmland and irrigation method');
      return;
    }
    try {
      console.log('Assigning irrigation with data:', assignForm);
      await updateFarmlandIrrigation(assignForm.farmlandid, assignForm.systemid);
      alert('Irrigation assigned successfully');
      setAssignForm({ farmlandid: assignForm.farmlandid, systemid: '' });
      fetchData();
    } catch (err) {
      console.error('Error assigning irrigation:', err);
      alert(err.response?.data?.message || 'Failed to assign irrigation');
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
      <nav className="topnav">
        <div className="nav-title">💧 Irrigation Management</div>
        <div className="flex gap-3">
          <button onClick={() => navigate('/farmerhome')} className="btn-outline">Back</button>
          <button onClick={handleLogout} className="btn-primary-sm" style={{background: 'linear-gradient(135deg, #E63946 0%, #A92A2A 100%)'}}>Logout</button>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-12">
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
                Create Method
              </button>
              <button
                onClick={() => setActiveTab('assign')}
                className={`px-6 py-2 rounded-lg font-semibold transition-all ${activeTab === 'assign' ? 'btn-primary text-white' : 'btn-outline'}`}
              >
                Assign to Farmland
              </button>
            </div>

            {activeTab === 'add' && (
              <div className="card max-w-2xl\">
                <h2 className="font-display text-2xl text-primary mb-6">Create Irrigation Method</h2>
                <form onSubmit={handleAddIrrigation} className="space-y-5\">
                  <div>
                    <label className="label-style">Delivery Method *</label>
                    <input
                      type="text"
                      value={irrigationForm.delivery}
                      onChange={(e) => setIrrigationForm({ ...irrigationForm, delivery: e.target.value })}
                      placeholder="e.g., Drip, Sprinkler, Flood"
                      className="input-field mt-1"
                      required
                    />
                  </div>

                  <div>
                    <label className="label-style">Water Source *</label>
                    <input
                      type="text"
                      value={irrigationForm.source}
                      onChange={(e) => setIrrigationForm({ ...irrigationForm, source: e.target.value })}
                      placeholder="e.g., Well, Canal, Bore"
                      className="input-field mt-1"
                      required
                    />
                  </div>

                  <div>
                    <label className="label-style">Method Details *</label>
                    <input
                      type="text"
                      value={irrigationForm.method}
                      onChange={(e) => setIrrigationForm({ ...irrigationForm, method: e.target.value })}
                      placeholder="e.g., Automated, Manual"
                      className="input-field mt-1"
                      required
                    />
                  </div>

                  <div>
                    <label className="label-style">Maintainer *</label>
                    <input
                      type="text"
                      value={irrigationForm.maintainer}
                      onChange={(e) => setIrrigationForm({ ...irrigationForm, maintainer: e.target.value })}
                      placeholder="e.g., Local authority, Self"
                      className="input-field mt-1"
                      required
                    />
                  </div>

                  <button type="submit" className="btn-primary w-full">Create Method</button>
                </form>
              </div>
            )}

            {activeTab === 'assign' && (
              <div className="card max-w-2xl">
                <h2 className="font-display text-2xl text-primary mb-6">Assign Irrigation to Farmland</h2>
                <form onSubmit={handleAssignIrrigation} className="space-y-5">
                  <div>
                    <label className="label-style">Select Farmland *</label>
                    <select
                      value={assignForm.farmlandid}
                      onChange={(e) => setAssignForm({ ...assignForm, farmlandid: e.target.value })}
                      className="select-field mt-1"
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
                    <label className="label-style">Select Irrigation Method *</label>
                    <select
                      value={assignForm.systemid}
                      onChange={(e) => setAssignForm({ ...assignForm, systemid: e.target.value })}
                      className="select-field mt-1"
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

                  <button type="submit" className="btn-primary w-full">Assign</button>
                </form>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
