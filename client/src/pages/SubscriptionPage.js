import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/layout/Navbar';
import toast from 'react-hot-toast';

const PLANS = [
  { key:'trial_weekly', name:'7-Day Wellness Trial', price:699, per:'week', emoji:'🌱', color:'#22c55e', tag:'Start Here', deliveries:7, features:['7 daily deliveries (Mon–Sun)','2 free ingredient swaps','AI nutrition score','WhatsApp order updates','No auto-renewal — pay once'] },
  { key:'monthly', name:'Monthly Wellness Plan', price:2499, per:'month', emoji:'🌟', color:'#f97316', tag:'Most Popular', deliveries:26, features:['26 deliveries per month','Unlimited ingredient swaps','AI daily insights dashboard','Monthly dietician PDF report','Pause or cancel anytime','Priority WhatsApp support'] },
  { key:'corporate', name:'Corporate Wellness', price:8000, per:'month', emoji:'🏢', color:'#6366f1', tag:'For Teams', deliveries:220, features:['Team of 10+ employees','Office floor delivery','HR wellness dashboard','Bulk discounted pricing','Dedicated corporate dietician','Monthly health analytics report'] },
];

const SLOTS = [
  { id:'7-9am', label:'7:00 – 9:00 AM', desc:'Early bird — best for fasted morning nutrition', emoji:'🌅' },
  { id:'9-11am', label:'9:00 – 11:00 AM', desc:'Office arrival — perfect for desk breakfast', emoji:'☀️' },
];

const DAYS = [
  { id:'mon', label:'Mon' }, { id:'tue', label:'Tue' }, { id:'wed', label:'Wed' },
  { id:'thu', label:'Thu' }, { id:'fri', label:'Fri' }, { id:'sat', label:'Sat' }, { id:'sun', label:'Sun' },
];

const AREAS = ['HITEC City', 'Gachibowli', 'Madhapur', 'Financial District', 'Kondapur', 'Manikonda', 'Banjara Hills', 'Jubilee Hills', 'Kukatpally', 'Miyapur'];

const MockPaymentModal = ({ plan, amount, onSuccess, onClose }) => {
  const [processing, setProcessing] = useState(false);
  const [card, setCard] = useState({ number:'', expiry:'', cvv:'', name:'' });

  const handlePay = async () => {
    if (!card.number || !card.expiry || !card.cvv) { toast.error('Please fill all card details'); return; }
    setProcessing(true);
    await new Promise(r => setTimeout(r, 2000));
    setProcessing(false);
    onSuccess({ transactionId: 'MOCK_' + Date.now(), method: 'card' });
  };

  return (
    <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.6)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:9999, padding:16 }}>
      <div style={{ background:'white', borderRadius:'var(--radius-xl)', padding:32, width:'100%', maxWidth:440, animation:'fadeInUp 0.3s ease' }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:24 }}>
          <div>
            <h4>Complete Payment</h4>
            <p style={{ fontSize:'0.82rem', color:'var(--text-muted)' }}>Secure mock payment gateway</p>
          </div>
          <button onClick={onClose} style={{ width:32, height:32, borderRadius:'50%', border:'none', background:'var(--bg-muted)', cursor:'pointer', fontWeight:700, fontSize:'1rem' }}>×</button>
        </div>

        <div style={{ background:'var(--cream-50)', borderRadius:'var(--radius-md)', padding:'14px 16px', marginBottom:24, display:'flex', justifyContent:'space-between', alignItems:'center' }}>
          <div>
            <div style={{ fontWeight:700, fontSize:'1rem' }}>{plan.name}</div>
            <div style={{ fontSize:'0.82rem', color:'var(--text-muted)' }}>{plan.deliveries} deliveries</div>
          </div>
          <div style={{ fontSize:'1.6rem', fontWeight:700, fontFamily:'Playfair Display, serif', color:'var(--green-700)' }}>₹{amount.toLocaleString()}</div>
        </div>

        {/* Mock UPI */}
        <div style={{ border:'2px dashed var(--border)', borderRadius:'var(--radius-md)', padding:'14px', marginBottom:16, textAlign:'center', cursor:'pointer', background:'#f5f3ff' }} onClick={handlePay}>
          <div style={{ fontWeight:600, color:'#6d28d9', marginBottom:4 }}>📱 Pay via UPI (Demo)</div>
          <div style={{ fontSize:'0.8rem', color:'var(--text-muted)' }}>fruityhealth@okicici · Click to simulate payment</div>
        </div>

        <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:16 }}>
          <div style={{ flex:1, height:1, background:'var(--border)' }} />
          <span style={{ fontSize:'0.78rem', color:'var(--text-muted)' }}>or pay with card</span>
          <div style={{ flex:1, height:1, background:'var(--border)' }} />
        </div>

        <div style={{ display:'flex', flexDirection:'column', gap:12, marginBottom:20 }}>
          <input className="form-input" placeholder="Name on card" value={card.name} onChange={e => setCard(p => ({...p, name:e.target.value}))} />
          <input className="form-input" placeholder="1234 5678 9012 3456" value={card.number} onChange={e => setCard(p => ({...p, number:e.target.value.replace(/\D/g,'').slice(0,16)}))} maxLength={16} />
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
            <input className="form-input" placeholder="MM/YY" value={card.expiry} onChange={e => setCard(p => ({...p, expiry:e.target.value}))} />
            <input className="form-input" placeholder="CVV" value={card.cvv} onChange={e => setCard(p => ({...p, cvv:e.target.value.slice(0,3)}))} />
          </div>
        </div>

        <button className="btn btn-primary" style={{ width:'100%', padding:'14px', fontSize:'1rem' }} onClick={handlePay} disabled={processing}>
          {processing ? (
            <span style={{ display:'flex', alignItems:'center', gap:8, justifyContent:'center' }}>
              <span className="spinner" style={{ width:18, height:18, borderWidth:2 }} />
              Processing Payment...
            </span>
          ) : `💳 Pay ₹${amount.toLocaleString()}`}
        </button>
        <p style={{ textAlign:'center', fontSize:'0.75rem', color:'var(--text-muted)', marginTop:12 }}>
          🔒 Mock payment — no real money charged
        </p>
      </div>
    </div>
  );
};

const SubscriptionPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [activeSub, setActiveSub] = useState(null);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [step, setStep] = useState('plans'); // 'plans' | 'config' | 'payment' | 'success'
  const [slot, setSlot] = useState('7-9am');
  const [selectedDays, setSelectedDays] = useState(['mon','tue','wed','thu','fri']);
  const [address, setAddress] = useState({ street:'', area: AREAS[0], city:'Hyderabad', pincode:'' });
  const [showPayment, setShowPayment] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('/api/subscriptions/my').then(res => {
      setActiveSub(res.data.active);
    }).catch(()=>{}).finally(()=>setLoading(false));
  }, []);

  const handleSelectPlan = (plan) => { setSelectedPlan(plan); setStep('config'); };

  const toggleDay = (d) => setSelectedDays(prev => prev.includes(d) ? prev.filter(x=>x!==d) : [...prev, d]);

  const handlePaymentSuccess = async (paymentResult) => {
    setShowPayment(false);
    try {
      const res = await axios.post('/api/subscriptions/create', {
        plan: selectedPlan.key,
        bowlSize: user?.bowlSize || 'medium',
        deliveryAddress: address,
        deliverySlot: slot,
        deliveryDays: selectedDays,
        payment: { ...paymentResult, amount: selectedPlan.price }
      });
      setActiveSub(res.data.subscription);
      setStep('success');
      toast.success('🎉 Subscription activated!');
    } catch { toast.error('Could not activate subscription. Try again.'); }
  };

  const handlePause = async () => {
    if (!activeSub) return;
    await axios.put(`/api/subscriptions/${activeSub.id}/pause`);
    setActiveSub(prev => ({ ...prev, status: 'paused' }));
    toast.success('Subscription paused');
  };

  const handleResume = async () => {
    if (!activeSub) return;
    await axios.put(`/api/subscriptions/${activeSub.id}/resume`);
    setActiveSub(prev => ({ ...prev, status: 'active' }));
    toast.success('Subscription resumed');
  };

  if (loading) return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', flexDirection:'column', gap:16 }}>
      <div className="spinner" /><p style={{ color:'var(--text-secondary)' }}>Loading...</p>
    </div>
  );

  return (
    <div style={{ minHeight:'100vh', background:'var(--bg-muted)' }}>
      <Navbar />
      <div style={{ paddingTop:88 }}>
        {/* Header */}
        <div style={{ background:'linear-gradient(135deg, var(--green-700), var(--green-600))', padding:'32px 0' }}>
          <div className="container">
            <h2 style={{ color:'white', marginBottom:4 }}>Subscription Plans</h2>
            <p style={{ color:'rgba(255,255,255,0.7)', fontSize:'0.9rem' }}>Choose the plan that fits your wellness journey.</p>
          </div>
        </div>

        <div className="container" style={{ paddingTop:32, paddingBottom:60 }}>
          {/* Active Subscription */}
          {activeSub && step === 'plans' && (
            <div style={{ background:'white', borderRadius:'var(--radius-xl)', border:'2px solid var(--primary)', padding:24, marginBottom:32 }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', flexWrap:'wrap', gap:16 }}>
                <div>
                  <span className="chip chip-green" style={{ marginBottom:8 }}>Active Subscription</span>
                  <h4 style={{ marginBottom:4 }}>{activeSub.planDetails?.name || activeSub.plan}</h4>
                  <p style={{ fontSize:'0.85rem', color:'var(--text-muted)' }}>
                    {activeSub.planDetails?.remainingDeliveries || '—'} deliveries remaining · {activeSub.deliverySlot} · {activeSub.status}
                  </p>
                </div>
                <div style={{ display:'flex', gap:8 }}>
                  {activeSub.status === 'active' ? (
                    <button className="btn btn-secondary btn-sm" onClick={handlePause}>⏸ Pause</button>
                  ) : (
                    <button className="btn btn-primary btn-sm" onClick={handleResume}>▶ Resume</button>
                  )}
                  <button className="btn btn-secondary btn-sm" onClick={() => navigate('/build-bowl')}>✏️ Change Bowl</button>
                </div>
              </div>
            </div>
          )}

          {/* SUCCESS */}
          {step === 'success' && (
            <div style={{ textAlign:'center', padding:'60px 20px' }}>
              <div style={{ fontSize:'5rem', marginBottom:20 }}>🎉</div>
              <h2 style={{ marginBottom:12 }}>Subscription Activated!</h2>
              <p style={{ color:'var(--text-secondary)', fontSize:'1rem', marginBottom:8 }}>
                Your {selectedPlan?.name} is now active. First delivery starts tomorrow!
              </p>
              <p style={{ color:'var(--text-muted)', fontSize:'0.85rem', marginBottom:32 }}>
                Delivery slot: {slot} · {selectedDays.join(', ')}
              </p>
              <div style={{ display:'flex', gap:12, justifyContent:'center' }}>
                <button className="btn btn-primary btn-lg" onClick={() => navigate('/dashboard')}>Go to Dashboard →</button>
                <button className="btn btn-secondary" onClick={() => { setStep('plans'); setSelectedPlan(null); }}>View Plans</button>
              </div>
            </div>
          )}

          {/* PLAN SELECTION */}
          {step === 'plans' && (
            <div>
              <div style={{ textAlign:'center', marginBottom:36 }}>
                <h3 style={{ marginBottom:8 }}>Choose Your Plan</h3>
                <p style={{ color:'var(--text-secondary)' }}>All plans include fresh daily delivery across Hyderabad IT corridors.</p>
              </div>
              <div className="grid-3" style={{ marginBottom:32 }}>
                {PLANS.map(plan => (
                  <div key={plan.key} style={{ background:'white', borderRadius:'var(--radius-xl)', border:`2px solid ${plan.key==='monthly' ? plan.color : 'var(--border)'}`, padding:28, position:'relative', overflow:'hidden', transform: plan.key==='monthly' ? 'scale(1.02)' : 'scale(1)', boxShadow: plan.key==='monthly' ? `0 8px 32px ${plan.color}25` : 'var(--shadow-sm)' }}>
                    {plan.tag && <div style={{ position:'absolute', top:16, right:16, background:plan.color, color:'white', padding:'4px 12px', borderRadius:'var(--radius-full)', fontSize:'0.75rem', fontWeight:700 }}>{plan.tag}</div>}
                    <div style={{ fontSize:'2rem', marginBottom:12 }}>{plan.emoji}</div>
                    <h4 style={{ marginBottom:6, fontSize:'1rem' }}>{plan.name}</h4>
                    <div style={{ display:'flex', alignItems:'baseline', gap:4, marginBottom:20 }}>
                      <span style={{ fontSize:'2.2rem', fontWeight:700, fontFamily:'Playfair Display, serif', color:plan.color }}>₹{plan.price.toLocaleString()}</span>
                      <span style={{ color:'var(--text-muted)', fontSize:'0.85rem' }}>/{plan.per}</span>
                    </div>
                    <div style={{ fontSize:'0.82rem', color:'var(--text-muted)', marginBottom:16, fontWeight:600 }}>{plan.deliveries} total deliveries</div>
                    <ul style={{ listStyle:'none', display:'flex', flexDirection:'column', gap:10, marginBottom:24 }}>
                      {plan.features.map(f => (
                        <li key={f} style={{ display:'flex', alignItems:'flex-start', gap:8, fontSize:'0.85rem', color:'var(--text-secondary)' }}>
                          <span style={{ color:plan.color, fontWeight:700, flexShrink:0 }}>✓</span>{f}
                        </li>
                      ))}
                    </ul>
                    <button className="btn btn-primary" style={{ width:'100%', background:plan.color }} onClick={() => handleSelectPlan(plan)}>
                      Get Started →
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* CONFIG */}
          {step === 'config' && selectedPlan && (
            <div style={{ maxWidth:600, margin:'0 auto' }}>
              <button onClick={() => setStep('plans')} style={{ display:'flex', alignItems:'center', gap:6, background:'none', border:'none', cursor:'pointer', color:'var(--text-secondary)', marginBottom:24, fontFamily:'DM Sans, sans-serif', fontSize:'0.9rem' }}>
                ← Back to plans
              </button>
              <div className="card" style={{ marginBottom:20 }}>
                <h4 style={{ marginBottom:4 }}>Configure {selectedPlan.name}</h4>
                <p style={{ color:'var(--text-muted)', fontSize:'0.85rem', marginBottom:24 }}>₹{selectedPlan.price.toLocaleString()}/{selectedPlan.per}</p>

                <div className="form-group">
                  <label className="form-label">Delivery Time Slot</label>
                  <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
                    {SLOTS.map(s => (
                      <button key={s.id} onClick={() => setSlot(s.id)} style={{ display:'flex', alignItems:'center', gap:14, padding:'14px 16px', borderRadius:'var(--radius-md)', border:`2px solid ${slot===s.id ? 'var(--primary)' : 'var(--border)'}`, background: slot===s.id ? 'var(--green-50)' : 'white', cursor:'pointer', textAlign:'left', fontFamily:'DM Sans, sans-serif', transition:'all 0.2s' }}>
                        <span style={{ fontSize:'1.5rem' }}>{s.emoji}</span>
                        <div>
                          <div style={{ fontWeight:600, color: slot===s.id ? 'var(--green-700)' : 'var(--text-primary)' }}>{s.label}</div>
                          <div style={{ fontSize:'0.78rem', color:'var(--text-muted)' }}>{s.desc}</div>
                        </div>
                        {slot===s.id && <span style={{ marginLeft:'auto', color:'var(--primary)', fontWeight:700 }}>✓</span>}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Delivery Days</label>
                  <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                    {DAYS.map(d => (
                      <button key={d.id} onClick={() => toggleDay(d.id)} style={{ width:52, height:52, borderRadius:'50%', border:`2px solid ${selectedDays.includes(d.id) ? 'var(--primary)' : 'var(--border)'}`, background: selectedDays.includes(d.id) ? 'var(--primary)' : 'white', color: selectedDays.includes(d.id) ? 'white' : 'var(--text-secondary)', fontWeight:600, cursor:'pointer', fontSize:'0.78rem', fontFamily:'DM Sans, sans-serif', transition:'all 0.2s' }}>
                        {d.label}
                      </button>
                    ))}
                  </div>
                  <p style={{ fontSize:'0.78rem', color:'var(--text-muted)', marginTop:6 }}>{selectedDays.length} days/week selected</p>
                </div>

                <div className="form-group">
                  <label className="form-label">Delivery Address</label>
                  <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
                    <input className="form-input" placeholder="Street address, building, floor" value={address.street} onChange={e => setAddress(p => ({...p, street:e.target.value}))} />
                    <div style={{ display:'grid', gridTemplateColumns:'2fr 1fr', gap:12 }}>
                      <select className="form-input" value={address.area} onChange={e => setAddress(p => ({...p, area:e.target.value}))}>
                        {AREAS.map(a => <option key={a} value={a}>{a}</option>)}
                      </select>
                      <input className="form-input" placeholder="Pincode" value={address.pincode} onChange={e => setAddress(p => ({...p, pincode:e.target.value}))} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Order Summary */}
              <div className="card" style={{ marginBottom:20, background:'var(--cream-50)' }}>
                <h5 style={{ marginBottom:16 }}>Order Summary</h5>
                {[
                  ['Plan', selectedPlan.name],
                  ['Deliveries', `${selectedPlan.deliveries} total`],
                  ['Slot', slot],
                  ['Days', selectedDays.join(', ')],
                  ['Area', address.area || '—'],
                ].map(([k, v]) => (
                  <div key={k} style={{ display:'flex', justifyContent:'space-between', fontSize:'0.88rem', color:'var(--text-secondary)', marginBottom:8 }}>
                    <span>{k}</span><span style={{ fontWeight:500, color:'var(--text-primary)' }}>{v}</span>
                  </div>
                ))}
                <div style={{ borderTop:'1px solid var(--border)', marginTop:12, paddingTop:12, display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                  <span style={{ fontWeight:700 }}>Total</span>
                  <span style={{ fontSize:'1.3rem', fontWeight:700, color:'var(--green-700)' }}>₹{selectedPlan.price.toLocaleString()}</span>
                </div>
              </div>

              <button className="btn btn-primary btn-lg" style={{ width:'100%' }} onClick={() => setShowPayment(true)}>
                💳 Proceed to Payment →
              </button>
            </div>
          )}
        </div>
      </div>

      {showPayment && selectedPlan && (
        <MockPaymentModal plan={selectedPlan} amount={selectedPlan.price} onSuccess={handlePaymentSuccess} onClose={() => setShowPayment(false)} />
      )}
    </div>
  );
};

export default SubscriptionPage;
