import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getFarmlandsByFarmerNIC, getWeatherForFarmland, recordWeatherData } from '../../services/api';

export default function Weather() {
  const { logout, auth } = useAuth();
  const navigate = useNavigate();
  const [farmlands, setFarmlands] = useState([]);
  const [selectedFarmland, setSelectedFarmland] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [weatherData, setWeatherData] = useState(null);

  const [formData, setFormData] = useState({
    temperature: '',
    rainfall: '',
    humidity: '',
    windSpeed: '',
    radiation: ''
  });

  useEffect(() => {
    fetchFarmlands();
  }, []);

  useEffect(() => {
    if (selectedFarmland) {
      fetchWeatherData(selectedFarmland);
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

  const fetchWeatherData = async (farmlandid) => {
    try {
      console.log('Fetching weather data for farmlandid:', farmlandid);
      const response = await getWeatherForFarmland(farmlandid);
      console.log('Weather data fetched:', response.data);
      setWeatherData(response.data.data);
    } catch (err) {
      console.error('Error fetching weather data:', err);
      setWeatherData(null);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      console.log('Recording weather data for farmlandid:', selectedFarmland);
      await recordWeatherData({
        farmlandid: selectedFarmland,
        temperature: parseFloat(formData.temperature),
        rainfall: parseFloat(formData.rainfall),
        humidity: parseFloat(formData.humidity),
        windspeed: parseFloat(formData.windSpeed),
        radiation: parseFloat(formData.radiation),
        recordDate: new Date().toISOString().split('T')[0]
      });
      alert('Weather data recorded successfully');
      setFormData({ temperature: '', rainfall: '', humidity: '', windSpeed: '', radiation: '' });
      fetchWeatherData(selectedFarmland);
    } catch (err) {
      console.error('Error recording weather:', err);
      alert(err.response?.data?.message || 'Failed to record weather data');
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
        <p className="text-stone/60 text-sm">Loading weather data...</p>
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
              Weather Monitoring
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
          <h1 className="page-title">Weather Monitoring</h1>
          <p className="page-subtitle">Record and track weather patterns for your farmlands</p>
          <div className="breadcrumb">
            <a href="/farmerhome" style={{ cursor: 'pointer' }}>Dashboard</a>
            <span>/</span>
            <span>Weather Monitoring</span>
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
              <h3>Record Weather Data</h3>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="form-group">
                  <label>Select Farmland *</label>
                  <select
                    value={selectedFarmland}
                    onChange={(e) => {
                      setSelectedFarmland(e.target.value);
                      if (e.target.value) {
                        fetchWeatherData(e.target.value);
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
                    placeholder="25.5"
                    className="input-field"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Rainfall (mm) *</label>
                  <input
                    type="number"
                    step="0.1"
                    name="rainfall"
                    value={formData.rainfall}
                    onChange={handleChange}
                    placeholder="10.5"
                    className="input-field"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Humidity (%) *</label>
                  <input
                    type="number"
                    step="0.1"
                    name="humidity"
                    value={formData.humidity}
                    onChange={handleChange}
                    placeholder="75"
                    className="input-field"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Wind Speed (km/h) *</label>
                  <input
                    type="number"
                    step="0.1"
                    name="windSpeed"
                    value={formData.windSpeed}
                    onChange={handleChange}
                    placeholder="15"
                    className="input-field"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Radiation (MJ/m²) *</label>
                  <input
                    type="number"
                    step="0.1"
                    name="radiation"
                    value={formData.radiation}
                    onChange={handleChange}
                    placeholder="20"
                    className="input-field"
                    required
                  />
                </div>

                <button type="submit" className="btn-primary" style={{ marginTop: '1.5rem' }} disabled={submitting}>
                  {submitting ? 'Saving...' : 'Record Weather Data'}
                </button>
              </form>
            </div>

            {/* Info Panel */}
            <div className="info-panel">
              <h3>Current Weather Data</h3>
              {weatherData ? (
                <div className="records-list">
                  <div className="record-item">
                    <div className="record-item-header">
                      <span className="record-item-title">Temperature</span>
                      <span className="record-item-date">{weatherData.recordDate}</span>
                    </div>
                    <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#4caf50', marginTop: '0.5rem' }}>
                      {weatherData.temperature}°C
                    </div>
                  </div>
                  <div className="record-item">
                    <div className="record-item-header">
                      <span className="record-item-title">Rainfall</span>
                    </div>
                    <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#4caf50', marginTop: '0.5rem' }}>
                      {weatherData.rainfall} mm
                    </div>
                  </div>
                  <div className="record-item">
                    <div className="record-item-header">
                      <span className="record-item-title">Humidity</span>
                    </div>
                    <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#4caf50', marginTop: '0.5rem' }}>
                      {weatherData.humidity}%
                    </div>
                  </div>
                  <div className="record-item">
                    <div className="record-item-header">
                      <span className="record-item-title">Wind Speed</span>
                    </div>
                    <div style={{ fontSize: '1.5rem', fontWeight: '700',color: '#4caf50', marginTop: '0.5rem' }}>
                      {weatherData.windspeed} km/h
                    </div>
                  </div>
                  <div className="record-item">
                    <div className="record-item-header">
                      <span className="record-item-title">Radiation</span>
                    </div>
                    <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#4caf50', marginTop: '0.5rem' }}>
                      {weatherData.radiation} MJ/m²
                    </div>
                  </div>
                </div>
              ) : selectedFarmland ? (
                <div className="empty-state-container">
                  <div className="empty-state-icon">📊</div>
                  <div className="empty-state-text">No weather data recorded yet</div>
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