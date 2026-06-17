import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getFarmlandsByOwnerNIC, addFarmland, updateFarmlandFarmer, getDashboardStats, getUnassignedFarmers } from '../../services/api';

const BG_IMAGE = 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1920&q=80';

const C = {
  accent:       '#52B788',
  accentLight:  '#95D5B2',
  accentDim:    'rgba(82,183,136,0.15)',
  accentBorder: 'rgba(82,183,136,0.28)',
  text:         '#F0F4EE',
  textMuted:    'rgba(240,244,238,0.52)',
  surface:      'rgba(8,18,12,0.72)',
  surfaceCard:  'rgba(12,24,16,0.80)',
  surfaceInput: 'rgba(4,12,7,0.90)',
  navBg:        'rgba(4,10,6,0.88)',
  overlay:      'linear-gradient(160deg,rgba(0,0,0,0.75) 0%,rgba(0,0,0,0.40) 50%,rgba(0,0,0,0.75) 100%)',
  warn:         '#D4A853',
  danger:       '#E55C3A',
  success:      '#52B788',
};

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
  width: '100%', boxSizing: 'border-box',
  background: C.surfaceInput,
  border: `1.5px solid ${C.accentBorder}`,
  borderRadius: '10px', padding: '0.7rem 1rem',
  color: C.text, fontSize: '0.9rem', outline: 'none',
  transition: 'border-color 0.2s, box-shadow 0.2s',
  colorScheme: 'dark',
};

const labelStyle = {
  display: 'block', fontSize: '0.7rem', fontWeight: 700,
  color: C.textMuted, textTransform: 'uppercase',
  letterSpacing: '0.08em', marginBottom: '0.4rem',
};

