import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getFarmlandsByOwnerNIC, getAllFarmers, addFarmland, updateFarmlandFarmer, getDashboardStats, getUnassignedFarmers } from '../../services/api';

export default function OwnerHome() {
  const { logout, auth } = useAuth();
  const navigate = useNavigate();
  const [farmlands, setFarmlands] = useState([]);
  const [farmers, setFarmers] = useState([]);
  const [unassignedFarmers, setUnassignedFarmers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Modal states
  const [showAddFarmland, setShowAddFarmland] = useState(false);
  const [showAssignFarmer, setShowAssignFarmer] = useState(false);
  const [selectedFarmland, setSelectedFarmland] = useState(null);

  // Form states
  const [newFarmland, setNewFarmland] = useState({ name: '', size: '', location: '' });
  const [selectedFarmer, setSelectedFarmer] = useState('');

  const [stats, setStats] = useState({
    totalFarmlands: 0,
    cultivatedFarmlands: 0,
    uncultivatedFarmlands: 0,
    totalFarmers: 0,
    experiencedFarmers: 0,
    inexperiencedFarmers: 0
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [farmladsRes, farmersRes, unassignedRes, statsRes] = await Promise.all([
        getFarmlandsByOwnerNIC(auth.nic),
        getAllFarmers(),
        getUnassignedFarmers(),
        getDashboardStats()
      ]);

      const farmlandsData = farmladsRes.data.data || [];
      const farmersData = farmersRes.data.data || [];
      const unassignedData = unassignedRes.data.data || [];
      const statsData = statsRes.data.data || {};

      console.log('[DEBUG] Farmlands Data:', farmlandsData);
      console.log('[DEBUG] Unassigned farmers:', unassignedData);
      if (farmlandsData.length > 0) {
        console.log('[DEBUG] First farmland object structure:', farmlandsData[0]);
      }
      console.log('[DEBUG] All farmers Data:', farmersData);
      console.log('[DEBUG] Dashboard Stats:', statsData);

      setFarmlands(farmlandsData);
      setFarmers(farmersData);
      setUnassignedFarmers(unassignedData);
      setStats(statsData);
      setError('');
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleAddFarmland = async (e) => {
    e.preventDefault();
    try {
      console.log('[DEBUG] Adding farmland with ownerNIC:', auth.nic);
      await addFarmland({
        name: newFarmland.name,
        size: parseFloat(newFarmland.size),
        location: newFarmland.location,
        ownerNIC: auth.nic
      });
      alert('Farmland added successfully');
      setShowAddFarmland(false);
      setNewFarmland({ name: '', size: '', location: '' });
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add farmland');
    }
  };

  const handleAssignFarmer = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!selectedFarmland || !selectedFarmland.farmlandid) {
      alert('Please select a farmland');
      return;
    }
    if (!selectedFarmer) {
      alert('Please select a farmer');
      return;
    }
    
    // CRITICAL: Verify selected farmland belongs to this owner
    const farmlandBelongsToOwner = farmlands.some(
      f => f.farmlandid === selectedFarmland?.farmlandid
    );
    if (!farmlandBelongsToOwner) {
      console.error('[VALIDATION] Attempted to assign farmers to farmland not owned by this owner');
      alert('You can only assign farmers to your own farmlands.');
      return;
    }
    
    // Debug logging
    console.log('[DEBUG] Assigning farmer:', { farmlandid: selectedFarmland.farmlandid, farmerNic: selectedFarmer });
    console.log('[DEBUG] Selected farmland object:', selectedFarmland);
    
    try {
      await updateFarmlandFarmer(selectedFarmland.farmlandid, selectedFarmer);
      alert('Farmer assigned successfully');
      setShowAssignFarmer(false);
      setSelectedFarmer('');
      setSelectedFarmland(null);
      fetchData();
    } catch (err) {
      console.error('Error assigning farmer:', err);
      alert(err.response?.data?.message || 'Failed to assign farmer');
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
        <p className="text-stone/60 text-sm fade-in">Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen page-wrapper">
      {/* Navbar */}
      <nav className="topnav">
        <div>
          <div className="nav-title">🏘️ Landowner Dashboard</div>
          <div className="nav-subtitle">Welcome, {auth.userName}</div>
        </div>
        <button onClick={handleLogout} className="btn-primary-sm" style={{background: 'linear-gradient(135deg, #E63946 0%, #A92A2A 100%)'}}>
          Logout
        </button>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-12">
        {error && <div className="alert-error mb-8 fade-in">{error}</div>}

        {/* Statistics Section */}
        <div className="mb-12 fade-in">
          <h2 className="font-display text-3xl text-primary mb-8">Dashboard Overview</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="card bg-gradient-to-br from-green-50 to-emerald-50 border-l-4 border-primary hover:shadow-2xl hover:scale-105 transition-all">
              <p className="text-xs uppercase font-bold text-primary/60 tracking-widest">🌾 Total Farmlands</p>
              <p className="text-5xl font-bold text-primary mt-4 mb-2">{stats.totalFarmlands}</p>
              <p className="text-xs text-primary/40">Managed properties</p>
            </div>
            <div className="card bg-gradient-to-br from-emerald-50 to-teal-50 border-l-4 border-secondary hover:shadow-2xl hover:scale-105 transition-all">
              <p className="text-xs uppercase font-bold text-secondary/60 tracking-widest">🌱 Cultivated</p>
              <p className="text-5xl font-bold text-secondary mt-4 mb-2">{stats.cultivatedFarmlands}</p>
              <p className="text-xs text-secondary/40">Active cultivation</p>
            </div>
            <div className="card bg-gradient-to-br from-amber-50 to-orange-50 border-l-4 border-warning hover:shadow-2xl hover:scale-105 transition-all">
              <p className="text-xs uppercase font-bold text-warning/60 tracking-widest">⚠️ Uncultivated</p>
              <p className="text-5xl font-bold text-warning mt-4 mb-2">{stats.uncultivatedFarmlands}</p>
              <p className="text-xs text-warning/40">Awaiting assignment</p>
            </div>
            <div className="card bg-gradient-to-br from-green-50 to-emerald-50 border-l-4 border-primary hover:shadow-2xl hover:scale-105 transition-all">
              <p className="text-xs uppercase font-bold text-primary/60 tracking-widest">👨‍🌾 Total Farmers</p>
              <p className="text-5xl font-bold text-primary mt-4 mb-2">{stats.totalFarmers}</p>
              <p className="text-xs text-primary/40">Team members</p>
            </div>
            <div className="card bg-gradient-to-br from-emerald-50 to-teal-50 border-l-4 border-secondary hover:shadow-2xl hover:scale-105 transition-all">
              <p className="text-xs uppercase font-bold text-secondary/60 tracking-widest">⭐ Experienced</p>
              <p className="text-5xl font-bold text-secondary mt-4 mb-2">{stats.experiencedFarmers}</p>
              <p className="text-xs text-secondary/40">Expert level</p>
            </div>
            <div className="card bg-gradient-to-br from-amber-50 to-orange-50 border-l-4 border-warning hover:shadow-2xl hover:scale-105 transition-all">
              <p className="text-xs uppercase font-bold text-warning/60 tracking-widest">📚 Inexperienced</p>
              <p className="text-5xl font-bold text-warning mt-4 mb-2">{stats.inexperiencedFarmers}</p>
              <p className="text-xs text-warning/40">Growing team</p>
            </div>
          </div>
        </div>

        {/* Management Tables */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 fade-in">
          {/* Farmlands Table */}
          <div className="card shadow-lg overflow-hidden">
            <h3 className="font-display text-2xl text-primary mb-6 pb-4 border-b-2 border-primary">🌾 My Farmlands</h3>
            {farmlands.length === 0 ? (
              <p className="text-stone/60 text-sm">No farmlands yet. Click "Add Farmland" below.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-gradient-to-r from-primary/10 to-primary/5 border-b-2 border-primary">
                      <th className="px-6 py-4 text-left font-bold text-primary">Name</th>
                      <th className="px-6 py-4 text-left font-bold text-primary">Size</th>
                      <th className="px-6 py-4 text-left font-bold text-primary">Farmer</th>
                    </tr>
                  </thead>
                  <tbody>
                    {farmlands.slice(0, 5).map(farmland => (
                      <tr key={farmland.farmlandid} className="border-b border-light hover:bg-primary/5 transition-colors">
                        <td className="px-6 py-4 font-semibold text-stone">{farmland.name}</td>
                        <td className="px-6 py-4 text-stone/70 font-medium">{farmland.size} acres</td>
                        <td className="px-6 py-4 text-stone/70">{farmland.farmerName ? `👨‍🌾 ${farmland.farmerName}` : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Farmers Table */}
          <div className="card shadow-lg overflow-hidden">
            <h3 className="font-display text-2xl text-primary mb-6 pb-4 border-b-2 border-primary">👨‍🌾 Available Farmers</h3>
            {farmers.length === 0 ? (
              <p className="text-stone/60 text-sm">No farmers registered yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-gradient-to-r from-primary/10 to-primary/5 border-b-2 border-primary">
                      <th className="px-6 py-4 text-left font-bold text-primary">Name</th>
                      <th className="px-6 py-4 text-left font-bold text-primary">Experience</th>
                    </tr>
                  </thead>
                  <tbody>
                    {farmers.slice(0, 5).map(farmer => (
                      <tr key={farmer.farmerid} className="border-b border-light hover:bg-primary/5 transition-colors">
                        <td className="px-6 py-4 font-semibold text-stone">{farmer.name}</td>
                        <td className="px-6 py-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                            farmer.experince && farmer.experince.toLowerCase() === 'experienced' 
                              ? 'bg-secondary/20 text-secondary' 
                              : 'bg-warning/20 text-warning'
                          }`}>
                            {farmer.experince || 'N/A'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Management Actions */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6 fade-in">
          <button onClick={() => setShowAddFarmland(true)} className="card hover:shadow-2xl hover:scale-105 transition-all cursor-pointer p-8 text-center bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200">
            <p className="text-6xl mb-4">🌾</p>
            <h4 className="font-display text-2xl text-primary mb-2 font-bold">Add Farmland</h4>
            <p className="text-sm text-stone/60">Create and manage new farmlands</p>
          </button>
          <button onClick={() => farmlands.length > 0 ? setShowAssignFarmer(true) : alert('Please add a farmland first')} className="card hover:shadow-2xl hover:scale-105 transition-all cursor-pointer p-8 text-center bg-gradient-to-br from-blue-50 to-cyan-50 border-2 border-blue-200">
            <p className="text-6xl mb-4">👨‍🌾</p>
            <h4 className="font-display text-2xl text-primary mb-2 font-bold">Assign Farmers</h4>
            <p className="text-sm text-stone/60">Assign farmers to farmlands</p>
          </button>
        </div>
      </div>

      {/* Add Farmland Modal */}
      {showAddFarmland && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="card max-w-md w-full shadow-2xl bg-gradient-to-br from-white to-light/10">
            <h2 className="font-display text-3xl text-primary mb-6 font-bold">🌾 Add New Farmland</h2>
            <form onSubmit={handleAddFarmland} className="space-y-5">
              <div>
                <label className="label-style font-semibold">Farmland Name *</label>
                <input
                  type="text"
                  value={newFarmland.name}
                  onChange={(e) => setNewFarmland({ ...newFarmland, name: e.target.value })}
                  placeholder="e.g., Field A"
                  className="input-field mt-2 py-3 text-base"
                  required
                />
              </div>
              <div>
                <label className="label-style font-semibold">Size (acres) *</label>
                <input
                  type="number"
                  step="0.1"
                  value={newFarmland.size}
                  onChange={(e) => setNewFarmland({ ...newFarmland, size: e.target.value })}
                  placeholder="e.g., 5.5"
                  className="input-field mt-2 py-3 text-base"
                  required
                />
              </div>
              <div>
                <label className="label-style font-semibold">Location *</label>
                <input
                  type="text"
                  value={newFarmland.location}
                  onChange={(e) => setNewFarmland({ ...newFarmland, location: e.target.value })}
                  placeholder="e.g., North Field"
                  className="input-field mt-2 py-3 text-base"
                  required
                />
              </div>
              <div className="flex gap-3 mt-8 pt-4 border-t border-light">
                <button type="submit" className="btn-primary flex-1 py-3 text-base font-bold">Add Farmland</button>
                <button type="button" onClick={() => setShowAddFarmland(false)} className="btn-outline flex-1 py-3 text-base font-bold">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Assign Farmer Modal */}
      {showAssignFarmer && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="card max-w-md w-full shadow-2xl bg-gradient-to-br from-white to-light/10">
            <h2 className="font-display text-3xl text-primary mb-6 font-bold">👨‍🌾 Assign Farmer to Farmland</h2>
            <form onSubmit={handleAssignFarmer} className="space-y-5">
              <div>
                <label className="label-style font-semibold">Select Farmland *</label>
                <select
                  value={selectedFarmland?.farmlandid || ''}
                  onChange={(e) => {
                    const farmland = farmlands.find(f => f.farmlandid === parseInt(e.target.value));
                    setSelectedFarmland(farmland);
                  }}
                  className="select-field mt-2 py-3 text-base"
                  required
                >
                  <option value="">Choose a farmland...</option>
                  {farmlands.map(f => (
                    <option key={f.farmlandid} value={f.farmlandid}>
                      {f.name} {f.farmerName ? `(assigned to ${f.farmerName})` : '(unassigned)'}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label-style font-semibold">Select Farmer *</label>
                <select
                  value={selectedFarmer}
                  onChange={(e) => setSelectedFarmer(e.target.value)}
                  className="select-field mt-2 py-3 text-base"
                  required
                >
                  <option value="">Choose a farmer...</option>
                  {unassignedFarmers.map(f => (
                    <option key={f.farmerid} value={f.nic}>
                      {f.name}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-stone/50 mt-3 bg-smoke/30 px-3 py-2 rounded">
                  ℹ️ Only showing farmers not currently assigned to any farmland.
                </p>
              </div>
              <div className="flex gap-3 mt-8 pt-4 border-t border-light">
                <button type="submit" className="btn-primary flex-1 py-3 text-base font-bold">Assign</button>
                <button type="button" onClick={() => { setShowAssignFarmer(false); setSelectedFarmer(''); setSelectedFarmland(null); }} className="btn-outline flex-1 py-3 text-base font-bold">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
