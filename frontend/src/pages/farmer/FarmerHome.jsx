import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getFarmlandsByFarmerNIC, addCrop, updateFarmlandCrop, getAllFarmlands, getCropByID, getFarmerListings, addMarketListing, getAllCrops } from '../../services/api';

const BG_IMAGE = 'https://images.unsplash.com/photo-1464226184884-fa280b87c399?w=1920&q=80';

const C = {
  accent:       '#52B788',
  accentLight:  '#95D5B2',
  accentDim:    'rgba(82,183,136,0.15)',
  accentBorder: 'rgba(82,183,136,0.28)',
  text:         '#F0F4EE',
  textMuted:    'rgba(240,244,238,0.52)',
  textSub:      'rgba(240,244,238,0.72)',
  surface:      'rgba(8,18,12,0.72)',
  surfaceCard:  'rgba(12,24,16,0.80)',
  surfaceInput: 'rgba(4,12,7,0.90)',
  navBg:        'rgba(4,10,6,0.88)',
  overlay:      'linear-gradient(160deg, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.40) 50%, rgba(0,0,0,0.75) 100%)',
  warn:         '#D4A853',
  danger:       '#E55C3A',
  success:      '#52B788',
  border:       'rgba(82,183,136,0.28)',
};

// Dropdown options need solid bg — browser native selects ignore transparent bg
const SELECT_BG = '#0d1f14';

const glass = (extra = {}) => ({
  background: C.surfaceCard,
  border: `1px solid ${C.accentBorder}`,
  borderRadius: '16px',
  backdropFilter: 'blur(18px)',
  WebkitBackdropFilter: 'blur(18px)',
  ...extra,
});

const inputStyle = {
  width: '100%',
  boxSizing: 'border-box',
  background: C.surfaceInput,
  border: `1.5px solid ${C.accentBorder}`,
  borderRadius: '10px',
  padding: '0.7rem 1rem',
  color: C.text,
  fontSize: '0.9rem',
  outline: 'none',
  transition: 'border-color 0.2s, box-shadow 0.2s',
  // Fix: explicit color so option text is visible
  colorScheme: 'dark',
};

const labelStyle = {
  display: 'block',
  fontSize: '0.7rem',
  fontWeight: 700,
  color: C.textMuted,
  textTransform: 'uppercase',
  letterSpacing: '0.08em',
  marginBottom: '0.4rem',
};

