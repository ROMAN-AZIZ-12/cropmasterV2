import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getFarmlandsByFarmerNIC, getAllHarvests, addHarvest, updateFarmlandHarvest } from '../../services/api';

export default function Harvest() {
  const { logout, auth } = useAuth();
  const navigate = useNavigate();
  const [farmlands, setFarmlands] = useState([]);
  const [harvests, setHarvests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('add');

  const [harvestForm, setHarvestForm] = useState({
    method: '',
    time: '',
    cost: ''
  });

  const [assignForm, setAssignForm] = useState({
    farmlandid: '',
    methodid: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [farmladsRes, harvestsRes] = await Promise.all([
        getFarmlandsByFarmerNIC(auth.nic),
        getAllHarvests()
      ]);
      setFarmlands(farmladsRes.data.data || []);
      setHarvests(harvestsRes.data.data || []);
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

  const handleAddHarvest = async (e) => {
    e.preventDefault();
    try {
      await addHarvest({
        ...harvestForm,
        cost: parseFloat(harvestForm.cost)
      });
      alert('Harvest method added successfully');
      setHarvestForm({ method: '', time: '', cost: '' });
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add harvest method');
    }
  };

  const handleAssignHarvest = async (e) => {
    e.preventDefault();
    if (!assignForm.methodid) {
      alert('Please select a harvest method');
      return;
    }
    try {
      await updateFarmlandHarvest(assignForm.farmlandid, assignForm.methodid);
      alert('Harvest method assigned successfully');
      setAssignForm({ farmlandid: assignForm.farmlandid, methodid: '' });
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to assign harvest method');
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
        <p className="text-stone/60 text-sm fade-in">Loading harvest data...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen page-wrapper">
      <nav className="topnav">
        <div className="nav-title">🌾 Harvest Management</div>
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
              <div className="card max-w-2xl">
                <h2 className="font-display text-2xl text-primary mb-6">Create Harvest Method</h2>
                <form onSubmit={handleAddHarvest} className="space-y-5">
                  <div>
                    <label className="label-style">Harvest Method *</label>
                    <input
                      type="text"
                      value={harvestForm.method}
                      onChange={(e) => setHarvestForm({ ...harvestForm, method: e.target.value })}
                      placeholder="e.g., Manual, Mechanical"
                      className="input-field mt-1"
                      required
                    />
                  </div>

                  <div>
                    <label className="label-style">Harvest Time (days) *</label>
                    <input
                      type="number"
                      value={harvestForm.time}
                      onChange={(e) => setHarvestForm({ ...harvestForm, time: e.target.value })}
                      placeholder="e.g., 180"
                      className="input-field mt-1"
                      required
                    />
                  </div>

                  <div>
                    <label className="label-style">Estimated Cost *</label>
                    <input
                      type="number"
                      step="0.01"
                      value={harvestForm.cost}
                      onChange={(e) => setHarvestForm({ ...harvestForm, cost: e.target.value })}
                      placeholder="e.g., 5000"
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
                <h2 className="font-display text-2xl text-primary mb-6">Assign Harvest to Farmland</h2>
                <form onSubmit={handleAssignHarvest} className="space-y-5">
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
                    <label className="label-style">Select Harvest Method *</label>
                    <select
                      value={assignForm.methodid}
                      onChange={(e) => setAssignForm({ ...assignForm, methodid: e.target.value })}
                      className="select-field mt-1"
                      required
                    >
                      <option value="">Choose method...</option>
                      {harvests.map(h => (
                        <option key={h.methodid} value={h.methodid}>
                          {h.method} (NPK: {h.time}d, ${h.cost})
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
