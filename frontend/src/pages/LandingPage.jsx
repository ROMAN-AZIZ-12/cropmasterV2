import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const SLIDE_IMAGES = [
  'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1920&q=80',
  'https://images.unsplash.com/photo-1464226184884-fa280b87c399?w=1920&q=80',
  'https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=1920&q=80',
  'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=1920&q=80',
  'https://images.unsplash.com/photo-1560493676-04071c5f467b?w=1920&q=80',
];

export default function LandingPage() {
  const navigate = useNavigate();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [prevSlide, setPrevSlide] = useState(null);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setPrevSlide(currentSlide);
      setFading(true);
      setTimeout(() => {
        setCurrentSlide(prev => (prev + 1) % SLIDE_IMAGES.length);
        setFading(false);
        setPrevSlide(null);
      }, 600);
    }, 2000);
    return () => clearInterval(interval);
  }, [currentSlide]);

  return (
    <div style={{ width: '100%', margin: 0, padding: 0, fontFamily: 'DM Sans, sans-serif' }}>

      {/* ── HERO SECTION ── */}
      <div style={{ position: 'relative', width: '100%', height: '100vh', overflow: 'hidden' }}>

        {/* Previous image (fading out) */}
        {prevSlide !== null && (
          <img
            key={`prev-${prevSlide}`}
            src={SLIDE_IMAGES[prevSlide]}
            alt=""
            style={{
              position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
              objectFit: 'cover', zIndex: 0,
              opacity: fading ? 0 : 1,
              transition: 'opacity 0.6s ease-in-out'
            }}
          />
        )}

        {/* Current image */}
        <img
          key={`curr-${currentSlide}`}
          src={SLIDE_IMAGES[currentSlide]}
          alt="Farm"
          style={{
            position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
            objectFit: 'cover', zIndex: 1,
            opacity: fading ? 0 : 1,
            transition: 'opacity 0.6s ease-in-out'
          }}
        />

        {/* Dark Overlay */}
        <div style={{
          position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
          background: 'linear-gradient(to bottom, rgba(0,0,0,0.65) 0%, rgba(0,0,0,0.4) 50%, rgba(0,0,0,0.7) 100%)',
          zIndex: 2
        }} />

        {/* Slide indicator dots */}
        <div style={{
          position: 'absolute', bottom: '60px', left: '50%', transform: 'translateX(-50%)',
          zIndex: 10, display: 'flex', gap: '8px'
        }}>
          {SLIDE_IMAGES.map((_, i) => (
            <div key={i} style={{
              width: i === currentSlide ? '24px' : '8px',
              height: '8px',
              borderRadius: '4px',
              background: i === currentSlide ? '#52B788' : 'rgba(255,255,255,0.4)',
              transition: 'all 0.4s ease',
              cursor: 'pointer'
            }} onClick={() => setCurrentSlide(i)} />
          ))}
        </div>

        {/* Navbar */}
        <nav style={{
          position: 'absolute', top: 0, left: 0, width: '100%',
          padding: '24px 56px', zIndex: 10,
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          boxSizing: 'border-box'
        }}>
          <div style={{
            fontFamily: "'Georgia', 'Times New Roman', serif",
            fontSize: '2.4rem', fontWeight: 900, color: '#52B788',
            letterSpacing: '-0.03em', userSelect: 'none', lineHeight: 1
          }}>
            CropMaster
          </div>
          <button
            onClick={() => navigate('/login')}
            style={{
              backgroundColor: '#2D6A4F', color: 'white',
              border: '2px solid #52B788', padding: '11px 32px',
              borderRadius: '6px', fontWeight: 700, cursor: 'pointer',
              fontSize: '1rem', letterSpacing: '0.04em', transition: 'all 0.2s ease'
            }}
            onMouseEnter={e => {
              e.currentTarget.style.backgroundColor = '#1B4332';
              e.currentTarget.style.borderColor = '#95D5B2';
              e.currentTarget.style.transform = 'scale(1.04)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.backgroundColor = '#2D6A4F';
              e.currentTarget.style.borderColor = '#52B788';
              e.currentTarget.style.transform = 'scale(1)';
            }}
          >
            Sign In
          </button>
        </nav>

        {/* Hero Center Content */}
        <div style={{
          position: 'absolute', top: '46%', left: '50%',
          transform: 'translate(-50%, -50%)', textAlign: 'center',
          zIndex: 5, width: '100%', maxWidth: '860px',
          padding: '0 24px', boxSizing: 'border-box'
        }}>
          <h1 style={{
            fontSize: '4.8rem', fontWeight: 900, color: 'white',
            textShadow: '2px 4px 12px rgba(0,0,0,0.7)',
            marginBottom: '1.2rem', lineHeight: 1.15, letterSpacing: '-0.02em'
          }}>
            From Farm to Market
          </h1>
          <p style={{
            fontSize: '1.15rem', color: 'rgba(255,255,255,0.88)',
            maxWidth: '580px', margin: '0 auto 2.8rem', lineHeight: 1.7
          }}>
            Manage your farmlands, track crops, monitor resources,
            and connect directly with buyers. All in one platform.
          </p>

          {/* Role Buttons */}
          <div style={{
            display: 'flex', gap: '18px', justifyContent: 'center',
            flexWrap: 'wrap', marginBottom: '2rem'
          }}>
            {[
              { label: "I'm a Farmer", path: '/signupfarmer' },
              { label: "I'm a Landowner", path: '/signupowner' },
              { label: "I'm a Buyer", path: '/signupbuyer' }
            ].map((btn) => (
              <button
                key={btn.path}
                onClick={() => navigate(btn.path)}
                style={{
                  backgroundColor: 'transparent',
                  border: '2px solid rgba(255,255,255,0.8)',
                  color: 'white', padding: '15px 38px', borderRadius: '8px',
                  fontSize: '1rem', fontWeight: 600, cursor: 'pointer',
                  transition: 'all 0.25s ease', minWidth: '175px',
                  letterSpacing: '0.04em', backdropFilter: 'blur(4px)',
                  background: 'rgba(255,255,255,0.06)'
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.backgroundColor = 'white';
                  e.currentTarget.style.color = '#1B4332';
                  e.currentTarget.style.borderColor = 'white';
                  e.currentTarget.style.transform = 'translateY(-3px)';
                  e.currentTarget.style.boxShadow = '0 10px 30px rgba(0,0,0,0.35)';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.06)';
                  e.currentTarget.style.color = 'white';
                  e.currentTarget.style.borderColor = 'rgba(255,255,255,0.8)';
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              >
                {btn.label}
              </button>
            ))}
          </div>

          <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: '0.95rem', margin: 0 }}>
            Already have an account?{' '}
            <span
              onClick={() => navigate('/login')}
              style={{ color: '#52B788', cursor: 'pointer', fontWeight: 700, textDecoration: 'underline', textUnderlineOffset: '3px' }}
            >
              Sign In
            </span>
          </p>
        </div>

        {/* Scroll hint arrow */}
        <div style={{
          position: 'absolute', bottom: '28px', left: '50%',
          transform: 'translateX(-50%)', zIndex: 5,
          color: 'rgba(255,255,255,0.5)', fontSize: '0.8rem',
          letterSpacing: '0.1em', textAlign: 'center'
        }}>
          <style>{`
            @keyframes bounce {
              0%, 100% { transform: translateX(-50%) translateY(0); }
              50% { transform: translateX(-50%) translateY(6px); }
            }
          `}</style>
          <div style={{ fontSize: '1.4rem', animation: 'bounce 2s infinite' }}>↓</div>
        </div>

      </div>

      {/* ── FEATURES SECTION ── */}
      <div style={{
        width: '100%',
        background: 'linear-gradient(135deg, #1B4332 0%, #2D6A4F 50%, #1B4332 100%)',
        display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', boxSizing: 'border-box'
      }}>
        {[
          { emoji: '🌱', title: 'Smart Farm Management', desc: 'Assign crops, track soil and weather data across all your farmlands in real time.' },
          { emoji: '📊', title: 'Real-time Monitoring', desc: 'Disease reports, chemical usage logs, and machinery tracking — all in one place.' },
          { emoji: '🛒', title: 'Direct Marketplace', desc: 'List harvested crops and connect with verified buyers instantly.' }
        ].map((feature, index) => (
          <div
            key={index}
            style={{
              padding: '56px 40px', textAlign: 'center',
              borderRight: index < 2 ? '1px solid rgba(255,255,255,0.12)' : 'none',
              transition: 'background 0.3s ease', cursor: 'default', boxSizing: 'border-box'
            }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.07)'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
          >
            <div style={{
              width: '76px', height: '76px', background: 'rgba(255,255,255,0.1)',
              borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 24px auto', fontSize: '2.2rem', border: '1px solid rgba(255,255,255,0.18)'
            }}>
              {feature.emoji}
            </div>
            <h3 style={{ color: 'white', fontSize: '1.15rem', fontWeight: 700, margin: '0 0 14px 0', letterSpacing: '0.02em' }}>
              {feature.title}
            </h3>
            <p style={{ color: 'rgba(255,255,255,0.65)', fontSize: '0.92rem', lineHeight: 1.7, maxWidth: '240px', margin: '0 auto' }}>
              {feature.desc}
            </p>
          </div>
        ))}
      </div>

      {/* ── FOOTER ── */}
      <div style={{
        width: '100%', background: '#0f1f17', padding: '20px 48px',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxSizing: 'border-box'
      }}>
        <span style={{ fontFamily: "'Georgia', serif", fontSize: '1.1rem', fontWeight: 800, color: '#52B788', letterSpacing: '-0.02em' }}>
          CropMaster
        </span>
        <span style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.82rem' }}>
          Smart Agriculture and Crop Supply Chain Management System
        </span>
      </div>

    </div>
  );
}