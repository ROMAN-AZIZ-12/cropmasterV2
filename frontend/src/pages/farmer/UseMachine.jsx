import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getFarmlandsByFarmerNIC, getAllMachineries, addMachinery, recordMachineryUsage } from '../../services/api';

export default function UseMachine() {
  const { logout, auth } = useAuth();
  const navigate = useNavigate();
  const [farmlands, setFarmlands] = useState([]);
  const [machineries, setMachineries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('add');

  const [machineryForm, setMachineryForm] = useState({
    name: '',
    type: '',
    cost: '',
    envir_impact: '',
    safety_info: ''
  });

  const [usageForm, setUsageForm] = useState({
    farmlandid: '',
    machineid: '',
    hoursUsed: '',
    purpose: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [farmladsRes, machineriesRes] = await Promise.all([
        getFarmlandsByFarmerNIC(auth.nic),
        getAllMachineries()
      ]);
      setFarmlands(farmladsRes.data.data || []);
      setMachineries(machineriesRes.data.data || []);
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

  const handleAddMachinery = async (e) => {
    e.preventDefault();
    try {
      await addMachinery({
        ...machineryForm,
        cost: parseFloat(machineryForm.cost)
      });
      alert('Machinery added successfully');
      setMachineryForm({ name: '', type: '', cost: '', envir_impact: '', safety_info: '' });
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add machinery');
    }
  };

  const handleRecordUsage = async (e) => {
    e.preventDefault();
    if (!usageForm.farmlandid || !usageForm.machineid) {
      alert('Please select both farmland and machinery');
      return;
    }
    try {
      const machineryData = {
        farmlandid: parseInt(usageForm.farmlandid),
        machineryid: parseInt(usageForm.machineid),
        machinery_name: machineries.find(m => m.machineid === parseInt(usageForm.machineid))?.name,
        nic: auth.nic,
        date: new Date().toISOString().split('T')[0],
        hourused: parseFloat(usageForm.hoursUsed),
        purpose: usageForm.purpose
      };
      console.log('Recording machinery usage with data:', machineryData);
      await recordMachineryUsage(machineryData);
      alert('Machinery usage recorded successfully');
      setUsageForm({ farmlandid: usageForm.farmlandid, machineid: '', hoursUsed: '', purpose: '' });
      fetchData();
    } catch (err) {
      console.error('Error recording machinery usage:', err);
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
        <p className="text-stone/60 text-sm fade-in">Loading machinery data...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen page-wrapper">
      <nav className="topnav">
        <div className="nav-title">🚜 Machinery Management</div>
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
                Add Machinery
              </button>
              <button
                onClick={() => setActiveTab('record')}
                className={`px-6 py-2 rounded-lg font-semibold transition-all ${activeTab === 'record' ? 'btn-primary text-white' : 'btn-outline'}`}
              >
                Record Usage
              </button>
            </div>

            {activeTab === 'add' && (
              <div className="card max-w-2xl">
                <h2 className="font-display text-2xl text-primary mb-6">Add Machinery to Catalog</h2>
                <form onSubmit={handleAddMachinery} className="space-y-5">
                  <div>
                    <label className="block text-sm font-medium mb-1">Machinery Name *</label>
                    <input
                      type="text"
                      value={machineryForm.name}
                      onChange={(e) => setMachineryForm({ ...machineryForm, name: e.target.value })}
                      placeholder="e.g., Tractor"
                      className="input-field"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Type *</label>
                    <input
                      type="text"
                      value={machineryForm.type}
                      onChange={(e) => setMachineryForm({ ...machineryForm, type: e.target.value })}
                      placeholder="e.g., Agricultural"
                      className="input-field"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Cost *</label>
                    <input
                      type="number"
                      step="0.01"
                      value={machineryForm.cost}
                      onChange={(e) => setMachineryForm({ ...machineryForm, cost: e.target.value })}
                      placeholder="e.g., 50000"
                      className="input-field"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Environmental Impact *</label>
                    <textarea
                      value={machineryForm.envir_impact}
                      onChange={(e) => setMachineryForm({ ...machineryForm, envir_impact: e.target.value })}
                      placeholder="Environmental impact information..."
                      className="input-field"
                      rows="3"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Safety Information *</label>
                    <textarea
                      value={machineryForm.safety_info}
                      onChange={(e) => setMachineryForm({ ...machineryForm, safety_info: e.target.value })}
                      placeholder="Safety precautions..."
                      className="input-field"
                      rows="3"
                      required
                    />
                  </div>

                  <button type="submit" className="btn-primary w-full">Add Machinery</button>
                </form>
              </div>
            )}

            {activeTab === 'record' && (
              <div className="card max-w-2xl">
                <h2 className="text-xl font-bold text-primary mb-6">Record Machinery Usage</h2>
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
                    <label className="block text-sm font-medium mb-1">Select Machinery *</label>
                    <select
                      value={usageForm.machineid}
                      onChange={(e) => setUsageForm({ ...usageForm, machineid: e.target.value })}
                      className="select-field"
                      required
                    >
                      <option value="">Choose machinery...</option>
                      {machineries.map(m => (
                        <option key={m.machineid} value={m.machineid}>
                          {m.name} (${m.cost})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Hours Used *</label>
                    <input
                      type="number"
                      step="0.1"
                      value={usageForm.hoursUsed}
                      onChange={(e) => setUsageForm({ ...usageForm, hoursUsed: e.target.value })}
                      placeholder="e.g., 8.5"
                      className="input-field"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Purpose</label>
                    <textarea
                      value={usageForm.purpose}
                      onChange={(e) => setUsageForm({ ...usageForm, purpose: e.target.value })}
                      placeholder="Purpose of usage..."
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
