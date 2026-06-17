import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getFarmlandsByFarmerNIC, getSoilForFarmland, recordSoilData } from '../../services/api';

export default function Soil() {
  const { logout, auth } = useAuth();
  const navigate = useNavigate();
  const [farmlands, setFarmlands] = useState([]);
  const [selectedFarmland, setSelectedFarmland] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [soilData, setSoilData] = useState(null);

  const [formData, setFormData] = useState({
    temperature: '',
    ph: '',
    structure: '',
    nutrition: '',
    waterholding: ''
  });

  useEffect(() => {
    fetchFarmlands();
  }, []);

  useEffect(() => {
    if (selectedFarmland) {
      fetchSoilData(selectedFarmland);
    }
  }, [selectedFarmland]);

  const fetchFarmlands = async () => {
    try {
      const response = await getFarmlandsByFarmerNIC(auth.nic);
      setFarmlands(response.data.data || []);
      if (response.data.data && response.data.data.length > 0) {
        setSelectedFarmland(response.data.data[0].farmlandid);
      }
    } catch (err) {
      console.error('Error fetching farmlands:', err);
      setError('Failed to load farmlands');
    } finally {
      setLoading(false);
    }
  };

  const fetchSoilData = async (farmlandid) => {
    try {
      console.log('Fetching soil data for farmlandid:', farmlandid);
      const response = await getSoilForFarmland(farmlandid);
      console.log('Soil data fetched:', response.data);
      setSoilData(response.data.data);
    } catch (err) {
      console.error('Error fetching soil data:', err);
      setSoilData(null);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!selectedFarmland) {
      alert('Please select a farmland');
      return;
    }
    
    // Debug logging
    console.log('Soil form data:', {
      farmlandid: selectedFarmland,
      temperature: formData.temperature,
      ph: formData.ph,
      structure: formData.structure,
      nutrition: formData.nutrition,
      waterholding: formData.waterholding
    });
    
    setSubmitting(true);
    try {
      await recordSoilData({
        farmlandid: selectedFarmland,
        temperature: parseFloat(formData.temperature),
        ph: parseFloat(formData.ph),
        structure: formData.structure,
        nutrition: formData.nutrition,
        waterholding: parseFloat(formData.waterholding),
        recordDate: new Date().toISOString().split('T')[0]
      });
      alert('Soil data recorded successfully');
      setFormData({ temperature: '', ph: '', structure: '', nutrition: '', waterholding: '' });
      fetchSoilData(selectedFarmland);
    } catch (err) {
      console.error('Error recording soil data:', err);
      alert(err.response?.data?.message || 'Failed to record soil data');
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
        <p className="text-stone/60 text-sm fade-in">Loading soil data...</p>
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
              Soil Monitoring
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
          <h1 className="page-title">Soil Monitoring</h1>
          <p className="page-subtitle">Monitor and record soil conditions for your farmlands</p>
          <div className="breadcrumb">
            <a href="/farmerhome" style={{ cursor: 'pointer' }}>Dashboard</a>
            <span>/</span>
            <span>Soil Monitoring</span>
          </div>
          <div className="divider" />
        </div>

        {error && <div className="alert-error mb-6 fade-in">{error}</div>}

        {farmlands.length === 0 ? (
          <div className="card text-center py-12">
            <p className="text-stone/60">No farmlands assigned. Contact your landowner.</p>
          </div>
        ) : (
          <div className="layout-container">
            {/* Form Panel */}
            <div className="form-panel">
              <h3>Record Soil Data</h3>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="form-group">
                  <label>Select Farmland *</label>
                  <select
                    value={selectedFarmland}
                    onChange={(e) => {
                      setSelectedFarmland(e.target.value);
                      if (e.target.value) {
                        fetchSoilData(e.target.value);
                      }
                    }}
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
                  <label>Temperature (°C) *</label>
                  <input
                    type="number"
                    step="0.1"
                    name="temperature"
                    value={formData.temperature}
                    onChange={handleChange}
                    placeholder="e.g., 22.5"
                    className="input-field"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>pH Level *</label>
                  <input
                    type="number"
                    step="0.1"
                    name="ph"
                    value={formData.ph}
                    onChange={handleChange}
                    placeholder="e.g., 6.5"
                    className="input-field"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Soil Structure *</label>
                  <input
                    type="text"
                    name="structure"
                    value={formData.structure}
                    onChange={handleChange}
                    placeholder="e.g., Sandy loam, Clay"
                    className="input-field"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Nutrition Level *</label>
                  <input
                    type="text"
                    name="nutrition"
                    value={formData.nutrition}
                    onChange={handleChange}
                    placeholder="e.g., High, Medium, Low"
                    className="input-field"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Water Holding Capacity (%) *</label>
                  <input
                    type="number"
                    step="0.1"
                    name="waterholding"
                    value={formData.waterholding}
                    onChange={handleChange}
                    placeholder="e.g., 45"
                    className="input-field"
                    required
                  />
                </div>

                <button type="submit" className="btn-primary" style={{ marginTop: '1.5rem' }} disabled={submitting}>
                  {submitting ? 'Saving...' : 'Record Soil Data'}
                </button>
              </form>
            </div>

            {/* Info Panel */}
            <div className="info-panel">
              <h3>Current Soil Data</h3>
              {soilData ? (
                <div className="records-list">
                  <div className="record-item">
                    <div className="record-item-header">
                      <span className="record-item-title">Temperature</span>
                      <span className="record-item-date">{soilData.recordDate}</span>
                    </div>
                    <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#4caf50', marginTop: '0.5rem' }}>
                      {soilData.temperature}°C
                    </div>
                  </div>
                  <div className="record-item">
                    <div className="record-item-header">
                      <span className="record-item-title">pH Level</span>
                    </div>
                    <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#4caf50', marginTop: '0.5rem' }}>
                      {soilData.ph}
                    </div>
                  </div>
                  <div className="record-item">
                    <div className="record-item-header">
                      <span className="record-item-title">Soil Structure</span>
                    </div>
                    <div style={{ fontSize: '1.5rem',fontWeight: '700', color: '#4caf50', marginTop: '0.5rem' }}>
                      {soilData.structure}
                    </div>
                  </div>
                  <div className="record-item">
                    <div className="record-item-header">
                      <span className="record-item-title">Nutrition Level</span>
                    </div>
                    <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#4caf50', marginTop: '0.5rem' }}>
                      {soilData.nutrition}
                    </div>
                  </div>
                  <div className="record-item">
                    <div className="record-item-header">
                      <span className="record-item-title">Water Holding Capacity</span>
                    </div>
                    <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#4caf50', marginTop: '0.5rem' }}>
                      {soilData.waterholding}%
                    </div>
                  </div>
                </div>
              ) : selectedFarmland ? (
                <div className="empty-state-container">
                  <div className="empty-state-icon">📊</div>
                  <div className="empty-state-text">No soil data recorded yet</div>
                </div>
              ) : (
                <div className="empty-state-container">
                  <div className="empty-state-icon">📋</div>
                  <div className="empty-state-text">Select a farmland to view data</div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
