import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { getAvailableListings, getBuyerTransactions, createTransaction } from '../../services/api';

// Fresh produce market — buyer context
const BG_IMAGE = 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=1920&q=80';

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

const glass = (extra = {}) => ({
  background: C.surfaceCard,
  border: `1px solid ${C.accentBorder}`,
  borderRadius: '16px',
  backdropFilter: 'blur(18px)',
  WebkitBackdropFilter: 'blur(18px)',
  ...extra,
});

export default function BuyerHome() {
  const { logout, auth } = useAuth();
  const navigate = useNavigate();

  const [listings, setListings]     = useState([]);
  const [purchases, setPurchases]   = useState([]);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState('');
  const [buyingId, setBuyingId]     = useState(null);
  const [hoveredCard, setHoveredCard] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy]           = useState('default'); // 'price_asc' | 'price_desc' | 'qty_desc'

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const [lr, pr] = await Promise.all([getAvailableListings(), getBuyerTransactions(auth.nic)]);
      setListings(lr.data.data || []);
      setPurchases(pr.data.data || []);
      setError('');
    } catch (err) {
      console.error(err);
      setError('Failed to load marketplace data');
    } finally { setLoading(false); }
  };

  const handleBuy = async (listing) => {
    setBuyingId(listing.listingid);
    try {
      await createTransaction({
        listingid: listing.listingid, buyernic: auth.nic,
        crop_name: listing.crop_name, quantity: listing.quantity,
        total_amount: listing.quantity * listing.price_per_unit,
        txn_date: new Date().toISOString().split('T')[0]
      });
      alert('Purchase Successful!');
      fetchData();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Purchase failed');
    } finally { setBuyingId(null); }
  };

  const handleLogout = () => { logout(); navigate('/'); };

  const btnPrimary = {
    background: `linear-gradient(135deg,${C.accent} 0%,#1B4332 100%)`,
    color: '#fff', border: 'none', borderRadius: '10px',
    padding: '0.75rem 1.75rem', fontWeight: 700, cursor: 'pointer',
    fontSize: '0.9rem', letterSpacing: '0.03em', width: '100%',
    transition: 'opacity 0.2s',
  };
  const btnOutline = {
    background: 'transparent', color: C.text,
    border: `1px solid ${C.accentBorder}`, borderRadius: '10px',
    padding: '0.75rem 1.5rem', fontWeight: 600, cursor: 'pointer', fontSize: '0.9rem',
  };

  // Derived stats
  const totalSpent = purchases.reduce((acc, p) => acc + (p.total_amount || 0), 0);
  const statsRow = [
    { label:'Available Crops',    value: listings.length,                icon:'🛒', color: C.accent },
    { label:'Your Purchases',     value: purchases.length,               icon:'📦', color: C.accent },
    { label:'Total Spent',        value: `Rs. ${totalSpent.toFixed(0)}`, icon:'💰', color: C.warn   },
    { label:'Unique Crop Types',  value: [...new Set(purchases.map(p => p.crop_name))].length, icon:'🌾', color: C.accent },
  ];

  // Filter + sort listings
  const filtered = listings
    .filter(l => l.crop_name?.toLowerCase().includes(searchQuery.toLowerCase()))
    .sort((a, b) => {
      if (sortBy === 'price_asc')  return a.price_per_unit - b.price_per_unit;
      if (sortBy === 'price_desc') return b.price_per_unit - a.price_per_unit;
      if (sortBy === 'qty_desc')   return b.quantity - a.quantity;
      return 0;
    });

  if (loading) return (
    <div style={{ minHeight:'100vh', background:`url(${BG_IMAGE}) center/cover`, display:'flex', alignItems:'center', justifyContent:'center', flexDirection:'column', gap:'1rem' }}>
      <div style={{ width:'44px', height:'44px', border:`3px solid ${C.accentBorder}`, borderTop:`3px solid ${C.accent}`, borderRadius:'50%', animation:'spin 0.8s linear infinite' }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      <p style={{ color:C.textMuted, fontSize:'0.9rem' }}>Loading marketplace...</p>
    </div>
  );

  return (
    <div style={{ minHeight:'100vh', position:'relative', fontFamily:'DM Sans, sans-serif' }}>
      <style>{`
        @keyframes fadeUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
        @keyframes spin{to{transform:rotate(360deg)}}
        .fc{animation:fadeUp 0.4s ease both}
        input:focus,select:focus{border-color:${C.accent}!important;box-shadow:0 0 0 3px ${C.accentDim}!important;outline:none}
        ::-webkit-scrollbar{width:6px}::-webkit-scrollbar-track{background:transparent}
        ::-webkit-scrollbar-thumb{background:${C.accentBorder};border-radius:3px}
      `}</style>

      <img src={BG_IMAGE} alt="" style={{ position:'fixed', inset:0, width:'100%', height:'100%', objectFit:'cover', zIndex:0 }} />
      <div style={{ position:'fixed', inset:0, background:C.overlay, zIndex:1 }} />

      <div style={{ position:'relative', zIndex:2 }}>

        {/* ── NAVBAR ── */}
        <nav style={{ position:'sticky', top:0, zIndex:50, background:C.navBg, backdropFilter:'blur(24px)', WebkitBackdropFilter:'blur(24px)', borderBottom:`1px solid ${C.accentBorder}`, padding:'0 2rem', height:'64px', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
          <div style={{ display:'flex', alignItems:'center', gap:'0.85rem' }}>
            <div style={{ width:'36px', height:'36px', background:'rgba(82,183,136,0.15)', border:`1px solid ${C.accentBorder}`, borderRadius:'8px', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.1rem' }}>🌾</div>
            <div>
              <p style={{ fontSize:'0.65rem', color:C.accent, fontWeight:700, letterSpacing:'0.12em', textTransform:'uppercase', margin:0 }}>CropMaster</p>
              <h1 style={{ fontFamily:'Georgia, serif', fontSize:'1.1rem', fontWeight:700, color:C.text, margin:0, lineHeight:1.2 }}>Crop Marketplace</h1>
            </div>
          </div>
          <div style={{ display:'flex', alignItems:'center', gap:'1.25rem' }}>
            <div style={{ textAlign:'right' }}>
              <div style={{ fontSize:'0.65rem', color:C.textMuted, textTransform:'uppercase', letterSpacing:'0.08em' }}>Signed in as</div>
              <div style={{ fontSize:'0.875rem', fontWeight:700, color:C.text }}>{auth?.userName || auth?.nic}</div>
            </div>
            <button onClick={handleLogout} style={{ ...btnOutline, padding:'0.45rem 1.1rem', fontSize:'0.82rem' }}>Logout</button>
          </div>
        </nav>

        <div style={{ maxWidth:'1320px', margin:'0 auto', padding:'2.5rem 1.5rem 4rem' }}>

          {error && <div style={{ background:'rgba(229,92,58,0.12)', border:'1px solid rgba(229,92,58,0.35)', color:'#f8a090', borderRadius:'10px', padding:'0.9rem 1.25rem', marginBottom:'2rem', fontSize:'0.9rem' }}>{error}</div>}

          <PageHeader title="Crop Marketplace" sub="Browse fresh crops listed directly by farmers and track your purchase history" C={C} />

          {/* ── STATS ROW ── */}
          <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:'1rem', marginBottom:'2.5rem' }}>
            {statsRow.map((s,i) => (
              <div key={i} className="fc" style={{ ...glass(), borderLeft:`3px solid ${s.color}`, padding:'1.25rem 1.5rem', animationDelay:`${i*0.06}s` }}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'0.5rem' }}>
                  <span style={{ fontSize:'0.68rem', color:C.textMuted, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.07em' }}>{s.label}</span>
                  <span style={{ fontSize:'1.2rem' }}>{s.icon}</span>
                </div>
                <div style={{ fontSize: typeof s.value === 'string' ? '1.4rem' : '2.2rem', fontWeight:800, color:C.text, fontFamily:'Georgia, serif', lineHeight:1 }}>{s.value}</div>
              </div>
            ))}
          </div>

          {/* ── AVAILABLE CROPS ── */}
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'0.6rem', marginTop:'0.25rem' }}>
            <div>
              <h3 style={{ fontFamily:'Georgia, serif', fontSize:'1.2rem', fontWeight:700, color:C.text, margin:0 }}>Available Crops</h3>
              <div style={{ fontSize:'0.8rem', color:C.textMuted, marginTop:'0.15rem' }}>Fresh listings from verified farmers</div>
            </div>
            {/* Search + Sort controls */}
            <div style={{ display:'flex', gap:'0.75rem', alignItems:'center' }}>
              <input
                type="text"
                placeholder="Search crop..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                style={{ background:C.surfaceInput, border:`1.5px solid ${C.accentBorder}`, borderRadius:'8px', padding:'0.5rem 0.9rem', color:C.text, fontSize:'0.82rem', outline:'none', width:'160px', colorScheme:'dark' }}
              />
              <select value={sortBy} onChange={e => setSortBy(e.target.value)}
                style={{ background:'#0d1f14', border:`1.5px solid ${C.accentBorder}`, borderRadius:'8px', padding:'0.5rem 0.75rem', color:C.text, fontSize:'0.82rem', outline:'none', colorScheme:'dark' }}>
                <option value="default">Sort: Default</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="qty_desc">Quantity: Most First</option>
              </select>
            </div>
          </div>
          <div style={{ height:'1px', background:C.accentBorder, marginBottom:'1.25rem' }} />

          {filtered.length === 0 ? (
            <div style={{ ...glass(), padding:'3rem', textAlign:'center', marginBottom:'2.5rem' }}>
              <div style={{ fontSize:'2rem', marginBottom:'0.75rem', opacity:0.45 }}>🛒</div>
              <p style={{ color:C.textMuted, fontSize:'0.9rem' }}>
                {searchQuery ? `No results for "${searchQuery}"` : 'No crops available in the marketplace yet.'}
              </p>
            </div>
          ) : (
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(290px,1fr))', gap:'1.25rem', marginBottom:'2.5rem' }}>
              {filtered.map((listing, idx) => (
                <div key={listing.listingid} className="fc"
                  onMouseEnter={() => setHoveredCard(listing.listingid)}
                  onMouseLeave={() => setHoveredCard(null)}
                  style={{ ...glass(), padding:'1.5rem', animationDelay:`${idx*0.05}s`, transition:'all 0.25s ease', transform: hoveredCard===listing.listingid ? 'translateY(-5px)' : 'translateY(0)', boxShadow: hoveredCard===listing.listingid ? `0 14px 36px rgba(0,0,0,0.4),0 0 0 1px ${C.accent}44` : 'none', borderColor: hoveredCard===listing.listingid ? C.accent : C.accentBorder, display:'flex', flexDirection:'column' }}>

                  {/* Header */}
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'1rem' }}>
                    <h3 style={{ fontFamily:'Georgia, serif', fontSize:'1.15rem', fontWeight:700, color:C.text, margin:0 }}>{listing.crop_name}</h3>
                    <span style={{ padding:'0.22rem 0.7rem', borderRadius:'999px', fontSize:'0.68rem', fontWeight:700, background:'rgba(82,183,136,0.18)', color:C.accent, whiteSpace:'nowrap' }}>Available</span>
                  </div>

                  {/* Details */}
                  <div style={{ borderTop:`1px solid ${C.accentBorder}`, borderBottom:`1px solid ${C.accentBorder}`, padding:'0.9rem 0', marginBottom:'0.9rem', display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0.6rem' }}>
                    {[['Quantity',`${listing.quantity} kg`],['Price / kg',`Rs. ${listing.price_per_unit}`]].map(([k,v]) => (
                      <div key={k}>
                        <div style={{ fontSize:'0.65rem', color:C.textMuted, textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:'0.15rem' }}>{k}</div>
                        <div style={{ fontSize:'0.92rem', color:C.text, fontWeight:700 }}>{v}</div>
                      </div>
                    ))}
                  </div>

                  {/* Total value highlight */}
                  <div style={{ background:'rgba(82,183,136,0.08)', borderRadius:'10px', padding:'0.8rem 1rem', marginBottom:'1rem', borderLeft:`3px solid ${C.accent}`, display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                    <span style={{ fontSize:'0.7rem', color:C.textMuted, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.06em' }}>Total Value</span>
                    <span style={{ fontFamily:'Georgia, serif', fontSize:'1.5rem', fontWeight:800, color:C.accent }}>
                      Rs. {(listing.quantity * listing.price_per_unit).toLocaleString('en-PK', { minimumFractionDigits:0 })}
                    </span>
                  </div>

                  <div style={{ fontSize:'0.72rem', color:C.textMuted, marginBottom:'1rem' }}>Listed: {listing.listing_date}</div>

                  <button onClick={() => handleBuy(listing)} disabled={buyingId===listing.listingid}
                    style={{ ...btnPrimary, marginTop:'auto', opacity: buyingId===listing.listingid ? 0.6 : 1, cursor: buyingId===listing.listingid ? 'not-allowed' : 'pointer' }}>
                    {buyingId===listing.listingid ? 'Processing...' : 'Purchase Now'}
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* ── PURCHASE HISTORY ── */}
          <SectionLabel title="Purchase History" sub="A complete record of all your marketplace transactions" C={C} />
          {purchases.length === 0 ? (
            <div style={{ ...glass(), padding:'3rem', textAlign:'center' }}>
              <div style={{ fontSize:'2rem', marginBottom:'0.75rem', opacity:0.45 }}>📜</div>
              <p style={{ color:C.textMuted, fontSize:'0.9rem' }}>You haven't purchased any crops yet.</p>
            </div>
          ) : (
            <div style={{ ...glass(), overflow:'hidden' }}>
              <div style={{ overflowX:'auto' }}>
                <table style={{ width:'100%', borderCollapse:'collapse', fontSize:'0.875rem' }}>
                  <thead>
                    <tr style={{ borderBottom:`2px solid ${C.accentBorder}`, background:'rgba(82,183,136,0.05)' }}>
                      {['#','Crop Name','Quantity','Total Amount','Date'].map(h => (
                        <th key={h} style={{ padding:'0.9rem 1.25rem', textAlign:'left', fontWeight:700, color:C.accent, fontSize:'0.72rem', textTransform:'uppercase', letterSpacing:'0.06em', whiteSpace:'nowrap' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {purchases.map((p, index) => (
                      <tr key={p.txn_id || index} style={{ borderBottom:`1px solid ${C.accentBorder}`, transition:'background 0.18s', cursor:'default' }}
                        onMouseEnter={e => e.currentTarget.style.background='rgba(82,183,136,0.06)'}
                        onMouseLeave={e => e.currentTarget.style.background='transparent'}>
                        <td style={{ padding:'0.9rem 1.25rem', color:C.textMuted, fontSize:'0.78rem', fontFamily:'monospace' }}>{index+1}</td>
                        <td style={{ padding:'0.9rem 1.25rem', fontWeight:600, color:C.text }}>{p.crop_name}</td>
                        <td style={{ padding:'0.9rem 1.25rem', color:C.textMuted }}>{p.quantity} kg</td>
                        <td style={{ padding:'0.9rem 1.25rem', fontFamily:'monospace', fontWeight:700, color:C.accent, fontSize:'0.95rem' }}>Rs. {p.total_amount.toFixed(2)}</td>
                        <td style={{ padding:'0.9rem 1.25rem', color:C.textMuted, fontSize:'0.82rem' }}>{p.txn_date}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Footer summary */}
              <div style={{ padding:'0.9rem 1.25rem', background:'rgba(82,183,136,0.06)', borderTop:`2px solid ${C.accentBorder}`, display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:'1rem' }}>
                <div>
                  <div style={{ fontSize:'0.65rem', color:C.textMuted, textTransform:'uppercase', letterSpacing:'0.07em', marginBottom:'0.2rem' }}>Total Orders</div>
                  <div style={{ fontSize:'1.2rem', fontWeight:800, color:C.text, fontFamily:'Georgia, serif' }}>{purchases.length}</div>
                </div>
                <div>
                  <div style={{ fontSize:'0.65rem', color:C.textMuted, textTransform:'uppercase', letterSpacing:'0.07em', marginBottom:'0.2rem' }}>Total Quantity</div>
                  <div style={{ fontSize:'1.2rem', fontWeight:800, color:C.text, fontFamily:'Georgia, serif' }}>{purchases.reduce((a,p) => a+(p.quantity||0),0)} kg</div>
                </div>
                <div>
                  <div style={{ fontSize:'0.65rem', color:C.textMuted, textTransform:'uppercase', letterSpacing:'0.07em', marginBottom:'0.2rem' }}>Total Spent</div>
                  <div style={{ fontSize:'1.2rem', fontWeight:800, color:C.accent, fontFamily:'Georgia, serif' }}>Rs. {totalSpent.toLocaleString('en-PK', { minimumFractionDigits:0 })}</div>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

function PageHeader({ title, sub, C }) {
  return (
    <div style={{ marginBottom:'2rem' }}>
      <h2 style={{ fontFamily:'Georgia, serif', fontSize:'2rem', fontWeight:700, color:C.text, margin:'0 0 0.3rem' }}>{title}</h2>
      <p style={{ color:C.textMuted, fontSize:'0.9rem', margin:'0 0 1.1rem' }}>{sub}</p>
      <div style={{ height:'2px', background:`linear-gradient(to right,${C.accent},transparent)` }} />
    </div>
  );
}

function SectionLabel({ title, sub, C }) {
  return (
    <div style={{ marginBottom:'1rem', marginTop:'0.25rem' }}>
      <div style={{ display:'flex', alignItems:'baseline', gap:'0.75rem' }}>
        <h3 style={{ fontFamily:'Georgia, serif', fontSize:'1.2rem', fontWeight:700, color:C.text, margin:0 }}>{title}</h3>
        <span style={{ fontSize:'0.8rem', color:C.textMuted }}>{sub}</span>
      </div>
      <div style={{ height:'1px', background:C.accentBorder, marginTop:'0.6rem', marginBottom:'1.1rem' }} />
    </div>
  );
}