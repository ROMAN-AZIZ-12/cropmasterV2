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
  const [soilHistory, setSoilHistory] = useState([]);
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
        <div className="nav-title">🌱 Soil Monitoring</div>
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
          <div className="space-y-8 fade-in">
            {/* Form Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="card">
                <h2 className="font-display text-2xl text-primary mb-6">Record Soil Data</h2>
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <label className="label-style">Select Farmland *</label>
                    <select
                      value={selectedFarmland}
                      onChange={(e) => {
                        setSelectedFarmland(e.target.value);
                        if (e.target.value) {
                          fetchSoilData(e.target.value);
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
                    <label className="label-style">Temperature (°C) *</label>
                    <input
                      type="number"
                      step="0.1"
                      name="temperature"
                      value={formData.temperature}
                      onChange={handleChange}
                      placeholder="e.g., 22.5"
                      className="input-field mt-1"
                      required
                    />
                  </div>

                  <div>
                    <label className="label-style">pH Level *</label>
                    <input
                      type="number"
                      step="0.1"
                      name="ph"
                      value={formData.ph}
                      onChange={handleChange}
                      placeholder="e.g., 6.5"
                      className="input-field mt-1"
                      required
                    />
                  </div>

                  <div>
                    <label className="label-style">Soil Structure *</label>
                    <input
                      type="text"
                      name="structure"
                      value={formData.structure}
                      onChange={handleChange}
                      placeholder="e.g., Sandy loam, Clay"
                      className="input-field mt-1"
                      required
                    />
                  </div>

                  <div>
                    <label className="label-style">Nutrition Level *</label>
                    <input
                      type="text"
                      name="nutrition"
                      value={formData.nutrition}
                      onChange={handleChange}
                      placeholder="e.g., High, Medium, Low"
                      className="input-field mt-1"
                      required
                    />
                  </div>

                  <div>
                    <label className="label-style">Water Holding Capacity (%) *</label>
                    <input
                      type="number"
                      step="0.1"
                      name="waterholding"
                      value={formData.waterholding}
                      onChange={handleChange}
                      placeholder="e.g., 45"
                      className="input-field mt-1"
                      required
                    />
                  </div>

                  <button type="submit" className="btn-primary w-full">Record Soil Data</button>
                </form>
              </div>

              {/* Current Soil Data */}
              <div className="card bg-gradient-to-br from-amber-50 to-orange-50">
                <h2 className="font-display text-2xl text-primary mb-6">🌍 Current Soil Data</h2>
                {soilData ? (
                  <div className="space-y-3">
                    <div className="bg-white/50 backdrop-blur p-4 rounded-lg border-l-4 border-clay">
                      <p className="text-xs uppercase font-bold text-primary/60 tracking-widest">Temperature</p>
                      <p className="font-mono text-lg font-bold text-clay mt-1">{soilData.temperature}°C</p>
                    </div>
                    <div className="bg-white/50 backdrop-blur p-4 rounded-lg border-l-4 border-primary">
                      <p className="text-xs uppercase font-bold text-primary/60 tracking-widest">PH Level</p>
                      <p className="font-mono text-lg font-bold text-primary mt-1">{soilData.ph}</p>
                    </div>
                    <div className="bg-white/50 backdrop-blur p-4 rounded-lg border-l-4 border-earth">
                      <p className="text-xs uppercase font-bold text-primary/60 tracking-widest">Structure</p>
                      <p className="font-mono text-lg font-bold text-primary mt-1">{soilData.structure}</p>
                    </div>
                    <div className="bg-white/50 backdrop-blur p-4 rounded-lg border-l-4 border-clay">
                      <p className="text-xs uppercase font-bold text-primary/60 tracking-widest">Nutrition</p>
                      <p className="font-mono text-lg font-bold text-primary mt-1">{soilData.nutrition}</p>
                    </div>
                    <div className="bg-white/50 backdrop-blur p-4 rounded-lg border-l-4 border-earth">
                      <p className="text-xs uppercase font-bold text-primary/60 tracking-widest">Water Holding</p>
                      <p className="font-mono text-lg font-bold text-primary mt-1">{soilData.waterholding}%</p>
                    </div>
                  </div>
                ) : selectedFarmland ? (
                  <p className="text-stone/60">No soil data recorded for this farmland yet.</p>
                ) : (
                  <p className="text-stone/60">Select a farmland to view soil data.</p>
                )}
              </div>
            </div>

            {/* History */}
            <div>
              <h2 className="font-display text-3xl text-primary mb-6">📊 Recent Soil Records</h2>
              {soilHistory.length === 0 ? (
                <div className="card text-center py-12">
                  <p className="text-stone/60">No soil records yet. Start recording to see history.</p>
                </div>
              ) : (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {soilHistory.slice(0, 10).map((record, idx) => (
                    <div key={idx} className="card bg-gradient-to-r from-amber-50 to-orange-50 p-5 border-l-4 border-earth hover:shadow-card-hover transition-all">
                      <p className="text-xs font-mono text-stone/40 uppercase tracking-wider">{record.recordDate}</p>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-3">
                        <div>
                          <p className="text-xs uppercase font-bold text-primary/60 tracking-widest">Temperature</p>
                          <p className="font-mono text-lg font-bold text-clay mt-1">{record.temperature}°C</p>
                        </div>
                        <div>
                          <p className="text-xs uppercase font-bold text-primary/60 tracking-widest">pH</p>
                          <p className="font-mono text-lg font-bold text-primary mt-1">{record.ph}</p>
                        </div>
                        <div>
                          <p className="text-xs uppercase font-bold text-primary/60 tracking-widest">Structure</p>
                          <p className="font-mono text-lg font-bold text-primary mt-1">{record.structure}</p>
                        </div>
                        <div>
                          <p className="text-xs uppercase font-bold text-primary/60 tracking-widest">Nutrition</p>
                          <p className="font-mono text-lg font-bold text-primary mt-1">{record.nutrition}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
