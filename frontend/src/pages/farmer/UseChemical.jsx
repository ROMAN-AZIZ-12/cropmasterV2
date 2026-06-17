import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getFarmlandsByFarmerNIC, getAllChemicals, addChemical, recordChemicalUsage } from '../../services/api';

export default function UseChemical() {
  const { logout, auth } = useAuth();
  const navigate = useNavigate();
  const [farmlands, setFarmlands] = useState([]);
  const [chemicals, setChemicals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState('add');

  const [chemicalForm, setChemicalForm] = useState({
    name: '',
    handling: '',
    usageInfo: '',
    manufacturer: '',
    safety: '',
    envir_impact: ''
  });

  const [usageForm, setUsageForm] = useState({
    farmlandid: '',
    chemicalid: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [farmladsRes, chemicalsRes] = await Promise.all([
        getFarmlandsByFarmerNIC(auth.nic),
        getAllChemicals()
      ]);
      setFarmlands(farmladsRes.data.data || []);
      setChemicals(chemicalsRes.data.data || []);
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

  const handleAddChemical = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await addChemical(chemicalForm);
      alert('Chemical added successfully');
      setChemicalForm({
        name: '',
        handling: '',
        usageInfo: '',
        manufacturer: '',
        safety: '',
        envir_impact: ''
      });
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add chemical');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRecordUsage = async (e) => {
    e.preventDefault();
    if (!usageForm.farmlandid || !usageForm.chemicalid) {
      alert('Please select both farmland and chemical');
      return;
    }
    setSubmitting(true);
    try {
      const chemicalData = {
        farmlandid: parseInt(usageForm.farmlandid),
        chemicalid: parseInt(usageForm.chemicalid),
        chemical_name: chemicals.find(c => c.chemicalid === parseInt(usageForm.chemicalid))?.name,
        nic: auth.nic,
        date: new Date().toISOString().split('T')[0]
      };
      console.log('Recording chemical usage with data:', chemicalData);
      await recordChemicalUsage(chemicalData);
      alert('Chemical usage recorded successfully');
      setUsageForm({ farmlandid: usageForm.farmlandid, chemicalid: '' });
      fetchData();
    } catch (err) {
      console.error('Error recording chemical usage:', err);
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
        <p className="text-stone/60 text-sm fade-in">Loading chemical data...</p>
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
              Chemical Management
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
          <h1 className="page-title">Chemical Management</h1>
          <p className="page-subtitle">Add chemicals to catalog and record chemical usage on farmlands</p>
          <div className="breadcrumb">
            <a href="/farmerhome" style={{ cursor: 'pointer' }}>Dashboard</a>
            <span>/</span>
            <span>Chemical Management</span>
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
            {/* Tabs */}
            <div className="flex gap-3 mb-8">
              <button
                onClick={() => setActiveTab('add')}
                className={`px-6 py-2 rounded-lg font-semibold transition-all ${activeTab === 'add' ? 'btn-primary text-white' : 'btn-outline'}`}
              >
                Add Chemical
              </button>
              <button
                onClick={() => setActiveTab('record')}
                className={`px-6 py-2 rounded-lg font-semibold transition-all ${activeTab === 'record' ? 'btn-primary text-white' : 'btn-outline'}`}
              >
                Record Usage
              </button>
            </div>

            {/* Add Chemical Section */}
            {activeTab === 'add' && (
              <div className="card max-w-2xl">
                <h2 className="font-display text-2xl text-primary mb-6">Add Chemical to Catalog</h2>
                <form onSubmit={handleAddChemical} className="space-y-5">
                  <div>
                    <label className="block text-sm font-medium mb-1">Chemical Name *</label>
                    <input
                      type="text"
                      value={chemicalForm.name}
                      onChange={(e) => setChemicalForm({ ...chemicalForm, name: e.target.value })}
                      placeholder="e.g., Neem Oil"
                      className="input-field"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Handling *</label>
                    <input
                      type="text"
                      value={chemicalForm.handling}
                      onChange={(e) => setChemicalForm({ ...chemicalForm, handling: e.target.value })}
                      placeholder="e.g., Spray, Soil application"
                      className="input-field"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Usage Information *</label>
                    <textarea
                      value={chemicalForm.usageInfo}
                      onChange={(e) => setChemicalForm({ ...chemicalForm, usageInfo: e.target.value })}
                      placeholder="How to use this chemical..."
                      className="input-field"
                      rows="3"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Manufacturer *</label>
                    <input
                      type="text"
                      value={chemicalForm.manufacturer}
                      onChange={(e) => setChemicalForm({ ...chemicalForm, manufacturer: e.target.value })}
                      placeholder="e.g., XYZ Chemical Corp"
                      className="input-field"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Safety Information *</label>
                    <textarea
                      value={chemicalForm.safety}
                      onChange={(e) => setChemicalForm({ ...chemicalForm, safety: e.target.value })}
                      placeholder="Safety precautions..."
                      className="input-field"
                      rows="3"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Environmental Impact *</label>
                    <textarea
                      value={chemicalForm.envir_impact}
                      onChange={(e) => setChemicalForm({ ...chemicalForm, envir_impact: e.target.value })}
                      placeholder="Environmental impact information..."
                      className="input-field"
                      rows="3"
                      required
                    />
                  </div>

                  <button type="submit" className="btn-primary w-full" disabled={submitting}>
                    {submitting ? 'Saving...' : 'Add Chemical'}
                  </button>
                </form>
              </div>
            )}

            {/* Record Usage Section */}
            {activeTab === 'record' && (
              <div className="card max-w-2xl">
                <h2 className="text-xl font-bold text-primary mb-6">Record Chemical Usage</h2>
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
                    <label className="block text-sm font-medium mb-1">Select Chemical *</label>
                    <select
                      value={usageForm.chemicalid}
                      onChange={(e) => setUsageForm({ ...usageForm, chemicalid: e.target.value })}
                      className="select-field"
                      required
                    >
                      <option value="">Choose a chemical...</option>
                      {chemicals.map(c => (
                        <option key={c.chemicalid} value={c.chemicalid}>
                          {c.name}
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
