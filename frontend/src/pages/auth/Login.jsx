import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { loginFarmer, loginOwner, loginBuyer } from '../../services/api';

// Same background images as landing page slideshow — visual continuity
const BACKGROUNDS = {
  farmer: 'https://images.unsplash.com/photo-1464226184884-fa280b87c399?w=1920&q=80',
  owner:  'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1920&q=80',
  buyer:  'https://images.unsplash.com/photo-1542838132-92c53300491e?w=1920&q=80',
};

const C = {
  accent:       '#52B788',
  accentLight:  '#95D5B2',
  accentDim:    'rgba(82,183,136,0.15)',
  accentBorder: 'rgba(82,183,136,0.28)',
  text:         '#F0F4EE',
  textMuted:    'rgba(240,244,238,0.52)',
  surfaceCard:  'rgba(12,24,16,0.82)',
  surfaceInput: 'rgba(4,12,7,0.90)',
  navBg:        'rgba(4,10,6,0.92)',
  overlay:      'linear-gradient(160deg,rgba(0,0,0,0.78) 0%,rgba(0,0,0,0.45) 50%,rgba(0,0,0,0.78) 100%)',
  warn:         '#D4A853',
  danger:       '#E55C3A',
};

const SELECT_BG = '#0d1f14';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [userType, setUserType]       = useState('buyer');
  const [nic, setNic]                 = useState('');
  const [password, setPassword]       = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading]         = useState(false);
  const [error, setError]             = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!nic || !password) { setError('NIC and password are required'); return; }
    setError('');
    setLoading(true);
    try {
      let response;
      const userKey = userType === 'buyer' ? 'buyer' : userType === 'farmer' ? 'farmer' : 'owner';
      if (userType === 'farmer')      response = await loginFarmer(nic, password);
      else if (userType === 'owner')  response = await loginOwner(nic, password);
      else                            response = await loginBuyer(nic, password);

      if (response.data.success) {
        const userData = response.data[userKey];
        login(userData.nic, userType, userData.name);
        navigate({ farmer:'/farmerhome', owner:'/ownerhome', buyer:'/buyer/home' }[userType]);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const bg = BACKGROUNDS[userType];

  const inputStyle = {
    width: '100%', boxSizing: 'border-box',
    background: C.surfaceInput,
    border: `1.5px solid ${C.accentBorder}`,
    borderRadius: '10px', padding: '0.75rem 1rem',
    color: C.text, fontSize: '0.9rem', outline: 'none',
    colorScheme: 'dark', transition: 'border-color 0.2s',
    fontFamily: 'DM Sans, sans-serif',
  };
  const labelStyle = {
    display: 'block', fontSize: '0.7rem', fontWeight: 700,
    color: C.textMuted, textTransform: 'uppercase',
    letterSpacing: '0.08em', marginBottom: '0.45rem',
  };
  const btnPrimary = {
    width: '100%',
    background: `linear-gradient(135deg,${C.accent} 0%,#1B4332 100%)`,
    color: '#fff', border: 'none', borderRadius: '10px',
    padding: '0.85rem', fontWeight: 700, cursor: 'pointer',
    fontSize: '0.95rem', letterSpacing: '0.04em',
    transition: 'opacity 0.2s, transform 0.2s',
    fontFamily: 'DM Sans, sans-serif',
  };

  const USER_TYPES = [
    { value: 'farmer', label: 'Farmer' },
    { value: 'owner',  label: 'Landowner' },
    { value: 'buyer',  label: 'Buyer' },
  ];

  return (
    <div style={{ minHeight: '100vh', position: 'relative', fontFamily: 'DM Sans, sans-serif' }}>
      <style>{`
        @keyframes fadeUp { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
        @keyframes bgFade { from{opacity:0} to{opacity:1} }
        .login-card { animation: fadeUp 0.5s ease both; }
        input:focus { border-color: ${C.accent} !important; box-shadow: 0 0 0 3px ${C.accentDim} !important; outline: none; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-thumb { background: ${C.accentBorder}; border-radius: 3px; }
      `}</style>

      {/* Background — changes with role selection */}
      <img
        key={bg}
        src={bg}
        alt=""
        style={{ position: 'fixed', inset: 0, width: '100%', height: '100%', objectFit: 'cover', zIndex: 0, animation: 'bgFade 0.6s ease' }}
      />
      <div style={{ position: 'fixed', inset: 0, background: C.overlay, zIndex: 1 }} />

      <div style={{ position: 'relative', zIndex: 2, minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>

        {/* Navbar */}
        <nav style={{ background: C.navBg, backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)', borderBottom: `1px solid ${C.accentBorder}`, padding: '0 2rem', height: '64px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
            <div style={{ width: '36px', height: '36px', background: 'rgba(82,183,136,0.15)', border: `1px solid ${C.accentBorder}`, borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ fontSize: '1rem' }}>C</span>
            </div>
            <div>
              <p style={{ fontSize: '0.65rem', color: C.accent, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', margin: 0 }}>CropMaster</p>
              <p style={{ fontFamily: 'Georgia, serif', fontSize: '1rem', fontWeight: 700, color: C.text, margin: 0, lineHeight: 1.2 }}>Agricultural Management System</p>
            </div>
          </div>
          <button
            onClick={() => navigate('/')}
            style={{ background: 'transparent', color: C.textMuted, border: `1px solid ${C.accentBorder}`, borderRadius: '10px', padding: '0.45rem 1.1rem', fontSize: '0.82rem', fontWeight: 600, cursor: 'pointer', fontFamily: 'DM Sans, sans-serif', transition: 'color 0.2s' }}
            onMouseEnter={e => e.currentTarget.style.color = C.text}
            onMouseLeave={e => e.currentTarget.style.color = C.textMuted}
          >
            Back to Home
          </button>
        </nav>

        {/* Center content */}
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2.5rem 1rem' }}>
          <div className="login-card" style={{ width: '100%', maxWidth: '560px', background: C.surfaceCard, border: `1px solid ${C.accentBorder}`, borderRadius: '20px', padding: '3.5rem', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)' }}>

            {/* Header */}
            <div style={{ marginBottom: '2rem' }}>
              <h1 style={{ fontFamily: 'Georgia, serif', fontSize: '2rem', fontWeight: 700, color: C.text, margin: '0 0 0.35rem' }}>Welcome</h1>
              <p style={{ fontSize: '0.88rem', color: C.textMuted, margin: 0 }}>Sign in to access your agricultural dashboard</p>
              <div style={{ height: '2px', background: `linear-gradient(to right,${C.accent},transparent)`, marginTop: '1.25rem' }} />
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

              {/* Role selector */}
              <div>
                <label style={labelStyle}>Account Type</label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '0.65rem' }}>
                  {USER_TYPES.map(t => (
                    <button
                      key={t.value}
                      type="button"
                      onClick={() => setUserType(t.value)}
                      style={{
                        padding: '0.7rem 0.5rem',
                        borderRadius: '10px',
                        border: `1.5px solid ${userType === t.value ? C.accent : C.accentBorder}`,
                        background: userType === t.value ? C.accentDim : 'rgba(240,244,238,0.04)',
                        color: userType === t.value ? C.accent : C.textMuted,
                        fontSize: '0.82rem', fontWeight: 700, cursor: 'pointer',
                        fontFamily: 'DM Sans, sans-serif',
                        transition: 'all 0.2s',
                        letterSpacing: '0.03em',
                      }}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* NIC */}
              <div>
                <label style={labelStyle}>National ID (NIC)</label>
                <input
                  type="text"
                  value={nic}
                  onChange={e => setNic(e.target.value)}
                  placeholder="Enter your NIC number"
                  style={inputStyle}
                  required
                />
              </div>

              {/* Password */}
              <div>
                <label style={labelStyle}>Password</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    style={{ ...inputStyle, paddingRight: '3rem' }}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{ position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: C.textMuted, cursor: 'pointer', fontSize: '0.78rem', fontWeight: 700, fontFamily: 'DM Sans, sans-serif', letterSpacing: '0.06em', textTransform: 'uppercase' }}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>

              {/* Error */}
              {error && (
                <div style={{ background: 'rgba(229,92,58,0.12)', border: '1px solid rgba(229,92,58,0.35)', color: '#f8a090', borderRadius: '10px', padding: '0.85rem 1rem', fontSize: '0.85rem' }}>
                  {error}
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                style={{ ...btnPrimary, opacity: loading ? 0.65 : 1, cursor: loading ? 'not-allowed' : 'pointer', marginTop: '0.25rem' }}
                onMouseEnter={e => { if (!loading) e.currentTarget.style.transform = 'translateY(-2px)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; }}
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </button>

              {/* Signup link */}
              <div style={{ textAlign: 'center', paddingTop: '1rem', borderTop: `1px solid ${C.accentBorder}` }}>
                <p style={{ color: C.textMuted, fontSize: '0.85rem', margin: 0 }}>
                  New to CropMaster?{' '}
                  <span
                    onClick={() => navigate(`/signup${userType}`)}
                    style={{ color: C.accent, cursor: 'pointer', fontWeight: 700, textDecoration: 'underline', textUnderlineOffset: '3px' }}
                  >
                    Create {USER_TYPES.find(t => t.value === userType)?.label} account
                  </span>
                </p>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}