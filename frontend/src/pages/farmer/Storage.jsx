import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getFarmlandsByFarmerNIC, getAllStorages, addStorage, updateFarmlandStorage } from '../../services/api';

export default function Storage() {
  const { logout, auth } = useAuth();
  const navigate = useNavigate();
  const [farmlands, setFarmlands] = useState([]);
  const [storages, setStorages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState('add');

  const [storageForm, setStorageForm] = useState({
    name: '',
    location: '',
    capacity: '',
    humidity: '',
    temperature: ''
  });

  const [assignForm, setAssignForm] = useState({
    farmlandid: '',
    storageid: ''
  });

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchData = async () => {
    try {
      const [farmladsRes, storagesRes] = await Promise.all([
        getFarmlandsByFarmerNIC(auth.nic),
        getAllStorages()
      ]);
      setFarmlands(farmladsRes.data.data || []);
      setStorages(storagesRes.data.data || []);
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

  const handleAddStorage = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await addStorage({
        ...storageForm,
        capacity: parseFloat(storageForm.capacity),
        humidity: parseFloat(storageForm.humidity),
        temperature: parseFloat(storageForm.temperature)
      });
      alert('Storage facility added successfully');
      setStorageForm({ name: '', location: '', capacity: '', humidity: '', temperature: '' });
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add storage');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAssignStorage = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!assignForm.farmlandid || assignForm.farmlandid === 'undefined') {
      alert('Please select a farmland');
      return;
    }
    if (!assignForm.storageid || assignForm.storageid === 'undefined') {
      alert('Please select a storage facility');
      return;
    }
    
    // Check if farmland already has storage assigned and get confirmation
    const selectedFarmland = farmlands.find(f => f.farmlandid == assignForm.farmlandid);
    if (selectedFarmland?.storageName) {
      const confirmReassign = window.confirm(
        `This farmland already has storage: "${selectedFarmland.storageName}". \nAssigning a new storage will replace the current one. \nDo you want to continue?`
      );
      if (!confirmReassign) return;
    }
    
    setSubmitting(true);
    // Debug logging
    console.log('Storage assignment data:', {
      farmlandid: assignForm.farmlandid,
      storageid: assignForm.storageid
    });
    
    try {
      await updateFarmlandStorage(assignForm.farmlandid, assignForm.storageid);
      alert('Storage assigned successfully');
      setAssignForm({ farmlandid: assignForm.farmlandid, storageid: '' });
      fetchData();
    } catch (err) {
      console.error('Error assigning storage:', err);
      alert(err.response?.data?.message || 'Failed to assign storage');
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
        <p className="text-stone/60 text-sm fade-in">Loading storage data...</p>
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
              Storage Management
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
          <h1 className="page-title">Storage Management</h1>
          <p className="page-subtitle">Create storage facilities and manage storage assignments</p>
          <div className="breadcrumb">
            <a href="/farmerhome" style={{ cursor: 'pointer' }}>Dashboard</a>
            <span>/</span>
            <span>Storage Management</span>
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
                Create Facility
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
                <h2 className="font-display text-2xl text-primary mb-6">Create Storage Facility</h2>
                <form onSubmit={handleAddStorage} className="space-y-5">
                  <div>
                    <label className="block text-sm font-medium mb-1">Storage Name *</label>
                    <input
                      type="text"
                      value={storageForm.name}
                      onChange={(e) => setStorageForm({ ...storageForm, name: e.target.value })}
                      placeholder="e.g., Warehouse A"
                      className="input-field"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Location *</label>
                    <input
                      type="text"
                      value={storageForm.location}
                      onChange={(e) => setStorageForm({ ...storageForm, location: e.target.value })}
                      placeholder="e.g., North Farmland"
                      className="input-field"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Capacity (tons) *</label>
                    <input
                      type="number"
                      step="0.1"
                      value={storageForm.capacity}
                      onChange={(e) => setStorageForm({ ...storageForm, capacity: e.target.value })}
                      placeholder="e.g., 100"
                      className="input-field"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Humidity Control (%) *</label>
                    <input
                      type="number"
                      step="0.1"
                      value={storageForm.humidity}
                      onChange={(e) => setStorageForm({ ...storageForm, humidity: e.target.value })}
                      placeholder="e.g., 60"
                      className="input-field"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Temperature Control (°C) *</label>
                    <input
                      type="number"
                      step="0.1"
                      value={storageForm.temperature}
                      onChange={(e) => setStorageForm({ ...storageForm, temperature: e.target.value })}
                      placeholder="e.g., 18"
                      className="input-field"
                      required
                    />
                  </div>

                  <button type="submit" className="btn-primary w-full" disabled={submitting}>
                    {submitting ? 'Saving...' : 'Create Facility'}
                  </button>
                </form>
              </div>
            )}

            {activeTab === 'assign' && (
              <div className="card max-w-2xl">
                <h2 className="text-xl font-bold text-primary mb-6">Assign Storage to Farmland</h2>
                
                {assignForm.farmlandid && farmlands.find(f => f.farmlandid == assignForm.farmlandid) && (
                  <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-sm font-semibold text-blue-900">Current Assignment:</p>
                    <p className="text-sm text-blue-800">
                      {farmlands.find(f => f.farmlandid == assignForm.farmlandid)?.storageName 
                        ? `Storage: ${farmlands.find(f => f.farmlandid == assignForm.farmlandid)?.storageName}` 
                        : 'No storage currently assigned'}
                    </p>
                  </div>
                )}
                
                <form onSubmit={handleAssignStorage} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Select Farmland *</label>
                    <select
                      value={assignForm.farmlandid}
                      onChange={(e) => setAssignForm({ ...assignForm, farmlandid: e.target.value })}
                      className="select-field"
                      required
                    >
                      <option value="">Choose a farmland...</option>
                      {farmlands.map(f => (
                        <option key={f.farmlandid} value={f.farmlandid}>
                          {f.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Select Storage Facility *</label>
                    <select
                      value={assignForm.storageid}
                      onChange={(e) => setAssignForm({ ...assignForm, storageid: e.target.value })}
                      className="select-field"
                      required
                    >
                      <option value="">Choose facility...</option>
                      {storages.map(s => (
                        <option key={s.storageid} value={s.storageid}>
                          {s.name} ({s.capacity}t, {s.location})
                        </option>
                      ))}
                    </select>
                  </div>

                  <button type="submit" className="btn-primary w-full" disabled={submitting}>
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
