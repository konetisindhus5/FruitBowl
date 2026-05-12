import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const AuthPage = () => {
  const [params] = useSearchParams();
  const [mode, setMode] = useState(params.get('mode') === 'register' ? 'register' : 'login');
  const [form, setForm] = useState({ name:'', email:'', password:'', phone:'' });
  const [loading, setLoading] = useState(false);
  const [showPwd, setShowPwd] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      let result;
      if (mode === 'login') {
        result = await login(form.email, form.password);
      } else {
        result = await register(form.name, form.email, form.password, form.phone);
      }
      if (result?.success) {
        navigate(result.user?.onboardingCompleted ? '/dashboard' : '/onboarding');
      }
    } finally {
      setLoading(false);
    }
  };

  const demoLogin = async (type) => {
    setLoading(true);
    const creds = type === 'admin' 
      ? { email: 'admin@fruityhealth.in', password: 'admin123' }
      : { email: 'demo@fruityhealth.in', password: 'demo123' };
    const result = await login(creds.email, creds.password);
    if (result?.success) navigate(result.user?.onboardingCompleted ? '/dashboard' : '/onboarding');
    setLoading(false);
  };

  return (
    <div style={{ minHeight:'100vh', display:'grid', gridTemplateColumns:'1fr 1fr', overflow:'hidden' }}>
      {/* Left Panel */}
      <div style={{ background:'linear-gradient(160deg, var(--green-700), var(--green-600))', padding:'60px 48px', display:'flex', flexDirection:'column', justifyContent:'space-between', position:'relative', overflow:'hidden' }}>
        <div style={{ position:'absolute', top:-80, right:-80, width:300, height:300, borderRadius:'50%', background:'rgba(255,255,255,0.06)' }} />
        <div style={{ position:'absolute', bottom:-60, left:-40, width:250, height:250, borderRadius:'50%', background:'rgba(255,255,255,0.04)' }} />
        
        <Link to="/" style={{ display:'flex', alignItems:'center', gap:8, textDecoration:'none', position:'relative', zIndex:1 }}>
          <span style={{ fontSize:'1.8rem' }}>🥝</span>
          <span style={{ fontFamily:'Playfair Display, serif', fontSize:'1.4rem', color:'white', fontWeight:700 }}>FruityHealth</span>
        </Link>

        <div style={{ position:'relative', zIndex:1 }}>
          <h2 style={{ color:'white', fontSize:'2rem', marginBottom:16 }}>
            Eat smart.<br />Live better.
          </h2>
          <p style={{ color:'rgba(255,255,255,0.75)', lineHeight:1.7, marginBottom:40, fontSize:'0.95rem' }}>
            Join Hyderabad's most intelligent breakfast platform. AI-personalized bowls for your unique health needs, delivered fresh every morning.
          </p>

          <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
            {[
              { icon:'🤖', title:'AI Personalization', desc:'Bowls adapted to your health conditions and goals' },
              { icon:'🚚', title:'Fresh Daily Delivery', desc:'7-11 AM at your home or office' },
              { icon:'🩺', title:'Medically Aware', desc:'Evidence-based nutrition for 8 conditions' },
            ].map(item => (
              <div key={item.icon} style={{ display:'flex', gap:12, alignItems:'flex-start' }}>
                <div style={{ width:36, height:36, borderRadius:'var(--radius-sm)', background:'rgba(255,255,255,0.15)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.1rem', flexShrink:0 }}>{item.icon}</div>
                <div>
                  <div style={{ color:'white', fontWeight:600, fontSize:'0.9rem' }}>{item.title}</div>
                  <div style={{ color:'rgba(255,255,255,0.6)', fontSize:'0.82rem' }}>{item.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ position:'relative', zIndex:1, fontSize:'0.8rem', color:'rgba(255,255,255,0.5)' }}>
          HITEC City · Gachibowli · Madhapur · Financial District · Kondapur
        </div>
      </div>

      {/* Right Panel */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'center', padding:'40px 48px', background:'var(--bg)', overflowY:'auto' }}>
        <div style={{ width:'100%', maxWidth:420 }}>
          {/* Mode Toggle */}
          <div style={{ display:'flex', background:'var(--cream-100)', borderRadius:'var(--radius-full)', padding:4, marginBottom:36 }}>
            {['login','register'].map(m => (
              <button key={m} onClick={() => setMode(m)} style={{ flex:1, padding:'10px', borderRadius:'var(--radius-full)', border:'none', background: mode===m ? 'white' : 'transparent', fontWeight: mode===m ? 600 : 400, color: mode===m ? 'var(--text-primary)' : 'var(--text-secondary)', cursor:'pointer', transition:'all 0.2s', boxShadow: mode===m ? 'var(--shadow-sm)' : 'none', fontFamily:'DM Sans, sans-serif', fontSize:'0.9rem' }}>
                {m === 'login' ? 'Sign In' : 'Create Account'}
              </button>
            ))}
          </div>

          <h1 style={{ fontSize:'1.8rem', marginBottom:6 }}>
            {mode === 'login' ? 'Welcome back 👋' : 'Start your journey 🌱'}
          </h1>
          <p style={{ color:'var(--text-secondary)', marginBottom:28, fontSize:'0.9rem' }}>
            {mode === 'login' ? 'Sign in to your FruityHealth account' : 'Create your free account — takes 2 minutes'}
          </p>

          {/* Demo Buttons */}
          <div style={{ display:'flex', gap:8, marginBottom:24 }}>
            <button onClick={() => demoLogin('user')} style={{ flex:1, padding:'10px', border:'2px dashed var(--border)', borderRadius:'var(--radius-md)', background:'var(--green-50)', color:'var(--green-700)', fontSize:'0.82rem', fontWeight:600, cursor:'pointer', fontFamily:'DM Sans, sans-serif', transition:'all 0.2s' }}>
              🎯 Demo User Login
            </button>
            <button onClick={() => demoLogin('admin')} style={{ flex:1, padding:'10px', border:'2px dashed var(--border)', borderRadius:'var(--radius-md)', background:'#f5f3ff', color:'#6d28d9', fontSize:'0.82rem', fontWeight:600, cursor:'pointer', fontFamily:'DM Sans, sans-serif', transition:'all 0.2s' }}>
              ⚙️ Demo Admin Login
            </button>
          </div>

          <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:24 }}>
            <div style={{ flex:1, height:1, background:'var(--border)' }} />
            <span style={{ fontSize:'0.8rem', color:'var(--text-muted)' }}>or continue with email</span>
            <div style={{ flex:1, height:1, background:'var(--border)' }} />
          </div>

          <form onSubmit={handleSubmit}>
            {mode === 'register' && (
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input className="form-input" name="name" type="text" placeholder="Priya Sharma" value={form.name} onChange={handleChange} required />
              </div>
            )}
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input className="form-input" name="email" type="email" placeholder="priya@example.com" value={form.email} onChange={handleChange} required />
            </div>
            {mode === 'register' && (
              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input className="form-input" name="phone" type="tel" placeholder="+91 98765 43210" value={form.phone} onChange={handleChange} />
              </div>
            )}
            <div className="form-group" style={{ marginBottom:24 }}>
              <label className="form-label">Password</label>
              <div style={{ position:'relative' }}>
                <input className="form-input" name="password" type={showPwd?'text':'password'} placeholder="••••••••" value={form.password} onChange={handleChange} required style={{ width:'100%', paddingRight:48 }} />
                <button type="button" onClick={() => setShowPwd(!showPwd)} style={{ position:'absolute', right:12, top:'50%', transform:'translateY(-50%)', background:'none', border:'none', cursor:'pointer', color:'var(--text-muted)', fontSize:'1.1rem' }}>
                  {showPwd ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            <button type="submit" className="btn btn-primary" style={{ width:'100%', padding:'14px', fontSize:'1rem' }} disabled={loading}>
              {loading ? (
                <span style={{ display:'flex', alignItems:'center', gap:8, justifyContent:'center' }}>
                  <span className="spinner" style={{ width:18, height:18, borderWidth:2 }} />
                  {mode === 'login' ? 'Signing in...' : 'Creating account...'}
                </span>
              ) : (
                mode === 'login' ? '🚀 Sign In' : '🌱 Create Account'
              )}
            </button>
          </form>

          {mode === 'login' && (
            <p style={{ textAlign:'center', marginTop:20, fontSize:'0.85rem', color:'var(--text-secondary)' }}>
              Don't have an account?{' '}
              <button onClick={() => setMode('register')} style={{ color:'var(--primary)', fontWeight:600, background:'none', border:'none', cursor:'pointer', fontFamily:'DM Sans, sans-serif' }}>
                Sign up free
              </button>
            </p>
          )}
          {mode === 'register' && (
            <p style={{ textAlign:'center', marginTop:20, fontSize:'0.82rem', color:'var(--text-muted)', lineHeight:1.5 }}>
              By creating an account, you agree to our Terms of Service. Nutritional data is for informational purposes only.
            </p>
          )}
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          div[style*="grid-template-columns: 1fr 1fr"] {
            grid-template-columns: 1fr !important;
          }
          div[style*="padding: 60px 48px"] {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
};

export default AuthPage;
