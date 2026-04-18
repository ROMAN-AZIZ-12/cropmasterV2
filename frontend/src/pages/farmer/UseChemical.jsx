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
    chemicalid: '',
    quantityUsed: '',
    reason: ''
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
    }
  };

  const handleRecordUsage = async (e) => {
    e.preventDefault();
    if (!usageForm.farmlandid || !usageForm.chemicalid) {
      alert('Please select both farmland and chemical');
      return;
    }
    try {
      const chemicalData = {
        farmlandid: parseInt(usageForm.farmlandid),
        chemicalid: parseInt(usageForm.chemicalid),
        chemical_name: chemicals.find(c => c.chemicalid === parseInt(usageForm.chemicalid))?.name,
        nic: auth.nic,
        date: new Date().toISOString().split('T')[0],
        quantity: parseFloat(usageForm.quantityUsed),
        reason: usageForm.reason
      };
      console.log('Recording chemical usage with data:', chemicalData);
      await recordChemicalUsage(chemicalData);
      alert('Chemical usage recorded successfully');
      setUsageForm({ farmlandid: usageForm.farmlandid, chemicalid: '', quantityUsed: '', reason: '' });
      fetchData();
    } catch (err) {
      console.error('Error recording chemical usage:', err);
      alert(err.response?.data?.message || 'Failed to record usage');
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
        <div className="nav-title">🧪 Chemical Management</div>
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

                  <button type="submit" className="btn-primary w-full">Add Chemical</button>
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

                  <div>
                    <label className="block text-sm font-medium mb-1">Quantity Used (liters) *</label>
                    <input
                      type="number"
                      step="0.1"
                      value={usageForm.quantityUsed}
                      onChange={(e) => setUsageForm({ ...usageForm, quantityUsed: e.target.value })}
                      placeholder="e.g., 10.5"
                      className="input-field"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Reason for Usage</label>
                    <textarea
                      value={usageForm.reason}
                      onChange={(e) => setUsageForm({ ...usageForm, reason: e.target.value })}
                      placeholder="e.g., Pest control, Disease prevention..."
                      className="input-field"
                      rows="3"
                    />
                  </div>

                  <button type="submit" className="btn-primary w-full">Record Usage</button>
                </form>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