export default function FarmerHome() {
  const { logout, auth } = useAuth();
  const navigate = useNavigate();

  const [farmlands, setFarmlands]               = useState([]);
  const [crops, setCrops]                       = useState([]);
  const [loading, setLoading]                   = useState(true);
  const [error, setError]                       = useState('');
  const [cropForm, setCropForm]                 = useState({ name: '', variety: '' });
  const [assignForm, setAssignForm]             = useState({ farmlandid: '', cropid: '' });
  const [cultivatedFarmlands, setCultivated]    = useState([]);
  const [listingFarmland, setListingFarmland]   = useState('');
  const [listingCropName, setListingCropName]   = useState('');
  const [listingCropId, setListingCropId]       = useState('');
  const [quantity, setQuantity]                 = useState('');
  const [pricePerUnit, setPricePerUnit]         = useState('');
  const [myListings, setMyListings]             = useState([]);
  const [hoveredTool, setHoveredTool]           = useState(null);
  const [activeTab, setActiveTab]               = useState('addCrop'); // 'addCrop' | 'assignCrop'

  useEffect(() => {
    fetchFarmlands();
    fetchCultivatedFarmlands();
    fetchMyListings();
  }, []);

  const fetchFarmlands = async () => {
    try {
      const [fl, cr] = await Promise.all([getFarmlandsByFarmerNIC(auth.nic), getAllCrops()]);
      setFarmlands(fl.data.data || []);
      setCrops(cr.data.data || []);
    } catch (err) { setError('Failed to load farmlands'); console.error(err); }
    finally { setLoading(false); }
  };

  const fetchCultivatedFarmlands = async () => {
    try {
      const res = await getAllFarmlands();
      setCultivated((res.data.data || []).filter(f => f.farmernic === auth.nic && f.cropid && f.cropid !== 0));
    } catch (err) { console.error(err); }
  };

  const fetchCropData = async (cropId) => {
    try {
      const res = await getCropByID(cropId);
      if (res.data.data) { setListingCropName(res.data.data.name); setListingCropId(res.data.data.cropid); }
    } catch (err) { console.error(err); }
  };

  const fetchMyListings = async () => {
    try {
      const res = await getFarmerListings(auth.nic);
      setMyListings(res.data.data || []);
    } catch (err) { console.error(err); }
  };

  const handleAddCrop = async (e) => {
    e.preventDefault();
    try {
      await addCrop(cropForm);
      alert('Crop added successfully');
      setCropForm({ name: '', variety: '' });
    } catch (err) { alert(err.response?.data?.message || 'Failed to add crop'); }
  };

  const handleAssignCrop = async (e) => {
    e.preventDefault();
    try {
      await updateFarmlandCrop(assignForm.farmlandid, assignForm.cropid);
      alert('Crop assigned successfully');
      fetchFarmlands();
      setAssignForm({ farmlandid: '', cropid: '' });
    } catch (err) { alert(err.response?.data?.message || 'Failed to assign crop'); }
  };

  const handleListCrop = async (e) => {
    e.preventDefault();
    if (!listingFarmland) { alert('Select a farmland'); return; }
    if (!quantity || parseFloat(quantity) <= 0) { alert('Enter valid quantity'); return; }
    if (!pricePerUnit || parseFloat(pricePerUnit) <= 0) { alert('Enter valid price'); return; }
    try {
      await addMarketListing({
        farmlandid: parseInt(listingFarmland), cropid: parseInt(listingCropId),
        crop_name: listingCropName, farmernic: auth.nic,
        quantity: parseFloat(quantity), price_per_unit: parseFloat(pricePerUnit),
        listing_date: new Date().toISOString().split('T')[0], status: 'Available'
      });
      alert('Crop listed successfully!');
      setListingFarmland(''); setListingCropName(''); setListingCropId(''); setQuantity(''); setPricePerUnit('');
      fetchMyListings();
    } catch (err) { alert(err.response?.data?.message || 'Failed to list crop'); }
  };

  const handleLogout = () => { logout(); navigate('/'); };

  const btnPrimary = {
    background: `linear-gradient(135deg, ${C.accent} 0%, #1B4332 100%)`,
    color: '#fff', border: 'none', borderRadius: '10px',
    padding: '0.75rem 1.75rem', fontWeight: 700, cursor: 'pointer',
    fontSize: '0.9rem', letterSpacing: '0.03em', transition: 'opacity 0.2s',
  };
  const btnOutline = {
    background: 'transparent', color: C.text,
    border: `1px solid ${C.accentBorder}`, borderRadius: '10px',
    padding: '0.75rem 1.5rem', fontWeight: 600, cursor: 'pointer', fontSize: '0.9rem',
  };

  // Quick stats derived from data
  const stats = [
    { label: 'My Farmlands',     value: farmlands.length,                                       icon: '', color: C.accent },
    { label: 'Crops Assigned',   value: farmlands.filter(f => f.cropName).length,               icon: '', color: C.accent },
    { label: 'Active Listings',  value: myListings.filter(l => l.status === 'Available').length, icon: '', color: C.accent },
  ];

  const tools = [
    { icon: '🌡️', title: 'Weather',   path: '/farmerhome/weather',       bg: 'https://images.unsplash.com/photo-1504608524841-42584120d693?w=400&q=70' },
    { icon: '🌱', title: 'Soil',       path: '/farmerhome/soil',          bg: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=400&q=70' },
    { icon: '🦠', title: 'Disease',    path: '/farmerhome/reportdisease', bg: 'https://images.unsplash.com/photo-1591154669695-5f2a8d20c089?w=400&q=70' },
    { icon: '🧪', title: 'Chemicals',  path: '/farmerhome/usechemical',   bg: 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=400&q=70' },
    { icon: '🚜', title: 'Machines',   path: '/farmerhome/usemachine',    bg: 'https://images.unsplash.com/photo-1593280339781-16c26f5bdf29?w=400&q=70' },
    { icon: '💧', title: 'Irrigation', path: '/farmerhome/irrigation',    bg: 'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=400&q=70' },
    { icon: '🌾', title: 'Harvest',    path: '/farmerhome/harvest',       bg: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=400&q=70' },
    { icon: '📦', title: 'Storage',    path: '/farmerhome/storage',       bg: 'https://images.unsplash.com/photo-1560493676-04071c5f467b?w=400&q=70' },
  ];

  if (loading) return (
    <div style={{ minHeight: '100vh', background: `url(${BG_IMAGE}) center/cover`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '1rem' }}>
      <div style={{ width: '44px', height: '44px', border: `3px solid ${C.accentBorder}`, borderTop: `3px solid ${C.accent}`, borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      <p style={{ color: C.textMuted, fontSize: '0.9rem' }}>Loading your dashboard...</p>
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', position: 'relative', fontFamily: 'DM Sans, sans-serif' }}>
      <style>{`
        @keyframes fadeUp { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
        @keyframes spin   { to{transform:rotate(360deg)} }
        .fc { animation: fadeUp 0.4s ease both; }
        input:focus, select:focus { border-color: ${C.accent} !important; box-shadow: 0 0 0 3px ${C.accentDim} !important; outline: none; }
        select option { background: ${SELECT_BG}; color: ${C.text}; }
        ::-webkit-scrollbar { width: 6px; } ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: ${C.accentBorder}; border-radius: 3px; }
      `}</style>

      <img src={BG_IMAGE} alt="" style={{ position: 'fixed', inset: 0, width: '100%', height: '100%', objectFit: 'cover', zIndex: 0 }} />
      <div style={{ position: 'fixed', inset: 0, background: C.overlay, zIndex: 1 }} />

      <div style={{ position: 'relative', zIndex: 2 }}>

        {/* ── NAVBAR ── */}
        <nav style={{ position: 'sticky', top: 0, zIndex: 50, background: C.navBg, backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)', borderBottom: `1px solid ${C.accentBorder}`, padding: '0 2rem', height: '64px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
            <div style={{ width: '36px', height: '36px', background: `rgba(82,183,136,0.15)`, border: `1px solid ${C.accentBorder}`, borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem' }}>🌾</div>
            <div>
              <p style={{ fontSize: '0.65rem', color: C.accent, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', margin: 0 }}>CropMaster</p>
              <h1 style={{ fontFamily: 'Georgia, serif', fontSize: '1.1rem', fontWeight: 700, color: C.text, margin: 0, lineHeight: 1.2 }}>Farmer Dashboard</h1>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '0.65rem', color: C.textMuted, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Signed in as</div>
              <div style={{ fontSize: '0.875rem', fontWeight: 700, color: C.text }}>{auth?.userName || auth?.nic}</div>
            </div>
            <button onClick={handleLogout} style={{ ...btnOutline, padding: '0.45rem 1.1rem', fontSize: '0.82rem' }}>Logout</button>
          </div>
        </nav>

        <div style={{ maxWidth: '1320px', margin: '0 auto', padding: '2.5rem 1.5rem 4rem' }}>

          {error && <div style={{ background: 'rgba(229,92,58,0.12)', border: '1px solid rgba(229,92,58,0.35)', color: '#f8a090', borderRadius: '10px', padding: '0.9rem 1.25rem', marginBottom: '2rem', fontSize: '0.9rem' }}>{error}</div>}

          {/* ── SECTION HEADER ── */}
          <PageHeader title="Farmer Overview" sub="Monitor your farmlands, crops and market activity" C={C} />

          {/* ── STATS ROW ── */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '2.5rem' }}>
            {stats.map((s, i) => (
              <div key={i} className="fc" style={{ ...glass(), borderLeft: `3px solid ${s.color}`, padding: '1.25rem 1.5rem', animationDelay: `${i * 0.06}s` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <span style={{ fontSize: '0.68rem', color: C.textMuted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em' }}>{s.label}</span>
                  <span style={{ fontSize: '1.2rem' }}>{s.icon}</span>
                </div>
                <div style={{ fontSize: '2.2rem', fontWeight: 800, color: C.text, fontFamily: 'Georgia, serif', lineHeight: 1 }}>{s.value}</div>
              </div>
            ))}
          </div>

          {/* ── FARMLANDS GRID ── */}
          <SectionLabel title="Your Farmlands" sub="Farmlands assigned to you by the landowner" C={C} />
          {farmlands.length === 0 ? (
            <EmptyState icon="🌾" msg="No farmlands assigned yet. Contact your landowner." C={C} />
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem', marginBottom: '2.5rem' }}>
              {farmlands.map((f, idx) => (
                <div key={f.farmlandid} className="fc" style={{ ...glass(), padding: '1.5rem', animationDelay: `${idx * 0.06}s`, minHeight: '200px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                    <div>
                      <h3 style={{ fontFamily: 'Georgia, serif', fontSize: '1.1rem', fontWeight: 700, color: C.text, margin: '0 0 0.2rem' }}>{f.name}</h3>
                      <span style={{ fontSize: '0.78rem', color: C.textMuted }}>{f.location}</span>
                    </div>
                    <span style={{ padding: '0.22rem 0.7rem', borderRadius: '999px', fontSize: '0.7rem', fontWeight: 700, whiteSpace: 'nowrap', background: f.cropName ? 'rgba(82,183,136,0.18)' : 'rgba(240,244,238,0.07)', color: f.cropName ? C.accent : C.textMuted }}>
                      {f.cropName || 'No crop'}
                    </span>
                  </div>
                  <div style={{ borderTop: `1px solid ${C.accentBorder}`, paddingTop: '0.9rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
                    {[['Size', f.size], ['Storage', f.storageName || '—'], ['Harvest', f.harvestMethod || '—'], ['Irrigation', f.irrigationMethod || '—']].map(([k, v]) => (
                      <div key={k}>
                        <div style={{ fontSize: '0.68rem', color: C.textMuted, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.15rem' }}>{k}</div>
                        <div style={{ fontSize: '0.85rem', color: C.text, fontWeight: 600 }}>{v}</div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ── CROP MANAGEMENT — tabbed panel ── */}
          <SectionLabel title="Crop Management" sub="Add new crop varieties or assign crops to your farmlands" C={C} />
          <div style={{ ...glass(), marginBottom: '2.5rem', overflow: 'hidden' }}>
            {/* Tab bar */}
            <div style={{ display: 'flex', borderBottom: `1px solid ${C.accentBorder}` }}>
              {[['addCrop', '🌿 Add Crop Type'], ['assignCrop', '📌 Assign to Farmland']].map(([key, label]) => (
                <button key={key} onClick={() => setActiveTab(key)} style={{ padding: '1rem 1.75rem', background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.875rem', fontWeight: 700, color: activeTab === key ? C.accent : C.textMuted, borderBottom: `2px solid ${activeTab === key ? C.accent : 'transparent'}`, transition: 'all 0.2s', letterSpacing: '0.02em' }}>
                  {label}
                </button>
              ))}
            </div>

            <div style={{ padding: '1.75rem', maxWidth: '520px' }}>
              {activeTab === 'addCrop' ? (
                <form onSubmit={handleAddCrop} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div>
                    <label style={labelStyle}>Crop Name *</label>
                    <input type="text" value={cropForm.name} onChange={e => setCropForm({ ...cropForm, name: e.target.value })} placeholder="e.g., Rice, Wheat" style={inputStyle} required />
                  </div>
                  <div>
                    <label style={labelStyle}>Variety</label>
                    <input type="text" value={cropForm.variety} onChange={e => setCropForm({ ...cropForm, variety: e.target.value })} placeholder="e.g., Basmati" style={inputStyle} />
                  </div>
                  <div><button type="submit" style={btnPrimary}>Add Crop</button></div>
                </form>
              ) : (
                <form onSubmit={handleAssignCrop} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div>
                    <label style={labelStyle}>Select Farmland *</label>
                    <select value={assignForm.farmlandid} onChange={e => setAssignForm({ ...assignForm, farmlandid: e.target.value })} style={{ ...inputStyle, background: SELECT_BG }} required>
                      <option value="">Choose a farmland...</option>
                      {farmlands.filter(f => !f.cropName).map(f => <option key={f.farmlandid} value={f.farmlandid}>{f.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={labelStyle}>Select Crop *</label>
                    <select value={assignForm.cropid || ''} onChange={e => setAssignForm({ ...assignForm, cropid: e.target.value, cropID: e.target.value })} style={{ ...inputStyle, background: SELECT_BG }} required>
                      <option value="">Select a crop...</option>
                      {crops.map(c => <option key={c.cropid} value={c.cropid}>{c.name}{c.variety ? ` (${c.variety})` : ''}</option>)}
                    </select>
                  </div>
                  <div><button type="submit" style={btnPrimary}>Assign Crop</button></div>
                </form>
              )}
            </div>
          </div>

          {/* ── MARKET LISTING — split layout ── */}
          <SectionLabel title="Marketplace" sub="List harvested crops for sale and track your active listings" C={C} />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2.5rem' }}>

            {/* Create listing form */}
            <div style={{ ...glass(), padding: '1.75rem' }}>
              <h3 style={{ fontFamily: 'Georgia, serif', fontSize: '1.1rem', fontWeight: 700, color: C.text, margin: '0 0 1.25rem', paddingBottom: '0.75rem', borderBottom: `1px solid ${C.accentBorder}` }}>Create Listing</h3>
              <form onSubmit={handleListCrop} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                  <label style={labelStyle}>Cultivated Farmland *</label>
                  <select value={listingFarmland} onChange={e => { setListingFarmland(e.target.value); const sel = cultivatedFarmlands.find(f => f.farmlandid === parseInt(e.target.value)); if (sel) fetchCropData(sel.cropid); }} style={{ ...inputStyle, background: SELECT_BG }} required>
                    <option value="">Choose a farmland...</option>
                    {cultivatedFarmlands.map(f => <option key={f.farmlandid} value={f.farmlandid}>{f.name} — {f.location}</option>)}
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>Crop (Auto-filled)</label>
                  <input type="text" value={listingCropName} readOnly placeholder="Select farmland first" style={{ ...inputStyle, opacity: 0.55, cursor: 'default' }} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
                  <div>
                    <label style={labelStyle}>Quantity (kg) *</label>
                    <input type="number" step="0.1" value={quantity} onChange={e => setQuantity(e.target.value)} placeholder="500" style={inputStyle} required />
                  </div>
                  <div>
                    <label style={labelStyle}>Price/Unit (Rs.) *</label>
                    <input type="number" step="0.01" value={pricePerUnit} onChange={e => setPricePerUnit(e.target.value)} placeholder="50" style={inputStyle} required />
                  </div>
                </div>
                {listingCropName && (
                  <div style={{ background: 'rgba(82,183,136,0.08)', border: `1px solid ${C.accentBorder}`, borderRadius: '10px', padding: '0.85rem 1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.8rem', color: C.textMuted }}>Total Value</span>
                    <span style={{ fontFamily: 'Georgia, serif', fontSize: '1.25rem', fontWeight: 800, color: C.accent }}>
                      Rs. {quantity && pricePerUnit ? (parseFloat(quantity) * parseFloat(pricePerUnit)).toFixed(2) : '—'}
                    </span>
                  </div>
                )}
                <button type="submit" style={{ ...btnPrimary, marginTop: '0.25rem' }}>List for Sale</button>
              </form>
            </div>

            {/* Active listings */}
            <div style={{ ...glass(), padding: '1.75rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', paddingBottom: '0.75rem', borderBottom: `1px solid ${C.accentBorder}` }}>
                <h3 style={{ fontFamily: 'Georgia, serif', fontSize: '1.1rem', fontWeight: 700, color: C.text, margin: 0 }}>My Active Listings</h3>
                <span style={{ background: 'rgba(82,183,136,0.15)', color: C.accent, borderRadius: '999px', padding: '0.2rem 0.65rem', fontSize: '0.75rem', fontWeight: 700 }}>{myListings.length}</span>
              </div>
              {myListings.length === 0 ? (
                <EmptyState icon="📋" msg="No active listings yet" C={C} />
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '380px', overflowY: 'auto', paddingRight: '4px' }}>
                  {myListings.map(l => (
                    <div key={l.listingid} style={{ background: 'rgba(240,244,238,0.04)', border: `1px solid ${C.accentBorder}`, borderRadius: '10px', padding: '1rem 1.1rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
                        <span style={{ fontWeight: 700, color: C.text, fontSize: '0.9rem' }}>{l.crop_name}</span>
                        <span style={{ padding: '0.18rem 0.6rem', borderRadius: '999px', fontSize: '0.68rem', fontWeight: 700, background: l.status === 'Available' ? 'rgba(82,183,136,0.18)' : 'rgba(229,92,58,0.18)', color: l.status === 'Available' ? C.accent : C.danger }}>{l.status}</span>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.4rem', fontSize: '0.8rem' }}>
                        <div><div style={{ color: C.textMuted, fontSize: '0.68rem' }}>QTY</div><div style={{ color: C.text, fontWeight: 600 }}>{l.quantity} kg</div></div>
                        <div><div style={{ color: C.textMuted, fontSize: '0.68rem' }}>PRICE</div><div style={{ color: C.text, fontWeight: 600 }}>Rs. {l.price_per_unit}</div></div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* ── FARM TOOLS ── */}
          <SectionLabel title="Farm Management Tools" sub="Quick access to all farming operations" C={C} />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem' }}>
            {tools.map((tool, idx) => (
              <button key={tool.path} onClick={() => navigate(tool.path)} onMouseEnter={() => setHoveredTool(idx)} onMouseLeave={() => setHoveredTool(null)} className="fc"
                style={{ position: 'relative', overflow: 'hidden', border: `1.5px solid ${hoveredTool === idx ? C.accent : C.accentBorder}`, borderRadius: '14px', cursor: 'pointer', padding: '1.75rem 1rem', background: 'none', textAlign: 'center', transition: 'all 0.25s ease', transform: hoveredTool === idx ? 'translateY(-4px)' : 'translateY(0)', boxShadow: hoveredTool === idx ? `0 12px 32px rgba(0,0,0,0.4), 0 0 0 1px ${C.accent}33` : 'none', animationDelay: `${idx * 0.04}s` }}>
                <img src={tool.bg} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', zIndex: 0, filter: hoveredTool === idx ? 'brightness(0.42)' : 'brightness(0.18)', transition: 'filter 0.25s ease' }} />
                <div style={{ position: 'absolute', inset: 0, background: 'rgba(8,18,12,0.55)', zIndex: 1 }} />
                <div style={{ position: 'relative', zIndex: 2 }}>
                  <div style={{ fontSize: '2.2rem', marginBottom: '0.6rem' }}>{tool.icon}</div>
                  <div style={{ color: hoveredTool === idx ? C.accentLight : C.text, fontWeight: 700, fontSize: '0.875rem', transition: 'color 0.2s' }}>{tool.title}</div>
                </div>
              </button>
            ))}
          </div>

        </div>
      </div>
    </div>
  );
}

function PageHeader({ title, sub, C }) {
  return (
    <div style={{ marginBottom: '2rem' }}>
      <h2 style={{ fontFamily: 'Georgia, serif', fontSize: '2rem', fontWeight: 700, color: C.text, margin: '0 0 0.3rem' }}>{title}</h2>
      <p style={{ color: C.textMuted, fontSize: '0.9rem', margin: '0 0 1.1rem' }}>{sub}</p>
      <div style={{ height: '2px', background: `linear-gradient(to right, ${C.accent}, transparent)` }} />
    </div>
  );
}

function SectionLabel({ title, sub, C }) {
  return (
    <div style={{ marginBottom: '1rem', marginTop: '0.5rem' }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.75rem' }}>
        <h3 style={{ fontFamily: 'Georgia, serif', fontSize: '1.25rem', fontWeight: 700, color: C.text, margin: 0 }}>{title}</h3>
        <span style={{ fontSize: '0.8rem', color: C.textMuted }}>{sub}</span>
      </div>
      <div style={{ height: '1px', background: C.accentBorder, marginTop: '0.65rem', marginBottom: '1.1rem' }} />
    </div>
  );
}

function EmptyState({ icon, msg, C }) {
  return (
    <div style={{ textAlign: 'center', padding: '2.5rem 1rem', color: C.textMuted }}>
      <div style={{ fontSize: '2rem', marginBottom: '0.6rem', opacity: 0.5 }}>{icon}</div>
      <div style={{ fontSize: '0.85rem' }}>{msg}</div>
    </div>
  );
}