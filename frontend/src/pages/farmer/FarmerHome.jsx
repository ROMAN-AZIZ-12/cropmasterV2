import React, { useState, useEffect } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getFarmlandsByFarmerNIC, addCrop, updateFarmlandCrop, getAllFarmlands, getCropByID, getFarmerListings, addMarketListing } from '../../services/api';

export default function FarmerHome() {
  const { logout, auth } = useAuth();
  const navigate = useNavigate();
  const [farmlands, setFarmlands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [cropForm, setCropForm] = useState({ name: '', variety: '' });
  const [assignForm, setAssignForm] = useState({ farmlandid: '', cropid: '' });
  const [cultivatedFarmlands, setCultivatedFarmlands] = useState([]);
  const [listingFarmland, setListingFarmland] = useState('');
  const [listingCropName, setListingCropName] = useState('');
  const [listingCropId, setListingCropId] = useState('');
  const [quantity, setQuantity] = useState('');
  const [pricePerUnit, setPricePerUnit] = useState('');
  const [myListings, setMyListings] = useState([]);

  useEffect(() => {
    fetchFarmlands();
    fetchCultivatedFarmlands();
    fetchMyListings();
  }, []);

  const fetchFarmlands = async () => {
    try {
      const response = await getFarmlandsByFarmerNIC(auth.nic);
      setFarmlands(response.data.data || []);
    } catch (err) {
      console.error('Error fetching farmlands:', err);
      setError('Failed to load farmlands');
    } finally {
      setLoading(false);
    }
  };

  const fetchCultivatedFarmlands = async () => {
    try {
      const response = await getAllFarmlands();
      const filtered = (response.data.data || []).filter(
        f => f.farmernic === auth.nic && f.cropid && f.cropid !== 0
      );
      setCultivatedFarmlands(filtered);
    } catch (err) {
      console.error('Error fetching cultivated farmlands:', err);
    }
  };

  const fetchCropData = async (cropId) => {
    try {
      console.log('Fetching crop data for cropid:', cropId);
      const response = await getCropByID(cropId);
      console.log('Crop data response:', response.data);
      if (response.data.data) {
        setListingCropName(response.data.data.name);
        setListingCropId(response.data.data.cropid);
      }
    } catch (err) {
      console.error('Error fetching crop data:', err);
    }
  };

  const fetchMyListings = async () => {
    try {
      console.log('Fetching listings for farmer:', auth.nic);
      const response = await getFarmerListings(auth.nic);
      console.log('My listings response:', response.data);
      setMyListings(response.data.data || []);
    } catch (err) {
      console.error('Error fetching my listings:', err);
    }
  };

  const handleAddCrop = async (e) => {
    e.preventDefault();
    try {
      console.log('[DEBUG] Adding crop:', cropForm);
      await addCrop(cropForm);
      alert('Crop added successfully');
      setCropForm({ name: '', variety: '' });
    } catch (err) {
      console.error('[ERROR] Failed to add crop:', err);
      alert(err.response?.data?.message || 'Failed to add crop');
    }
  };

  const handleAssignCrop = async (e) => {
    e.preventDefault();
    try {
      console.log('[DEBUG] Assigning crop:', assignForm);
      await updateFarmlandCrop(assignForm.farmlandid, assignForm.cropid);
      alert('Crop assigned successfully');
      fetchFarmlands();
      setAssignForm({ farmlandid: '', cropid: '' });
    } catch (err) {
      console.error('[ERROR] Failed to assign crop:', err);
      alert(err.response?.data?.message || 'Failed to assign crop');
    }
  };

  const handleListCrop = async (e) => {
    e.preventDefault();
    if (!listingFarmland) {
      alert('Select a farmland');
      return;
    }
    if (!quantity || parseFloat(quantity) <= 0) {
      alert('Enter valid quantity');
      return;
    }
    if (!pricePerUnit || parseFloat(pricePerUnit) <= 0) {
      alert('Enter valid price');
      return;
    }

    const listingData = {
      farmlandid: parseInt(listingFarmland),
      cropid: parseInt(listingCropId),
      crop_name: listingCropName,
      farmernic: auth.nic,
      quantity: parseFloat(quantity),
      price_per_unit: parseFloat(pricePerUnit),
      listing_date: new Date().toISOString().split('T')[0],
      status: 'Available'
    };
    console.log('Listing data:', listingData);

    try {
      await addMarketListing(listingData);
      alert('Crop listed successfully!');
      setListingFarmland('');
      setListingCropName('');
      setListingCropId('');
      setQuantity('');
      setPricePerUnit('');
      fetchMyListings();
    } catch (err) {
      console.error('Error listing crop:', err);
      alert(err.response?.data?.message || 'Failed to list crop');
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
        <p className="text-stone/60 text-sm font-sans">Loading your dashboard...</p>
      </div>
    );
  }

  return (
    <div className="page-wrapper min-h-screen">
      {/* Navbar */}
      <nav className="topnav">
        <div>
          <div className="nav-title">Farmer Dashboard</div>
          <div className="nav-subtitle">Welcome, {auth.userName}</div>
        </div>
        <button onClick={handleLogout} className="btn-primary-sm" style={{ background: 'linear-gradient(135deg, #E63946, #B41E35)' }}>
          Logout
        </button>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-12">
        {error && <div className="alert-error mb-8 fade-in">{error}</div>}

        {/* Farmlands Section */}
        <div className="mb-16 fade-in">
          <h2 className="font-display text-3xl font-bold text-stone mb-8">Your Farmlands</h2>
          {farmlands.length === 0 ? (
            <div className="card text-center py-16 bg-gradient-to-br from-light to-smoke">
              <p className="text-stone/60 text-lg">No farmlands assigned yet. Contact your landowner.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {farmlands.map(farmland => (
                <div key={farmland.farmlandid} className="card border-l-4 border-secondary hover:shadow-2xl hover:scale-105 transition-all bg-gradient-to-br from-white to-light/30 overflow-hidden">
                  <div className="flex items-start justify-between mb-4">
                    <h3 className="font-display text-xl font-bold text-stone">{farmland.name}</h3>
                    {farmland.cropName ? (
                      <span className="bg-gradient-to-r from-secondary to-primary text-white text-xs px-4 py-1.5 rounded-full font-bold shadow-md">
                        {farmland.cropName}
                      </span>
                    ) : (
                      <span className="bg-smoke text-stone/60 text-xs px-4 py-1.5 rounded-full font-medium border border-light">
                        No Crop
                      </span>
                    )}
                  </div>
                  <div className="space-y-3 border-t border-light pt-4">
                    <div className="flex justify-between text-sm">
                      <span className="text-stone/60 font-medium">Size</span>
                      <span className="font-bold text-stone">{farmland.size}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-stone/60 font-medium">Location</span>
                      <span className="font-bold text-stone">{farmland.location}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Forms Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-16 fade-in">
          {/* Add Crop Form */}
          <div className="card bg-gradient-to-br from-white to-light/20 shadow-lg">
            <h3 className="font-display text-2xl font-bold text-stone mb-6 pb-4 border-b-2 border-primary">Add New Crop Type</h3>
            <form onSubmit={handleAddCrop} className="space-y-5">
              <div>
                <label className="font-semibold text-stone">Crop Name *</label>
                <input
                  type="text"
                  value={cropForm.name}
                  onChange={(e) => setCropForm({ ...cropForm, name: e.target.value })}
                  placeholder="E.g., Rice, Wheat"
                  className="input-field mt-2 py-3 text-base"
                  required
                />
              </div>
              <div>
                <label className="font-semibold text-stone">Variety</label>
                <input
                  type="text"
                  value={cropForm.variety}
                  onChange={(e) => setCropForm({ ...cropForm, variety: e.target.value })}
                  placeholder="E.g., Basmati"
                  className="input-field mt-2 py-3 text-base"
                />
              </div>
              <button type="submit" className="btn-primary mt-6 py-3 text-base font-bold w-full">Add Crop</button>
            </form>
          </div>

          {/* Assign Crop Form */}
          <div className="card bg-gradient-to-br from-white to-secondary/5 shadow-lg">
            <h3 className="font-display text-2xl font-bold text-stone mb-6 pb-4 border-b-2 border-secondary">Assign Crop to Farmland</h3>
            <form onSubmit={handleAssignCrop} className="space-y-5">
              <div>
                <label className="font-semibold text-stone">Select Farmland *</label>
                <select
                  value={assignForm.farmlandid}
                  onChange={(e) => setAssignForm({ ...assignForm, farmlandid: e.target.value })}
                  className="select-field mt-2 py-3 text-base"
                  required
                >
                  <option value="">Choose a farmland...</option>
                  {farmlands.filter(f => !f.cropName).map(f => (
                    <option key={f.farmlandid} value={f.farmlandid}>
                      {f.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-semibold text-stone">Select Crop *</label>
                <input
                  type="text"
                  value={assignForm.cropid}
                  onChange={(e) => setAssignForm({ ...assignForm, cropid: e.target.value })}
                  placeholder="Crop ID"
                  className="input-field mt-2 py-3 text-base"
                  required
                />
              </div>
              <button type="submit" className="btn-primary mt-6 py-3 text-base font-bold w-full">Assign Crop</button>
            </form>
          </div>
        </div>

        {/* Market Listing Section */}
        <div className="mb-16 fade-in">
          <h2 className="font-display text-3xl font-bold text-stone mb-8">List Your Crop for Sale</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Listing Form */}
            <div className="card bg-gradient-to-br from-white to-primary/5 shadow-lg">
              <h3 className="font-display text-2xl font-bold text-stone mb-6 pb-4 border-b-2 border-primary">Create Listing</h3>
              <form onSubmit={handleListCrop} className="space-y-5">
                <div>
                  <label className="font-semibold text-stone">Select Cultivated Farmland *</label>
                  <select
                    value={listingFarmland}
                    onChange={(e) => {
                      setListingFarmland(e.target.value);
                      const selected = cultivatedFarmlands.find(
                        f => f.farmlandid === parseInt(e.target.value)
                      );
                      if (selected) {
                        fetchCropData(selected.cropid);
                      }
                    }}
                    className="select-field mt-2 py-3 text-base"
                    required
                  >
                    <option value="">Choose a farmland...</option>
                    {cultivatedFarmlands.map(f => (
                      <option key={f.farmlandid} value={f.farmlandid}>
                        {f.name} - {f.location}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-stone">Crop Name (Auto-filled)</label>
                  <input
                    type="text"
                    value={listingCropName}
                    readOnly
                    placeholder="Select a farmland first"
                    className="input-field mt-2 py-3 text-base bg-smoke cursor-not-allowed"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="font-semibold text-stone">Quantity (kg) *</label>
                    <input
                      type="number"
                      step="0.1"
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                      placeholder="500"
                      className="input-field mt-2 py-3 text-base"
                      required
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-stone">Price Per Unit (Rs.) *</label>
                    <input
                      type="number"
                      step="0.01"
                      value={pricePerUnit}
                      onChange={(e) => setPricePerUnit(e.target.value)}
                      placeholder="50"
                      className="input-field mt-2 py-3 text-base"
                      required
                    />
                  </div>
                </div>

                <button type="submit" className="btn-primary mt-6 py-3 text-base font-bold w-full">List for Sale</button>
              </form>
            </div>

            {/* Active Listings Display */}
            <div className="card bg-gradient-to-br from-white to-secondary/5 shadow-lg">
              <h3 className="font-display text-2xl font-bold text-stone mb-6 pb-4 border-b-2 border-secondary">My Active Listings</h3>
              {myListings.length === 0 ? (
                <p className="text-stone/60 py-16 text-center text-base">You have no active listings yet.</p>
              ) : (
                <div className="space-y-4 max-h-96 overflow-y-auto">
                  {myListings.map(listing => (
                    <div key={listing.listingid} className="card border-l-4 bg-gradient-to-r from-white to-light/30 hover:shadow-lg transition-all" style={{ borderLeftColor: listing.status === 'Available' ? '#52B788' : '#E63946' }}>
                      <div className="flex items-start justify-between mb-3">
                        <p className="font-display font-bold text-primary text-lg">{listing.crop_name}</p>
                        <span
                          className={`text-xs px-3 py-1.5 rounded-full font-bold shadow-sm ${
                            listing.status === 'Available'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {listing.status}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div className="flex justify-between">
                          <span className="text-stone/60 font-medium">Quantity</span>
                          <span className="font-bold text-stone">{listing.quantity} kg</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-stone/60 font-medium">Price/Unit</span>
                          <span className="font-bold text-stone">Rs. {listing.price_per_unit}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-stone/60 font-medium">Total Value</span>
                          <span className="font-mono font-bold text-primary">{(listing.quantity * listing.price_per_unit).toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-stone/60 font-medium">Listed</span>
                          <span className="font-medium text-stone">{listing.listing_date}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Feature Navigation Grid */}
        <div className="fade-in">
          <h2 className="font-display text-3xl font-bold text-stone mb-8">Farmland Management</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: '🌡️', title: 'Weather', path: '/farmerhome/weather', bg: 'from-blue-50 to-cyan-50', border: 'border-blue-200' },
              { icon: '🌱', title: 'Soil', path: '/farmerhome/soil', bg: 'from-amber-50 to-orange-50', border: 'border-amber-200' },
              { icon: '🦠', title: 'Disease', path: '/farmerhome/reportdisease', bg: 'from-rose-50 to-red-50', border: 'border-rose-200' },
              { icon: '🧪', title: 'Chemicals', path: '/farmerhome/usechemical', bg: 'from-purple-50 to-indigo-50', border: 'border-purple-200' },
              { icon: '🚜', title: 'Machines', path: '/farmerhome/usemachine', bg: 'from-slate-50 to-gray-50', border: 'border-slate-200' },
              { icon: '💧', title: 'Irrigation', path: '/farmerhome/irrigation', bg: 'from-teal-50 to-emerald-50', border: 'border-teal-200' },
              { icon: '🌾', title: 'Harvest', path: '/farmerhome/harvest', bg: 'from-yellow-50 to-lime-50', border: 'border-yellow-200' },
              { icon: '📦', title: 'Storage', path: '/farmerhome/storage', bg: 'from-stone-50 to-neutral-50', border: 'border-stone-200' }
            ].map((item, idx) => (
              <button 
                key={item.path} 
                onClick={() => navigate(item.path)}
                className={`card p-6 bg-gradient-to-br ${item.bg} border-2 ${item.border} hover:shadow-2xl hover:scale-105 transition-all text-center group overflow-hidden relative`}
                style={{ animationDelay: `${idx * 0.05}s` }}
              >
                <div className="absolute inset-0 bg-white/0 group-hover:bg-white/5 transition"></div>
                <div className="relative z-10">
                  <div className="text-5xl mb-4 inline-block group-hover:scale-125 transition-transform duration-300">{item.icon}</div>
                  <p className="font-semibold text-stone text-base">{item.title}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
