import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getFarmlandsByFarmerNIC, getAllDiseases, addDisease, reportDisease } from '../../services/api';

export default function ReportDisease() {
  const { logout, auth } = useAuth();
  const navigate = useNavigate();
  const [farmlands, setFarmlands] = useState([]);
  const [diseases, setDiseases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('add'); // 'add' or 'report'

  const [diseaseForm, setDiseaseForm] = useState({
    name: '',
    type: '',
    transmission: '',
    symptoms: ''
  });

  const [reportForm, setReportForm] = useState({
    farmlandid: '',
    diseaseid: '',
    description: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [farmladsRes, diseasesRes] = await Promise.all([
        getFarmlandsByFarmerNIC(auth.nic),
        getAllDiseases()
      ]);
      setFarmlands(farmladsRes.data.data || []);
      setDiseases(diseasesRes.data.data || []);
      if (farmladsRes.data.data && farmladsRes.data.data.length > 0) {
        setReportForm({ ...reportForm, farmlandid: farmladsRes.data.data[0].farmlandid });
      }
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleAddDisease = async (e) => {
    e.preventDefault();
    try {
      await addDisease(diseaseForm);
      alert('Disease added successfully');
      setDiseaseForm({ name: '', type: '', transmission: '', symptoms: '' });
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add disease');
    }
  };

  const handleReportDisease = async (e) => {
    e.preventDefault();
    if (!reportForm.farmlandid || !reportForm.diseaseid) {
      alert('Please select both farmland and disease');
      return;
    }
    try {
      const diseaseData = {
        farmlandid: parseInt(reportForm.farmlandid),
        diseaseid: parseInt(reportForm.diseaseid),
        disease_name: diseases.find(d => d.diseaseid === parseInt(reportForm.diseaseid))?.name,
        nic: auth.nic,
        date: new Date().toISOString().split('T')[0],
        description: reportForm.description
      };
      console.log('Reporting disease with data:', diseaseData);
      await reportDisease(diseaseData);
      alert('Disease reported successfully');
      setReportForm({ farmlandid: reportForm.farmlandid, diseaseid: '', description: '' });
      fetchData();
    } catch (err) {
      console.error('Error reporting disease:', err);
      alert(err.response?.data?.message || 'Failed to report disease');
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
        <p className="text-stone/60 text-sm fade-in">Loading disease data...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen page-wrapper">
      {/* Navbar */}
      <nav className="topnav">
        <div className="nav-title">🦠 Disease Management</div>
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
                Add Disease
              </button>
              <button
                onClick={() => setActiveTab('report')}
                className={`px-6 py-2 rounded-lg font-semibold transition-all ${activeTab === 'report' ? 'btn-primary text-white' : 'btn-outline'}`}
              >
                Report Disease
              </button>
            </div>

            {/* Add Disease Section */}
            {activeTab === 'add' && (
              <div className="card max-w-2xl">
                <h2 className="font-display text-2xl text-primary mb-6">Add New Disease to Catalog</h2>
                <form onSubmit={handleAddDisease} className="space-y-5">
                  <div>
                    <label className="block text-sm font-medium mb-1">Disease Name *</label>
                    <input
                      type="text"
                      value={diseaseForm.name}
                      onChange={(e) => setDiseaseForm({ ...diseaseForm, name: e.target.value })}
                      placeholder="e.g., Early Blight"
                      className="input-field"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Disease Type *</label>
                    <input
                      type="text"
                      value={diseaseForm.type}
                      onChange={(e) => setDiseaseForm({ ...diseaseForm, type: e.target.value })}
                      placeholder="e.g., Fungal, Bacterial, Viral"
                      className="input-field"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Transmission *</label>
                    <input
                      type="text"
                      value={diseaseForm.transmission}
                      onChange={(e) => setDiseaseForm({ ...diseaseForm, transmission: e.target.value })}
                      placeholder="e.g., Airborne, Water, Contact"
                      className="input-field"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Symptoms *</label>
                    <textarea
                      value={diseaseForm.symptoms}
                      onChange={(e) => setDiseaseForm({ ...diseaseForm, symptoms: e.target.value })}
                      placeholder="Describe the symptoms..."
                      className="input-field"
                      rows="4"
                      required
                    />
                  </div>

                  <button type="submit" className="btn-primary w-full">Add Disease</button>
                </form>
              </div>
            )}

            {/* Report Disease Section */}
            {activeTab === 'report' && (
              <div className="card max-w-2xl">
                <h2 className="text-xl font-bold text-primary mb-6">Report Disease on Farmland</h2>
                <form onSubmit={handleReportDisease} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Select Farmland *</label>
                    <select
                      value={reportForm.farmlandid}
                      onChange={(e) => setReportForm({ ...reportForm, farmlandid: e.target.value })}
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
                    <label className="block text-sm font-medium mb-1">Select Disease *</label>
                    <select
                      value={reportForm.diseaseid}
                      onChange={(e) => setReportForm({ ...reportForm, diseaseid: e.target.value })}
                      className="select-field"
                      required
                    >
                      <option value="">Choose a disease...</option>
                      {diseases.map(d => (
                        <option key={d.diseaseid} value={d.diseaseid}>
                          {d.name} ({d.type})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Additional Description</label>
                    <textarea
                      value={reportForm.description}
                      onChange={(e) => setReportForm({ ...reportForm, description: e.target.value })}
                      placeholder="Any additional observations..."
                      className="input-field"
                      rows="4"
                    />
                  </div>

                  <button type="submit" className="btn-primary w-full">Report Disease</button>
                </form>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
