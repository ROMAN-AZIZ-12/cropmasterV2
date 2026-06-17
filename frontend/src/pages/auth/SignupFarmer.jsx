import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { registerFarmer } from '../../services/api';

const BG_IMAGE = 'https://images.unsplash.com/photo-1464226184884-fa280b87c399?w=1920&q=80';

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
  danger:       '#E55C3A',
};

export default function SignupFarmer() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ nic:'', name:'', age:'', mobile:'', password:'', experience:'' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError]     = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = e => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    if (!formData.nic || !formData.name || !formData.password) { setError('NIC, name, and password are required'); return; }
    setLoading(true);
    try {
      const response = await registerFarmer({ ...formData, age: formData.age ? parseInt(formData.age) : null });
      if (response.data.success) {
        setSuccess('Farmer registration successful! Redirecting to login...');
        setTimeout(() => navigate('/'), 2000);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  const inputStyle = {
    width: '100%', boxSizing: 'border-box',
    background: C.surfaceInput,
    border: `1.5px solid ${C.accentBorder}`,
    borderRadius: '10px', padding: '0.72rem 1rem',
    color: C.text, fontSize: '0.9rem', outline: 'none',
    colorScheme: 'dark', transition: 'border-color 0.2s',
    fontFamily: 'DM Sans, sans-serif',
  };
  const labelStyle = {
    display: 'block', fontSize: '0.7rem', fontWeight: 700,
    color: C.textMuted, textTransform: 'uppercase',
    letterSpacing: '0.08em', marginBottom: '0.4rem',
  };
  const btnPrimary = {
    width: '100%',
    background: `linear-gradient(135deg,${C.accent} 0%,#1B4332 100%)`,
    color: '#fff', border: 'none', borderRadius: '10px',
    padding: '0.85rem', fontWeight: 700, cursor: 'pointer',
    fontSize: '0.95rem', letterSpacing: '0.04em',
    fontFamily: 'DM Sans, sans-serif',
    transition: 'opacity 0.2s, transform 0.2s',
  };

  return (
    <div style={{ minHeight: '100vh', position: 'relative', fontFamily: 'DM Sans, sans-serif' }}>
      <style>{`
        @keyframes fadeUp { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
        .signup-card { animation: fadeUp 0.5s ease both; }
        input:focus { border-color: ${C.accent} !important; box-shadow: 0 0 0 3px ${C.accentDim} !important; outline: none; }
      `}</style>

      <img src={BG_IMAGE} alt="" style={{ position:'fixed', inset:0, width:'100%', height:'100%', objectFit:'cover', zIndex:0 }} />
      <div style={{ position:'fixed', inset:0, background:C.overlay, zIndex:1 }} />

      <div style={{ position:'relative', zIndex:2, minHeight:'100vh', display:'flex', flexDirection:'column' }}>

        {/* Navbar */}
        <nav style={{ background:C.navBg, backdropFilter:'blur(24px)', WebkitBackdropFilter:'blur(24px)', borderBottom:`1px solid ${C.accentBorder}`, padding:'0 2rem', height:'64px', display:'flex', alignItems:'center', justifyContent:'space-between', flexShrink:0 }}>
          <div style={{ display:'flex', alignItems:'center', gap:'0.85rem' }}>
            <div style={{ width:'36px', height:'36px', background:'rgba(82,183,136,0.15)', border:`1px solid ${C.accentBorder}`, borderRadius:'8px', display:'flex', alignItems:'center', justifyContent:'center' }}>
              <span style={{ fontSize:'1rem', color:C.accent, fontWeight:700 }}>C</span>
            </div>
            <div>
              <p style={{ fontSize:'0.65rem', color:C.accent, fontWeight:700, letterSpacing:'0.12em', textTransform:'uppercase', margin:0 }}>CropMaster</p>
              <p style={{ fontFamily:'Georgia, serif', fontSize:'1rem', fontWeight:700, color:C.text, margin:0, lineHeight:1.2 }}>Agricultural Management System</p>
            </div>
          </div>
          <button
            onClick={() => navigate('/login')}
            style={{ background:'transparent', color:C.textMuted, border:`1px solid ${C.accentBorder}`, borderRadius:'10px', padding:'0.45rem 1.1rem', fontSize:'0.82rem', fontWeight:600, cursor:'pointer', fontFamily:'DM Sans, sans-serif', transition:'color 0.2s' }}
            onMouseEnter={e => e.currentTarget.style.color=C.text}
            onMouseLeave={e => e.currentTarget.style.color=C.textMuted}
          >
            Sign In
          </button>
        </nav>

        {/* Form */}
        <div style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center', padding:'2.5rem 1rem' }}>
          <div className="signup-card" style={{ width:'100%', maxWidth:'560px', background:C.surfaceCard, border:`1px solid ${C.accentBorder}`, borderRadius:'20px', padding:'3.5rem', backdropFilter:'blur(20px)', WebkitBackdropFilter:'blur(20px)' }}>

            <div style={{ marginBottom:'1.75rem' }}>
              <h1 style={{ fontFamily:'Georgia, serif', fontSize:'1.85rem', fontWeight:700, color:C.text, margin:'0 0 0.3rem' }}>Create Farmer Account</h1>
              <p style={{ fontSize:'0.88rem', color:C.textMuted, margin:0 }}>Join CropMaster and start managing your farmlands</p>
              <div style={{ height:'2px', background:`linear-gradient(to right,${C.accent},transparent)`, marginTop:'1.1rem' }} />
            </div>

            <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>

              {/* NIC */}
              <div>
                <label style={labelStyle}>National ID (NIC) *</label>
                <input type="text" name="nic" value={formData.nic} onChange={handleChange} placeholder="Enter your NIC" style={inputStyle} required />
              </div>

              {/* Full Name */}
              <div>
                <label style={labelStyle}>Full Name *</label>
                <input type="text" name="name" value={formData.name} onChange={handleChange} placeholder="Your full name" style={inputStyle} required />
              </div>

              {/* Age + Mobile */}
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0.85rem' }}>
                <div>
                  <label style={labelStyle}>Age</label>
                  <input type="number" name="age" value={formData.age} onChange={handleChange} placeholder="Years" style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Mobile</label>
                  <input type="tel" name="mobile" value={formData.mobile} onChange={handleChange} placeholder="Phone number" style={inputStyle} />
                </div>
              </div>

              {/* Experience */}
              <div>
                <label style={labelStyle}>Experience</label>
                <input type="text" name="experience" value={formData.experience} onChange={handleChange} placeholder="e.g., 5 years or Beginner" style={inputStyle} />
              </div>

              {/* Password */}
              <div>
                <label style={labelStyle}>Password *</label>
                <div style={{ position:'relative' }}>
                  <input type={showPassword ? 'text' : 'password'} name="password" value={formData.password} onChange={handleChange} placeholder="Minimum 6 characters" style={{ ...inputStyle, paddingRight:'3rem' }} required />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ position:'absolute', right:'1rem', top:'50%', transform:'translateY(-50%)', background:'none', border:'none', color:C.textMuted, cursor:'pointer', fontSize:'0.72rem', fontWeight:700, fontFamily:'DM Sans, sans-serif', letterSpacing:'0.06em', textTransform:'uppercase' }}>
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>

              {/* Feedback */}
              {error && <div style={{ background:'rgba(229,92,58,0.12)', border:'1px solid rgba(229,92,58,0.35)', color:'#f8a090', borderRadius:'10px', padding:'0.8rem 1rem', fontSize:'0.85rem' }}>{error}</div>}
              {success && <div style={{ background:'rgba(82,183,136,0.12)', border:`1px solid ${C.accentBorder}`, color:C.accentLight, borderRadius:'10px', padding:'0.8rem 1rem', fontSize:'0.85rem' }}>{success}</div>}

              {/* Submit */}
              <button type="submit" disabled={loading} style={{ ...btnPrimary, opacity:loading?0.65:1, cursor:loading?'not-allowed':'pointer', marginTop:'0.25rem' }}
                onMouseEnter={e => { if(!loading) e.currentTarget.style.transform='translateY(-2px)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform='translateY(0)'; }}>
                {loading ? 'Creating Account...' : 'Create Account'}
              </button>

              <div style={{ textAlign:'center', paddingTop:'1rem', borderTop:`1px solid ${C.accentBorder}` }}>
                <p style={{ color:C.textMuted, fontSize:'0.85rem', margin:0 }}>
                  Already have an account?{' '}
                  <span onClick={() => navigate('/login')} style={{ color:C.accent, cursor:'pointer', fontWeight:700, textDecoration:'underline', textUnderlineOffset:'3px' }}>Sign In</span>
                </p>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}