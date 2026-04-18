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
    <div className="page-wrapper min-h-screen">
      <nav className="topnav">
        <div className="nav-title">🌡️ Weather Monitoring</div>
        <div className="flex gap-3">
          <button onClick={() => navigate('/farmerhome')} className="btn-outline">Back</button>
          <button
            onClick={handleLogout}
            className="btn-primary-sm"
            style={{ background: 'linear-gradient(135deg, #E63946, #B41E35)' }}
          >
            Logout
          </button>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-12">
        {error && <div className="alert-error mb-8 fade-in">{error}</div>}

        {farmlands.length === 0 ? (
          <div className="card text-center py-16">
            <div className="text-6xl mb-4">⚠️</div>
            <p className="text-stone/60 text-lg">
              No farmlands assigned. Contact your landowner.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 fade-in">

            {/* Record Weather Form */}
            <div className="card">
              <h2 className="font-display text-xl font-bold text-stone mb-6">
                Record Weather Data
              </h2>
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label>Select Farmland *</label>
                  <select
                    value={selectedFarmland}
                    onChange={(e) => {
                      setSelectedFarmland(e.target.value);
                      if (e.target.value) {
                        fetchWeatherData(e.target.value);
                      }
                    }}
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
                  <label>Temperature (°C) *</label>
                  <input
                    type="number"
                    step="0.1"
                    name="temperature"
                    value={formData.temperature}
                    onChange={handleChange}
                    placeholder="25.5"
                    className="input-field mt-1"
                    required
                  />
                </div>

                <div>
                  <label>Rainfall (mm) *</label>
                  <input
                    type="number"
                    step="0.1"
                    name="rainfall"
                    value={formData.rainfall}
                    onChange={handleChange}
                    placeholder="10.5"
                    className="input-field mt-1"
                    required
                  />
                </div>

                <div>
                  <label>Humidity (%) *</label>
                  <input
                    type="number"
                    step="0.1"
                    name="humidity"
                    value={formData.humidity}
                    onChange={handleChange}
                    placeholder="75"
                    className="input-field mt-1"
                    required
                  />
                </div>

                <div>
                  <label>Wind Speed (km/h) *</label>
                  <input
                    type="number"
                    step="0.1"
                    name="windSpeed"
                    value={formData.windSpeed}
                    onChange={handleChange}
                    placeholder="15"
                    className="input-field mt-1"
                    required
                  />
                </div>

                <div>
                  <label>Radiation (MJ/m²) *</label>
                  <input
                    type="number"
                    step="0.1"
                    name="radiation"
                    value={formData.radiation}
                    onChange={handleChange}
                    placeholder="20"
                    className="input-field mt-1"
                    required
                  />
                </div>

                <button type="submit" className="btn-primary">
                  Record Weather Data
                </button>
              </form>
            </div>

            {/* Current Weather Display */}
            <div className="card">
              <h2 className="font-display text-xl font-bold text-stone mb-6">
                Current Weather Data
              </h2>
              {weatherData ? (
                <div className="space-y-3">
                  <div className="flex justify-between p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg border border-light">
                    <span className="text-stone/60">Temperature</span>
                    <span className="font-mono font-bold text-primary">
                      {weatherData.temperature}°C
                    </span>
                  </div>
                  <div className="flex justify-between p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg border border-light">
                    <span className="text-stone/60">Rainfall</span>
                    <span className="font-mono font-bold text-primary">
                      {weatherData.rainfall} mm
                    </span>
                  </div>
                  <div className="flex justify-between p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg border border-light">
                    <span className="text-stone/60">Humidity</span>
                    <span className="font-mono font-bold text-primary">
                      {weatherData.humidity}%
                    </span>
                  </div>
                  <div className="flex justify-between p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg border border-light">
                    <span className="text-stone/60">Wind Speed</span>
                    <span className="font-mono font-bold text-primary">
                      {weatherData.windspeed} km/h
                    </span>
                  </div>
                  <div className="flex justify-between p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg border border-light">
                    <span className="text-stone/60">Radiation</span>
                    <span className="font-mono font-bold text-primary">
                      {weatherData.radiation} MJ/m²
                    </span>
                  </div>
                </div>
              ) : selectedFarmland ? (
                <div className="text-center py-12">
                  <div className="text-5xl mb-4">🌤️</div>
                  <p className="text-stone/60">
                    No weather data recorded for this farmland yet.
                  </p>
                </div>
              ) : (
                <p className="text-stone/60">
                  Select a farmland to view weather data.
                </p>
              )}
            </div>

          </div>
        )}
      </div>
    </div>
  );
}