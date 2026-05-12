import React, { useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/layout/Navbar';
import toast from 'react-hot-toast';

const CONDITIONS_MAP = { pcos_pcod:'PCOS/PCOD', diabetes:'Diabetes', thyroid_hypo:'Hypothyroid', thyroid_hyper:'Hyperthyroid', heart_disease:'Heart Disease', hypertension:'Hypertension', anaemia:'Anaemia', gut_issues:'Gut Issues', obesity:'Obesity', skin_concerns:'Skin Concerns', fatigue:'Fatigue', none:'Generally Healthy' };
const GOALS_MAP = { weight_loss:'Weight Loss', weight_gain:'Weight Gain', energy:'Energy', hormonal_balance:'Hormonal Balance', immunity:'Immunity', gut_health:'Gut Health', muscle_gain:'Muscle Gain', better_digestion:'Better Digestion', skin_health:'Skin Health', general_wellness:'General Wellness' };

const Section = ({ title, icon, children }) => (
  <div className="card" style={{ marginBottom:20 }}>
    <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:20, paddingBottom:16, borderBottom:'1px solid var(--border-light)' }}>
      <span style={{ fontSize:'1.4rem' }}>{icon}</span>
      <h4 style={{ fontSize:'1rem' }}>{title}</h4>
    </div>
    {children}
  </div>
);