export default function OwnerHome() {
  const { logout, auth } = useAuth();
  const navigate = useNavigate();

  const [farmlands, setFarmlands]           = useState([]);
  const [unassignedFarmers, setUnassigned]  = useState([]);
  const [loading, setLoading]               = useState(true);
  const [error, setError]                   = useState('');
  const [stats, setStats]                   = useState({
    totalFarmlands: 0, cultivatedFarmlands: 0,
    uncultivatedFarmlands: 0, totalFarmers: 0,
    experiencedFarmers: 0, inexperiencedFarmers: 0
  });

  const [activeTab, setActiveTab]               = useState('add');
  const [newFarmland, setNewFarmland]           = useState({ name: '', size: '', location: '' });
  const [selectedFarmland, setSelectedFarmland] = useState('');
  const [selectedFarmer, setSelectedFarmer]     = useState('');
  const [hoveredCard, setHoveredCard]           = useState(null);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [fl, ua, st] = await Promise.all([
        getFarmlandsByOwnerNIC(auth.nic),
        getUnassignedFarmers(),
        getDashboardStats()
      ]);
      setFarmlands(fl.data.data || []);
      setUnassigned(ua.data.data || []);
      setStats(st.data.data || {});
      setError('');
    } catch {
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const myAssignedFarmers = farmlands
    .filter(f => f.farmerName && f.farmernic)
    .map(f => ({
      name:      f.farmerName,
      nic:       f.farmernic,
      experince: f.experince || null,
      farmland:  f.name,
    }));

  const myTotal       = farmlands.length;
  const myCultivated  = farmlands.filter(f => f.cropid && f.cropid !== 0).length;
  const myUncultivated = myTotal - myCultivated;
  const myAssigned    = farmlands.filter(f => f.farmernic).length;

  const handleAddFarmland = async (e) => {
    e.preventDefault();
    try {
      await addFarmland({
        name:     newFarmland.name,
        size:     parseFloat(newFarmland.size),
        location: newFarmland.location,
        ownerNIC: auth.nic
      });
      alert('Farmland added successfully');
      setNewFarmland({ name: '', size: '', location: '' });
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add farmland');
    }
  };

  const handleAssignFarmer = async (e) => {
    e.preventDefault();
    if (!selectedFarmland) { alert('Please select a farmland'); return; }
    if (!selectedFarmer)   { alert('Please select a farmer');   return; }
    const fl = farmlands.find(f => f.farmlandid === parseInt(selectedFarmland));
    if (!fl) { alert('You can only assign farmers to your own farmlands.'); return; }
    try {
      await updateFarmlandFarmer(parseInt(selectedFarmland), selectedFarmer);
      alert('Farmer assigned successfully');
      setSelectedFarmland('');
      setSelectedFarmer('');
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to assign farmer');
    }
  };

  const handleLogout = () => { logout(); navigate('/'); };

  const btnPrimary = {
    background: `linear-gradient(135deg,${C.accent} 0%,#1B4332 100%)`,
    color: '#fff', border: 'none', borderRadius: '10px',
    padding: '0.75rem 1.75rem', fontWeight: 700, cursor: 'pointer',
    fontSize: '0.9rem', letterSpacing: '0.03em',
  };

  const btnOutline = {
    background: 'transparent', color: C.text,
    border: `1px solid ${C.accentBorder}`, borderRadius: '10px',
    padding: '0.75rem 1.5rem', fontWeight: 600, cursor: 'pointer', fontSize: '0.9rem',
  };

  const statsConfig = [
    { label: 'My Farmlands',        value: myTotal,        icon: '🗺️', color: C.accent   },
    { label: 'Cultivated',          value: myCultivated,   icon: '🌱', color: C.success  },
    { label: 'Uncultivated',        value: myUncultivated, icon: '🏜️', color: C.warn     },
    { label: 'Farmers on My Land',  value: myAssigned,     icon: '👥', color: C.accent   },
    { label: 'Experienced (Global)',value: stats.experiencedFarmers,   icon: '🏆', color: C.success },
    { label: 'Available to Assign', value: unassignedFarmers.length,   icon: '🌿', color: C.warn   },
  ];

  if (loading) return (
    <div style={{ minHeight: '100vh', background: `url(${BG_IMAGE}) center/cover`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '1rem' }}>
      <div style={{ width: '44px', height: '44px', border: `3px solid ${C.accentBorder}`, borderTop: `3px solid ${C.accent}`, borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      <p style={{ color: C.textMuted, fontSize: '0.9rem' }}>Loading dashboard...</p>
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', position: 'relative', fontFamily: 'DM Sans, sans-serif' }}>
      <style>{`
        @keyframes fadeUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
        @keyframes spin{to{transform:rotate(360deg)}}
        .fc{animation:fadeUp 0.4s ease both}
        input:focus,select:focus{border-color:${C.accent}!important;box-shadow:0 0 0 3px ${C.accentDim}!important;outline:none}
        select option{background:${SELECT_BG};color:${C.text}}
        ::-webkit-scrollbar{width:6px}::-webkit-scrollbar-track{background:transparent}
        ::-webkit-scrollbar-thumb{background:${C.accentBorder};border-radius:3px}
      `}</style>

      <img src={BG_IMAGE} alt="" style={{ position: 'fixed', inset: 0, width: '100%', height: '100%', objectFit: 'cover', zIndex: 0 }} />
      <div style={{ position: 'fixed', inset: 0, background: C.overlay, zIndex: 1 }} />

      <div style={{ position: 'relative', zIndex: 2 }}>

        {/* ── NAVBAR ── */}
        <nav style={{ position: 'sticky', top: 0, zIndex: 50, background: C.navBg, backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)', borderBottom: `1px solid ${C.accentBorder}`, padding: '0 2rem', height: '64px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
            <div style={{ width: '36px', height: '36px', background: 'rgba(82,183,136,0.15)', border: `1px solid ${C.accentBorder}`, borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem' }}>🌾</div>
            <div>
              <p style={{ fontSize: '0.65rem', color: C.accent, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', margin: 0 }}>CropMaster</p>
              <h1 style={{ fontFamily: 'Georgia, serif', fontSize: '1.1rem', fontWeight: 700, color: C.text, margin: 0, lineHeight: 1.2 }}>Landowner Dashboard</h1>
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

          {error && (
            <div style={{ background: 'rgba(229,92,58,0.12)', border: '1px solid rgba(229,92,58,0.35)', color: '#f8a090', borderRadius: '10px', padding: '0.9rem 1.25rem', marginBottom: '2rem', fontSize: '0.9rem' }}>
              {error}
            </div>
          )}

          <PageHeader title="My Portfolio Overview" sub={`Showing data for your ${myTotal} farmland${myTotal !== 1 ? 's' : ''} only`} C={C} />

          {/* ── STATS ── */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '1rem', marginBottom: '2.5rem' }}>
            {statsConfig.map((s, i) => (
              <div key={i} className="fc" style={{ ...glass(), borderLeft: `3px solid ${s.color}`, padding: '1.25rem 1.5rem', animationDelay: `${i * 0.06}s` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <span style={{ fontSize: '0.68rem', color: C.textMuted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em' }}>{s.label}</span>
                  <span style={{ fontSize: '1.2rem' }}>{s.icon}</span>
                </div>
                <div style={{ fontSize: '2.6rem', fontWeight: 800, color: C.text, fontFamily: 'Georgia, serif', lineHeight: 1 }}>{s.value ?? 0}</div>
              </div>
            ))}
          </div>

          {/* ── MY FARMLANDS ── */}
          <SectionLabel title="My Farmlands" sub="Only farmlands registered under your account" C={C} />
          {farmlands.length === 0 ? (
            <EmptyState icon="🗺️" msg="No farmlands added yet. Use the panel below to add your first farmland." C={C} />
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(300px,1fr))', gap: '1rem', marginBottom: '2.5rem' }}>
              {farmlands.map((f, idx) => (
                <div key={f.farmlandid} className="fc"
                  onMouseEnter={() => setHoveredCard(f.farmlandid)}
                  onMouseLeave={() => setHoveredCard(null)}
                  style={{ ...glass(), padding: '1.5rem', animationDelay: `${idx * 0.06}s`, minHeight: '160px', transition: 'all 0.25s ease', transform: hoveredCard === f.farmlandid ? 'translateY(-4px)' : 'translateY(0)', boxShadow: hoveredCard === f.farmlandid ? `0 12px 32px rgba(0,0,0,0.4),0 0 0 1px ${C.accent}33` : 'none', borderColor: hoveredCard === f.farmlandid ? C.accent : C.accentBorder }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                    <div>
                      <h3 style={{ fontFamily: 'Georgia, serif', fontSize: '1.05rem', fontWeight: 700, color: C.text, margin: '0 0 0.2rem' }}>{f.name}</h3>
                      <span style={{ fontSize: '0.78rem', color: C.textMuted }}>{f.location}</span>
                    </div>
                    <span style={{ padding: '0.22rem 0.7rem', borderRadius: '999px', fontSize: '0.68rem', fontWeight: 700, whiteSpace: 'nowrap', background: f.farmerName ? 'rgba(82,183,136,0.18)' : 'rgba(212,168,83,0.15)', color: f.farmerName ? C.accent : C.warn }}>
                      {f.farmerName || 'Unassigned'}
                    </span>
                  </div>
                  <div style={{ borderTop: `1px solid ${C.accentBorder}`, paddingTop: '0.9rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
                    <div>
                      <div style={{ fontSize: '0.65rem', color: C.textMuted, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.15rem' }}>Size</div>
                      <div style={{ fontSize: '0.88rem', color: C.text, fontWeight: 600 }}>{f.size} acres</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.65rem', color: C.textMuted, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.15rem' }}>Crop</div>
                      <div style={{ fontSize: '0.88rem', color: C.text, fontWeight: 600 }}>{f.cropName || '—'}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.65rem', color: C.textMuted, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.15rem' }}>Irrigation</div>
                      <div style={{ fontSize: '0.88rem', color: C.text, fontWeight: 600 }}>{f.irrigationMethod || '—'}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.65rem', color: C.textMuted, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.15rem' }}>Harvest</div>
                      <div style={{ fontSize: '0.88rem', color: C.text, fontWeight: 600 }}>{f.harvestMethod || '—'}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.65rem', color: C.textMuted, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.15rem' }}>Storage</div>
                      <div style={{ fontSize: '0.88rem', color: C.text, fontWeight: 600 }}>{f.storageName || '—'}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ── FARMERS ON MY LAND (derived — only this owner's assigned farmers) ── */}
          <SectionLabel title="Farmers on My Farmlands" sub="Only farmers currently working on your properties" C={C} />
          <div style={{ ...glass(), marginBottom: '2.5rem', overflow: 'hidden' }}>
            {myAssignedFarmers.length === 0 ? (
              <div style={{ padding: '2.5rem', textAlign: 'center', color: C.textMuted, fontSize: '0.875rem' }}>
                No farmers assigned to your farmlands yet.
              </div>
            ) : (
              <>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
                    <thead>
                      <tr style={{ borderBottom: `2px solid ${C.accentBorder}`, background: 'rgba(82,183,136,0.05)' }}>
                        {['Farmer Name', 'NIC', 'Working on Farmland'].map(h => (
                          <th key={h} style={{ padding: '0.9rem 1.25rem', textAlign: 'left', fontWeight: 700, color: C.accent, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.06em', whiteSpace: 'nowrap' }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {myAssignedFarmers.map((f, i) => (
                        <tr key={f.nic || i}
                          style={{ borderBottom: `1px solid ${C.accentBorder}`, transition: 'background 0.18s' }}
                          onMouseEnter={e => e.currentTarget.style.background = 'rgba(82,183,136,0.06)'}
                          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                          <td style={{ padding: '0.9rem 1.25rem', fontWeight: 600, color: C.text }}>{f.name}</td>
                          <td style={{ padding: '0.9rem 1.25rem', color: C.textMuted, fontFamily: 'monospace', fontSize: '0.82rem' }}>{f.nic}</td>
                          <td style={{ padding: '0.9rem 1.25rem' }}>
                            <span style={{ padding: '0.22rem 0.7rem', borderRadius: '999px', fontSize: '0.7rem', fontWeight: 700, background: 'rgba(82,183,136,0.12)', color: C.accent }}>
                              {f.farmland}
                            </span>
                          </td>
                          {/* <td style={{ padding: '0.9rem 1.25rem', color: C.textMuted, fontSize: '0.82rem' }}>
                            {f.experince || 'Not specified'}
                          </td> */}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div style={{ padding: '0.75rem 1.25rem', background: 'rgba(82,183,136,0.05)', borderTop: `1px solid ${C.accentBorder}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.78rem', color: C.textMuted }}>{myAssignedFarmers.length} farmer{myAssignedFarmers.length !== 1 ? 's' : ''} working on your land</span>
                  <span style={{ fontSize: '0.78rem', color: C.textMuted }}>{farmlands.length - myAssignedFarmers.length} farmland{(farmlands.length - myAssignedFarmers.length) !== 1 ? 's' : ''} still unassigned</span>
                </div>
              </>
            )}
          </div>

          {/* ── ACTION PANEL ── */}
          <SectionLabel title="Quick Actions" sub="Add farmlands or assign farmers from one place" C={C} />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2.5rem' }}>

            <div style={{ ...glass(), overflow: 'hidden' }}>
              <div style={{ display: 'flex', borderBottom: `1px solid ${C.accentBorder}` }}>
                {[['add', '🌾 Add Farmland'], ['assign', ' Assign Farmer']].map(([key, label]) => (
                  <button key={key} onClick={() => setActiveTab(key)} style={{ padding: '1rem 1.5rem', background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 700, color: activeTab === key ? C.accent : C.textMuted, borderBottom: `2px solid ${activeTab === key ? C.accent : 'transparent'}`, transition: 'all 0.2s', letterSpacing: '0.02em' }}>
                    {label}
                  </button>
                ))}
              </div>

              <div style={{ padding: '1.75rem', maxWidth: '460px' }}>
                {activeTab === 'add' ? (
                  <form onSubmit={handleAddFarmland} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div>
                      <label style={labelStyle}>Farmland Name *</label>
                      <input type="text" value={newFarmland.name} onChange={e => setNewFarmland({ ...newFarmland, name: e.target.value })} placeholder="e.g., North Field A" style={inputStyle} required />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
                      <div>
                        <label style={labelStyle}>Size (acres) *</label>
                        <input type="number" step="0.1" value={newFarmland.size} onChange={e => setNewFarmland({ ...newFarmland, size: e.target.value })} placeholder="e.g., 12.5" style={inputStyle} required />
                      </div>
                      <div>
                        <label style={labelStyle}>Location *</label>
                        <input type="text" value={newFarmland.location} onChange={e => setNewFarmland({ ...newFarmland, location: e.target.value })} placeholder="e.g., District Lahore" style={inputStyle} required />
                      </div>
                    </div>
                    <div><button type="submit" style={btnPrimary}>Add Farmland</button></div>
                  </form>
                ) : (
                  <form onSubmit={handleAssignFarmer} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div>
                      <label style={labelStyle}>Select Your Farmland *</label>
                      <select value={selectedFarmland} onChange={e => setSelectedFarmland(e.target.value)} style={{ ...inputStyle, background: SELECT_BG }} required>
                        <option value="">Choose a farmland...</option>
                        {farmlands.map(f => (
                          <option key={f.farmlandid} value={f.farmlandid}>
                            {f.name} {f.farmerName ? `(${f.farmerName})` : '(unassigned)'}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label style={labelStyle}>Select Farmer *</label>
                      <select value={selectedFarmer} onChange={e => setSelectedFarmer(e.target.value)} style={{ ...inputStyle, background: SELECT_BG }} required>
                        <option value="">Choose a farmer...</option>
                        {unassignedFarmers.map(f => (
                          <option key={f.farmerid} value={f.nic}>{f.name}</option>
                        ))}
                      </select>
                      <p style={{ fontSize: '0.72rem', color: C.textMuted, marginTop: '0.35rem' }}>Only unassigned farmers are listed.</p>
                    </div>
                    <div><button type="submit" style={btnPrimary}>Assign Farmer</button></div>
                  </form>
                )}
              </div>
            </div>

            {/* Portfolio Summary */}
            <div style={{ ...glass(), padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <h3 style={{ fontFamily: 'Georgia, serif', fontSize: '1.1rem', fontWeight: 700, color: C.text, margin: '0 0 0.25rem', paddingBottom: '0.75rem', borderBottom: `1px solid ${C.accentBorder}` }}>My Portfolio Summary</h3>
              {[
                { label: 'My Farmlands with Farmers',    value: `${myAssigned} / ${myTotal}`,           color: C.accent  },
                { label: 'My Farmlands without Farmers', value: `${myTotal - myAssigned}`,               color: C.warn    },
                { label: 'My Farmlands with Crops',      value: `${myCultivated} / ${myTotal}`,          color: C.accent  },
                { label: 'Farmers Available to Assign',  value: `${unassignedFarmers.length}`,           color: C.success },
              ].map((row, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.85rem 1rem', background: 'rgba(240,244,238,0.04)', borderRadius: '10px', border: `1px solid ${C.accentBorder}` }}>
                  <span style={{ fontSize: '0.82rem', color: C.textMuted }}>{row.label}</span>
                  <span style={{ fontSize: '1.1rem', fontWeight: 800, color: row.color, fontFamily: 'Georgia, serif' }}>{row.value}</span>
                </div>
              ))}

              <div style={{ marginTop: 'auto' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: C.textMuted, marginBottom: '0.4rem' }}>
                  <span>Farmer assignment coverage</span>
                  <span>{myTotal ? Math.round((myAssigned / myTotal) * 100) : 0}%</span>
                </div>
                <div style={{ height: '6px', background: 'rgba(240,244,238,0.08)', borderRadius: '3px', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${myTotal ? (myAssigned / myTotal) * 100 : 0}%`, background: `linear-gradient(90deg,${C.accent},${C.accentLight})`, borderRadius: '3px', transition: 'width 0.8s ease' }} />
                </div>
              </div>
            </div>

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
      <div style={{ height: '2px', background: `linear-gradient(to right,${C.accent},transparent)` }} />
    </div>
  );
}

function SectionLabel({ title, sub, C }) {
  return (
    <div style={{ marginBottom: '1rem', marginTop: '0.25rem' }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.75rem' }}>
        <h3 style={{ fontFamily: 'Georgia, serif', fontSize: '1.2rem', fontWeight: 700, color: C.text, margin: 0 }}>{title}</h3>
        <span style={{ fontSize: '0.8rem', color: C.textMuted }}>{sub}</span>
      </div>
      <div style={{ height: '1px', background: C.accentBorder, marginTop: '0.6rem', marginBottom: '1.1rem' }} />
    </div>
  );
}

function EmptyState({ icon, msg, C }) {
  return (
    <div style={{ textAlign: 'center', padding: '2.5rem 1rem', color: C.textMuted, marginBottom: '2.5rem' }}>
      <div style={{ fontSize: '2rem', marginBottom: '0.6rem', opacity: 0.45 }}>{icon}</div>
      <div style={{ fontSize: '0.85rem' }}>{msg}</div>
    </div>
  );
}