const ProfilePage = () => {
  const { user, updateUser, refreshUser } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  const [saving, setSaving] = useState(false);
  const [wellness, setWellness] = useState({ weight:'', energyLevel:7, mood:7, notes:'' });
  const [streakSubmitted, setStreakSubmitted] = useState(false);

  const [profile, setProfile] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    healthProfile: { age:'', gender:'', height:'', weight:'', activityLevel:'moderate', ...(user?.healthProfile || {}) },
    bowlSize: user?.bowlSize || 'medium',
  });

  const saveProfile = async () => {
    setSaving(true);
    try {
      const res = await axios.put('/api/users/profile', profile);
      if (res.data.success) {
        updateUser(res.data.user);
        toast.success('Profile updated! ✅');
      }
    } catch { toast.error('Could not save profile'); }
    finally { setSaving(false); }
  };

  const logWellness = async () => {
    try {
      await axios.post('/api/users/wellness', wellness);
      setStreakSubmitted(true);
      toast.success('🔥 Wellness logged! Streak updated!');
      await refreshUser();
    } catch { toast.error('Could not log wellness'); }
  };

  const bmi = profile.healthProfile.height && profile.healthProfile.weight
    ? (profile.healthProfile.weight / Math.pow(profile.healthProfile.height / 100, 2)).toFixed(1)
    : null;

  const bmiColor = !bmi ? '#6b7280' : parseFloat(bmi) < 18.5 ? '#3b82f6' : parseFloat(bmi) < 25 ? '#22c55e' : parseFloat(bmi) < 30 ? '#f97316' : '#ef4444';
  const bmiLabel = !bmi ? '—' : parseFloat(bmi) < 18.5 ? 'Underweight' : parseFloat(bmi) < 25 ? 'Healthy' : parseFloat(bmi) < 30 ? 'Overweight' : 'Obese';

  return (
    <div style={{ minHeight:'100vh', background:'var(--bg-muted)' }}>
      <Navbar />
      <div style={{ paddingTop:88 }}>
        {/* Profile Header */}
        <div style={{ background:'linear-gradient(135deg, var(--green-700), var(--green-600))', padding:'40px 0' }}>
          <div className="container">
            <div style={{ display:'flex', alignItems:'center', gap:20, flexWrap:'wrap' }}>
              <div style={{ width:72, height:72, borderRadius:'50%', background:'rgba(255,255,255,0.2)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'2rem', fontWeight:700, color:'white', border:'3px solid rgba(255,255,255,0.4)', fontFamily:'DM Sans, sans-serif' }}>
                {user?.name?.charAt(0)?.toUpperCase()}
              </div>
              <div>
                <h2 style={{ color:'white', marginBottom:4 }}>{user?.name}</h2>
                <p style={{ color:'rgba(255,255,255,0.7)', marginBottom:8, fontSize:'0.9rem' }}>{user?.email}</p>
                <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                  {(user?.healthConditions||[]).filter(c=>c!=='none').slice(0,3).map(c => (
                    <span key={c} style={{ background:'rgba(255,255,255,0.2)', color:'white', padding:'3px 10px', borderRadius:'var(--radius-full)', fontSize:'0.75rem', fontWeight:600 }}>{CONDITIONS_MAP[c]||c}</span>
                  ))}
                  {user?.streak > 0 && <span style={{ background:'#f97316', color:'white', padding:'3px 10px', borderRadius:'var(--radius-full)', fontSize:'0.75rem', fontWeight:600 }}>🔥 {user.streak} day streak</span>}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="container" style={{ paddingTop:28, paddingBottom:60 }}>
          {/* Tabs */}
          <div style={{ display:'flex', gap:4, background:'white', padding:6, borderRadius:'var(--radius-full)', marginBottom:28, width:'fit-content', border:'1px solid var(--border)' }}>
            {['profile','health','wellness','subscription'].map(t => (
              <button key={t} onClick={() => setActiveTab(t)} style={{ padding:'10px 20px', borderRadius:'var(--radius-full)', border:'none', background: activeTab===t ? 'var(--primary)' : 'transparent', color: activeTab===t ? 'white' : 'var(--text-secondary)', fontWeight:600, cursor:'pointer', fontSize:'0.88rem', fontFamily:'DM Sans, sans-serif', textTransform:'capitalize', transition:'all 0.2s' }}>
                {t === 'profile' ? '👤 Profile' : t === 'health' ? '🩺 Health' : t === 'wellness' ? '📊 Wellness' : '🌟 Subscription'}
              </button>
            ))}
          </div>

          <div style={{ maxWidth:680 }}>
            {/* PROFILE TAB */}
            {activeTab === 'profile' && (
              <>
                <Section title="Personal Information" icon="👤">
                  <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
                    <div className="form-group">
                      <label className="form-label">Full Name</label>
                      <input className="form-input" value={profile.name} onChange={e => setProfile(p=>({...p, name:e.target.value}))} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Phone Number</label>
                      <input className="form-input" value={profile.phone} onChange={e => setProfile(p=>({...p, phone:e.target.value}))} placeholder="+91 98765 43210" />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Email</label>
                      <input className="form-input" value={user?.email||''} disabled style={{ background:'var(--bg-muted)', color:'var(--text-muted)' }} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Role</label>
                      <input className="form-input" value={user?.role||'user'} disabled style={{ background:'var(--bg-muted)', color:'var(--text-muted)', textTransform:'capitalize' }} />
                    </div>
                  </div>
                </Section>

                <Section title="Bowl Preference" icon="🥗">
                  <div style={{ display:'flex', gap:12 }}>
                    {[{ id:'small',e:'🥣',l:'Small',d:'~250g' },{ id:'medium',e:'🍲',l:'Medium',d:'~400g' },{ id:'large',e:'🫕',l:'Large',d:'~600g' }].map(s => (
                      <button key={s.id} onClick={() => setProfile(p=>({...p, bowlSize:s.id}))} style={{ flex:1, padding:'16px', borderRadius:'var(--radius-md)', border:`2px solid ${profile.bowlSize===s.id ? 'var(--primary)' : 'var(--border)'}`, background: profile.bowlSize===s.id ? 'var(--green-50)' : 'white', cursor:'pointer', fontFamily:'DM Sans, sans-serif', transition:'all 0.2s' }}>
                        <div style={{ fontSize:'1.8rem', marginBottom:4 }}>{s.e}</div>
                        <div style={{ fontWeight:600, color: profile.bowlSize===s.id ? 'var(--green-700)' : 'var(--text-primary)', fontSize:'0.88rem' }}>{s.l}</div>
                        <div style={{ fontSize:'0.75rem', color:'var(--text-muted)' }}>{s.d}</div>
                      </button>
                    ))}
                  </div>
                </Section>

                <button className="btn btn-primary btn-lg" onClick={saveProfile} disabled={saving} style={{ width:'100%' }}>
                  {saving ? '⏳ Saving...' : '💾 Save Profile'}
                </button>
              </>
            )}

            {/* HEALTH TAB */}
            {activeTab === 'health' && (
              <>
                <Section title="Physical Stats" icon="📊">
                  <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
                    {[['age','Age','yrs'],['height','Height','cm'],['weight','Weight','kg'],['waterIntake','Daily Water','glasses']].map(([k,l,u])=>(
                      <div key={k} className="form-group">
                        <label className="form-label">{l}</label>
                        <div style={{ position:'relative' }}>
                          <input className="form-input" type="number" value={profile.healthProfile[k]||''} onChange={e => setProfile(p=>({...p, healthProfile:{...p.healthProfile,[k]:e.target.value}}))} style={{ width:'100%', paddingRight:40 }} />
                          <span style={{ position:'absolute', right:12, top:'50%', transform:'translateY(-50%)', fontSize:'0.78rem', color:'var(--text-muted)' }}>{u}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {bmi && (
                    <div style={{ padding:'14px 18px', borderRadius:'var(--radius-md)', background:`${bmiColor}10`, border:`1px solid ${bmiColor}30`, display:'flex', alignItems:'center', gap:12 }}>
                      <span style={{ fontSize:'1.5rem' }}>📊</span>
                      <div>
                        <span style={{ fontWeight:700, fontSize:'1.2rem', color:bmiColor }}>{bmi}</span>
                        <span style={{ marginLeft:8, fontSize:'0.85rem', color:bmiColor, fontWeight:600 }}>({bmiLabel})</span>
                        <div style={{ fontSize:'0.78rem', color:'var(--text-muted)', marginTop:2 }}>BMI calculated from height & weight</div>
                      </div>
                    </div>
                  )}
                </Section>

                <Section title="Your Health Conditions" icon="🩺">
                  <div style={{ display:'flex', flexWrap:'wrap', gap:8 }}>
                    {(user?.healthConditions||[]).map(c => (
                      <span key={c} className="condition-tag active">{CONDITIONS_MAP[c]||c}</span>
                    ))}
                    {(!user?.healthConditions||user.healthConditions.length===0) && (
                      <span style={{ color:'var(--text-muted)', fontSize:'0.85rem' }}>No conditions set. Update via onboarding.</span>
                    )}
                  </div>
                </Section>

                <Section title="Wellness Goals" icon="🎯">
                  <div style={{ display:'flex', flexWrap:'wrap', gap:8 }}>
                    {(user?.primaryGoals||[]).map(g => (
                      <span key={g} className="condition-tag active">{GOALS_MAP[g]||g}</span>
                    ))}
                    {(!user?.primaryGoals||user.primaryGoals.length===0) && (
                      <span style={{ color:'var(--text-muted)', fontSize:'0.85rem' }}>No goals set yet.</span>
                    )}
                  </div>
                </Section>

                <button className="btn btn-primary btn-lg" onClick={saveProfile} disabled={saving} style={{ width:'100%' }}>
                  {saving ? '⏳ Saving...' : '💾 Save Health Profile'}
                </button>
              </>
            )}

            {/* WELLNESS TAB */}
            {activeTab === 'wellness' && (
              <>
                <Section title="Log Today's Wellness" icon="📊">
                  {streakSubmitted ? (
                    <div style={{ textAlign:'center', padding:'32px 20px' }}>
                      <div style={{ fontSize:'3rem', marginBottom:12 }}>🔥</div>
                      <h4 style={{ marginBottom:8 }}>Wellness logged!</h4>
                      <p style={{ color:'var(--text-secondary)' }}>Streak: {(user?.streak||0)} days. Keep it up!</p>
                    </div>
                  ) : (
                    <>
                      <div className="form-group">
                        <label className="form-label">Today's Weight (optional)</label>
                        <input className="form-input" type="number" placeholder="60.5" value={wellness.weight} onChange={e => setWellness(p=>({...p, weight:e.target.value}))} />
                      </div>
                      {[['energyLevel','⚡ Energy Level'],['mood','😊 Mood']].map(([k,l])=>(
                        <div key={k} className="form-group">
                          <label className="form-label">{l}: <strong>{wellness[k]}/10</strong></label>
                          <input type="range" min={1} max={10} value={wellness[k]} onChange={e => setWellness(p=>({...p,[k]:parseInt(e.target.value)}))} style={{ width:'100%', accentColor:'var(--primary)' }} />
                          <div style={{ display:'flex', justifyContent:'space-between', fontSize:'0.75rem', color:'var(--text-muted)' }}>
                            <span>Low</span><span>Medium</span><span>High</span>
                          </div>
                        </div>
                      ))}
                      <div className="form-group">
                        <label className="form-label">Notes (optional)</label>
                        <textarea className="form-input" rows={3} placeholder="How are you feeling today? Any changes after your bowl?" value={wellness.notes} onChange={e => setWellness(p=>({...p,notes:e.target.value}))} style={{ width:'100%', resize:'vertical' }} />
                      </div>
                      <button className="btn btn-primary" style={{ width:'100%' }} onClick={logWellness}>
                        🔥 Log Wellness & Update Streak
                      </button>
                    </>
                  )}
                </Section>

                <Section title="Streak & Progress" icon="🔥">
                  <div style={{ textAlign:'center', padding:'20px 0' }}>
                    <div style={{ fontSize:'3.5rem', fontWeight:700, fontFamily:'Playfair Display, serif', color:'var(--accent)', marginBottom:8 }}>{user?.streak||0}</div>
                    <div style={{ fontSize:'1rem', color:'var(--text-secondary)', marginBottom:4 }}>Day Streak 🔥</div>
                    <p style={{ fontSize:'0.82rem', color:'var(--text-muted)' }}>Log wellness daily to keep your streak alive!</p>
                  </div>
                </Section>
              </>
            )}

            {/* SUBSCRIPTION TAB */}
            {activeTab === 'subscription' && (
              <Section title="Subscription Status" icon="🌟">
                <div style={{ textAlign:'center', padding:'40px 20px' }}>
                  <div style={{ fontSize:'3rem', marginBottom:16 }}>🌟</div>
                  <h4 style={{ marginBottom:8 }}>Manage Your Subscription</h4>
                  <p style={{ color:'var(--text-secondary)', marginBottom:24 }}>View plans, pause, or upgrade your current subscription.</p>
                  <a href="/subscribe" className="btn btn-primary">Go to Subscription Page →</a>
                </div>
              </Section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
