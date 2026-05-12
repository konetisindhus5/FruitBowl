import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import { useAuth } from '../context/AuthContext';

const BOWLS_PREVIEW = [
  { name: 'PCOS', emoji: '🫐', fruits: ['Blueberries', 'Pomegranate', 'Avocado'], color: '#f0fdf4', accent: '#22c55e' },
  { name: 'Diabetes', emoji: '🍎', fruits: ['Apple', 'Guava', 'Kiwi'], color: '#fff7ed', accent: '#f97316' },
  { name: 'Heart Health', emoji: '❤️', fruits: ['Pomegranate', 'Berries', 'Avocado'], color: '#fef2f2', accent: '#ef4444' },
  { name: 'Weight Loss', emoji: '🍉', fruits: ['Watermelon', 'Papaya', 'Kiwi'], color: '#eff6ff', accent: '#3b82f6' },
];

const CONDITIONS = [
  { id: 'pcos_pcod', emoji: '🌸', label: 'PCOS/PCOD', desc: 'Hormone balancing, insulin sensitising bowls' },
  { id: 'diabetes', emoji: '🩺', label: 'Diabetes', desc: 'Low GI < 40, blood sugar safe ingredients' },
  { id: 'thyroid', emoji: '🦋', label: 'Thyroid', desc: 'Selenium-rich, hormone-supportive nutrition' },
  { id: 'heart', emoji: '❤️', label: 'Heart Health', desc: 'Cardio-protective, cholesterol-lowering bowls' },
  { id: 'weight_loss', emoji: '⚖️', label: 'Weight Loss', desc: 'Ultra-low calorie, high satiety combinations' },
  { id: 'gut', emoji: '🌿', label: 'Gut Health', desc: 'Probiotic & enzyme-rich digestive support' },
  { id: 'energy', emoji: '⚡', label: 'Energy & Fatigue', desc: 'Iron-rich, B-vitamin powered energy bowls' },
  { id: 'immunity', emoji: '🛡️', label: 'Immunity', desc: 'Antioxidant-packed immunity boosters' },
];

const TESTIMONIALS = [
  { name: 'Priya Sharma', role: 'Software Engineer, HITEC City', condition: 'PCOS', text: "My PCOS symptoms improved dramatically in 6 weeks. The AI actually understands what foods work for my hormones. Worth every rupee!", stars: 5, avatar: 'P' },
  { name: 'Ravi Kumar', role: 'Data Analyst, Gachibowli', condition: 'Diabetes', text: "My HbA1c dropped from 7.8 to 6.9 in 3 months. The diabetic-safe bowl has a GI of 32 — my doctor was genuinely impressed.", stars: 5, avatar: 'R' },
  { name: 'Anita Reddy', role: 'Marketing Manager, Kondapur', condition: 'Weight Loss', text: "Lost 4kg in 6 weeks without starving. The bowls are actually delicious — I forward the delivery slot every morning!", stars: 5, avatar: 'A' },
];

const STEPS = [
  { n: '01', icon: '📋', title: 'Take Health Quiz', desc: 'Tell us your conditions, goals, dietary preferences, and lifestyle in 5 minutes.' },
  { n: '02', icon: '🤖', title: 'AI Understands You', desc: 'Our engine creates your personalized nutrition profile based on medical research.' },
  { n: '03', icon: '🥗', title: 'Get Your Bowl', desc: 'Receive AI-generated bowl recommendations perfectly matched to your health needs.' },
  { n: '04', icon: '✏️', title: 'Customize Freely', desc: 'Swap ingredients, adjust sizes, and see live nutrition changes in real time.' },
  { n: '05', icon: '🚚', title: 'Delivered Fresh', desc: 'Fresh bowls at your office or home every morning between 7-11 AM.' },
];

const PLANS = [
  { key: 'trial_weekly', name: '7-Day Trial', price: 699, per: 'week', color: '#22c55e', tag: 'Start Here', features: ['7 daily deliveries', '2 free ingredient swaps', 'AI nutrition score', 'WhatsApp support', 'No auto-renewal'] },
  { key: 'monthly', name: 'Monthly Wellness', price: 2499, per: 'month', color: '#f97316', tag: 'Best Value ⭐', features: ['26 deliveries/month', 'Unlimited swaps', 'AI insights dashboard', 'Monthly dietician report', 'Pause anytime', 'Priority support'] },
  { key: 'corporate', name: 'Corporate Plan', price: 8000, per: 'month', color: '#6366f1', tag: 'For Teams', features: ['Team of 10+ employees', 'Office floor delivery', 'HR wellness dashboard', 'Bulk pricing', 'Dedicated dietician', 'Monthly health analytics'] },
];

const StatNumber = ({ value, label, suffix = '' }) => (
  <div style={{ textAlign: 'center' }}>
    <div style={{ fontSize: '2.5rem', fontWeight: 700, fontFamily: 'Playfair Display, serif', color: 'var(--green-600)', lineHeight: 1 }}>{value}{suffix}</div>
    <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: 6 }}>{label}</div>
  </div>
);

const LandingPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [activeCondition, setActiveCondition] = useState(0);
  const [activeBowl, setActiveBowl] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveBowl(prev => (prev + 1) % BOWLS_PREVIEW.length);
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  const handleGetStarted = () => navigate(user ? (user.onboardingCompleted ? '/dashboard' : '/onboarding') : '/auth?mode=register');

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <Navbar transparent />

      {/* HERO */}
      <section style={{ paddingTop: 100, paddingBottom: 80, background: 'linear-gradient(160deg, #f0fdf4 0%, #fefdf8 50%, #fff7ed 100%)', position: 'relative', overflow: 'hidden' }}>
        {/* Decorative circles */}
        <div style={{ position:'absolute', top:-80, right:-80, width:400, height:400, borderRadius:'50%', background:'rgba(34,197,94,0.06)', pointerEvents:'none' }} />
        <div style={{ position:'absolute', bottom:-60, left:-60, width:300, height:300, borderRadius:'50%', background:'rgba(249,115,22,0.06)', pointerEvents:'none' }} />

        <div className="container">
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:60, alignItems:'center' }}>
            {/* Left */}
            <div style={{ animation:'fadeInUp 0.6s ease' }}>
              <div className="chip chip-green" style={{ marginBottom: 20 }}>
                🌟 Hyderabad-First Launch
              </div>
              <h1 style={{ fontSize:'clamp(2.2rem, 4vw, 3.4rem)', lineHeight:1.15, marginBottom:20 }}>
                Nutrition designed<br />
                <span className="gradient-text">for your body.</span>
              </h1>
              <p style={{ fontSize:'1.1rem', color:'var(--text-secondary)', lineHeight:1.7, marginBottom:32, maxWidth:480 }}>
                AI-powered personalized fruit + protein + fibre bowls built around your health conditions, goals, and dietary needs. Delivered fresh to your door every morning.
              </p>
              <div style={{ display:'flex', gap:12, flexWrap:'wrap', marginBottom:40 }}>
                <button className="btn btn-primary btn-lg" onClick={handleGetStarted}>
                  🥗 Start Health Quiz
                </button>
                <Link to="/build-bowl" className="btn btn-secondary btn-lg" onClick={e => { if(!user){e.preventDefault();navigate('/auth');} }}>
                  Build My Bowl
                </Link>
              </div>
              <div style={{ display:'flex', gap:24, flexWrap:'wrap' }}>
                {[['⭐ 4.9/5', '247+ happy customers'], ['🚚 Fresh Daily', 'Prepared before 6 AM'], ['🤖 AI-Powered', 'Medically aware nutrition']].map(([badge, sub]) => (
                  <div key={badge}>
                    <div style={{ fontWeight:700, fontSize:'0.95rem', color:'var(--text-primary)' }}>{badge}</div>
                    <div style={{ fontSize:'0.8rem', color:'var(--text-muted)' }}>{sub}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right — Bowl Visualization */}
            <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:20 }}>
              <div style={{ position:'relative', width:320, height:320, animation:'float 3s ease-in-out infinite' }}>
                <div style={{ width:'100%', height:'100%', borderRadius:'50%', background: BOWLS_PREVIEW[activeBowl].color, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:12, transition:'background 0.5s ease', border:`3px solid ${BOWLS_PREVIEW[activeBowl].accent}20`, boxShadow:`0 20px 60px ${BOWLS_PREVIEW[activeBowl].accent}25` }}>
                  <div style={{ fontSize:'5rem' }}>{BOWLS_PREVIEW[activeBowl].emoji}</div>
                  <div style={{ fontFamily:'Playfair Display, serif', fontSize:'1.3rem', fontWeight:700, color:'var(--text-primary)' }}>{BOWLS_PREVIEW[activeBowl].name} Bowl</div>
                  <div style={{ display:'flex', gap:6, flexWrap:'wrap', justifyContent:'center', padding:'0 24px' }}>
                    {BOWLS_PREVIEW[activeBowl].fruits.map(f => (
                      <span key={f} className="nutrition-badge" style={{ fontSize:'0.75rem' }}>{f}</span>
                    ))}
                  </div>
                  <div className="chip chip-green" style={{ marginTop:4 }}>AI Optimized ✓</div>
                </div>
                {/* Orbit dots */}
                {BOWLS_PREVIEW.map((b, i) => (
                  <button key={b.name} onClick={() => setActiveBowl(i)} style={{ position:'absolute', width:12, height:12, borderRadius:'50%', border:'none', cursor:'pointer', transition:'all 0.3s', transform:`rotate(${i*90}deg) translate(155px) rotate(-${i*90}deg)`, background: i === activeBowl ? BOWLS_PREVIEW[i].accent : '#d1d5db', boxShadow: i === activeBowl ? `0 0 12px ${BOWLS_PREVIEW[i].accent}80` : 'none' }} />
                ))}
              </div>

              {/* Nutrition strip */}
              <div style={{ display:'flex', gap:16, background:'white', padding:'16px 24px', borderRadius:'var(--radius-xl)', boxShadow:'var(--shadow-md)', border:'1px solid var(--border-light)' }}>
                {[['🔥', '312', 'kcal'], ['💪', '15g', 'protein'], ['🌿', '14g', 'fiber']].map(([e, v, l]) => (
                  <div key={l} style={{ textAlign:'center' }}>
                    <div style={{ fontSize:'1.2rem' }}>{e}</div>
                    <div style={{ fontWeight:700, fontSize:'1rem', color:'var(--text-primary)' }}>{v}</div>
                    <div style={{ fontSize:'0.72rem', color:'var(--text-muted)', textTransform:'uppercase', letterSpacing:'0.05em' }}>{l}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* STATS BAR */}
      <section style={{ padding:'40px 0', background:'white', borderTop:'1px solid var(--border-light)', borderBottom:'1px solid var(--border-light)' }}>
        <div className="container">
          <div style={{ display:'grid', gridTemplateColumns:'repeat(4, 1fr)', gap:32, alignItems:'center' }}>
            <StatNumber value="2000+" label="IT Parks in Hyderabad" />
            <StatNumber value="247+" label="Happy customers this month" />
            <StatNumber value="8" label="Therapeutic bowl plans" />
            <StatNumber value="15+" label="Premium seasonal fruits" />
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="section" style={{ background:'var(--cream-50)' }}>
        <div className="container">
          <div style={{ textAlign:'center', marginBottom:56 }}>
            <div className="chip chip-green" style={{ marginBottom:12 }}>Simple Process</div>
            <h2 style={{ fontSize:'clamp(1.8rem, 3vw, 2.6rem)', marginBottom:12 }}>How FruityHealth works</h2>
            <p style={{ color:'var(--text-secondary)', maxWidth:480, margin:'0 auto' }}>From health quiz to fresh bowl at your door — all in minutes.</p>
          </div>

          <div style={{ display:'flex', gap:0, position:'relative', overflowX:'auto' }}>
            {STEPS.map((step, i) => (
              <div key={step.n} style={{ flex:1, minWidth:180, padding:'24px 20px', textAlign:'center', position:'relative' }}>
                {i < STEPS.length - 1 && (
                  <div style={{ position:'absolute', top:36, right:0, width:'50%', height:2, background:'linear-gradient(90deg, var(--primary), var(--border))', zIndex:0 }} />
                )}
                <div style={{ width:56, height:56, borderRadius:'50%', background:'linear-gradient(135deg, var(--primary), var(--green-400))', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 16px', fontSize:'1.6rem', boxShadow:'0 4px 16px rgba(34,197,94,0.3)', position:'relative', zIndex:1 }}>
                  {step.icon}
                </div>
                <div style={{ fontSize:'0.72rem', fontWeight:700, color:'var(--primary)', letterSpacing:'0.08em', textTransform:'uppercase', marginBottom:6 }}>{step.n}</div>
                <h5 style={{ marginBottom:8, fontSize:'0.95rem' }}>{step.title}</h5>
                <p style={{ fontSize:'0.82rem', color:'var(--text-secondary)', lineHeight:1.6 }}>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HEALTH CONDITIONS */}
      <section id="bowls" className="section">
        <div className="container">
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:60, alignItems:'start' }}>
            <div>
              <div className="chip chip-orange" style={{ marginBottom:12 }}>Medically Aware</div>
              <h2 style={{ fontSize:'clamp(1.8rem, 3vw, 2.4rem)', marginBottom:20 }}>
                Bowls designed for <span className="gradient-text-warm">your condition</span>
              </h2>
              <p style={{ color:'var(--text-secondary)', lineHeight:1.7, marginBottom:32 }}>
                Every ingredient is selected based on peer-reviewed nutritional research for your specific health profile. Not generic nutrition — <em>your</em> nutrition.
              </p>
              <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                {CONDITIONS.map((c, i) => (
                  <button key={c.id} onClick={() => setActiveCondition(i)} style={{ display:'flex', alignItems:'center', gap:14, padding:'14px 18px', borderRadius:'var(--radius-md)', border:`2px solid ${activeCondition === i ? 'var(--primary)' : 'var(--border)'}`, background: activeCondition === i ? 'var(--green-50)' : 'white', cursor:'pointer', textAlign:'left', transition:'all 0.2s' }}>
                    <span style={{ fontSize:'1.5rem', flexShrink:0 }}>{c.emoji}</span>
                    <div>
                      <div style={{ fontWeight:600, fontSize:'0.9rem', color: activeCondition === i ? 'var(--green-700)' : 'var(--text-primary)' }}>{c.label}</div>
                      <div style={{ fontSize:'0.78rem', color:'var(--text-muted)' }}>{c.desc}</div>
                    </div>
                    {activeCondition === i && <span style={{ marginLeft:'auto', color:'var(--primary)' }}>→</span>}
                  </button>
                ))}
              </div>
            </div>

            {/* Condition Detail Card */}
            <div style={{ position:'sticky', top:100 }}>
              <div className="card" style={{ padding:32 }}>
                <div style={{ fontSize:'3rem', marginBottom:12 }}>{CONDITIONS[activeCondition].emoji}</div>
                <h3 style={{ marginBottom:8 }}>{CONDITIONS[activeCondition].label}</h3>
                <p style={{ color:'var(--text-secondary)', marginBottom:24, fontSize:'0.9rem' }}>{CONDITIONS[activeCondition].desc}</p>
                <div style={{ background:'var(--cream-50)', borderRadius:'var(--radius-md)', padding:'16px 20px', marginBottom:20 }}>
                  <div style={{ fontWeight:600, fontSize:'0.85rem', marginBottom:12, color:'var(--text-secondary)' }}>Recommended Ingredients</div>
                  <div style={{ display:'flex', flexWrap:'wrap', gap:8 }}>
                    {['Blueberries', 'Pomegranate', 'Guava', 'Kiwi', 'Avocado', 'Mixed Sprouts', 'Almonds'].slice(0, 5).map(ing => (
                      <span key={ing} className="nutrition-badge">{ing}</span>
                    ))}
                  </div>
                </div>
                <button className="btn btn-primary" style={{ width:'100%' }} onClick={handleGetStarted}>
                  Get My {CONDITIONS[activeCondition].label} Bowl →
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="section" style={{ background:'linear-gradient(160deg, var(--cream-50), white)' }}>
        <div className="container">
          <div style={{ textAlign:'center', marginBottom:48 }}>
            <div className="chip chip-green" style={{ marginBottom:12 }}>Real Results</div>
            <h2 style={{ fontSize:'clamp(1.8rem, 3vw, 2.4rem)' }}>Hyderabadis love FruityHealth</h2>
          </div>
          <div className="grid-3">
            {TESTIMONIALS.map((t, i) => (
              <div key={i} className="card" style={{ position:'relative', overflow:'hidden' }}>
                <div style={{ position:'absolute', top:0, right:0, fontSize:'4rem', opacity:0.05, fontFamily:'Playfair Display, serif', lineHeight:1 }}>"</div>
                <div style={{ display:'flex', gap:4, marginBottom:16 }}>
                  {[...Array(t.stars)].map((_, j) => <span key={j} style={{ color:'#fbbf24' }}>★</span>)}
                </div>
                <p style={{ fontSize:'0.92rem', color:'var(--text-secondary)', lineHeight:1.7, marginBottom:20, fontStyle:'italic' }}>"{t.text}"</p>
                <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                  <div style={{ width:42, height:42, borderRadius:'50%', background:'linear-gradient(135deg, var(--primary), var(--green-400))', color:'white', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:700, fontSize:'1.1rem', fontFamily:'DM Sans, sans-serif' }}>{t.avatar}</div>
                  <div>
                    <div style={{ fontWeight:600, fontSize:'0.9rem' }}>{t.name}</div>
                    <div style={{ fontSize:'0.78rem', color:'var(--text-muted)' }}>{t.role}</div>
                  </div>
                  <span className="chip chip-green" style={{ marginLeft:'auto' }}>{t.condition}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" className="section">
        <div className="container">
          <div style={{ textAlign:'center', marginBottom:48 }}>
            <div className="chip chip-purple" style={{ marginBottom:12 }}>Simple Pricing</div>
            <h2 style={{ fontSize:'clamp(1.8rem, 3vw, 2.4rem)' }}>Start your wellness journey</h2>
            <p style={{ color:'var(--text-secondary)', marginTop:8 }}>No hidden fees. Cancel anytime.</p>
          </div>
          <div className="grid-3">
            {PLANS.map((plan) => (
              <div key={plan.key} className="card" style={{ border:`2px solid ${plan.key === 'monthly' ? plan.color : 'var(--border)'}`, position:'relative', overflow:'hidden', transform: plan.key === 'monthly' ? 'scale(1.03)' : 'scale(1)', transition:'transform 0.2s' }}>
                {plan.tag && (
                  <div style={{ position:'absolute', top:16, right:16, background:plan.color, color:'white', padding:'4px 12px', borderRadius:'var(--radius-full)', fontSize:'0.75rem', fontWeight:700 }}>{plan.tag}</div>
                )}
                <div style={{ fontSize:'1.5rem', marginBottom:8 }}>
                  {plan.key === 'trial_weekly' ? '🌱' : plan.key === 'monthly' ? '🌟' : '🏢'}
                </div>
                <h3 style={{ fontSize:'1.1rem', marginBottom:6 }}>{plan.name}</h3>
                <div style={{ display:'flex', alignItems:'baseline', gap:4, marginBottom:20 }}>
                  <span style={{ fontSize:'2rem', fontWeight:700, fontFamily:'Playfair Display, serif', color:plan.color }}>₹{plan.price.toLocaleString()}</span>
                  <span style={{ color:'var(--text-muted)', fontSize:'0.85rem' }}>/{plan.per}</span>
                </div>
                <ul style={{ listStyle:'none', display:'flex', flexDirection:'column', gap:10, marginBottom:24 }}>
                  {plan.features.map(f => (
                    <li key={f} style={{ display:'flex', alignItems:'center', gap:8, fontSize:'0.88rem', color:'var(--text-secondary)' }}>
                      <span style={{ color:plan.color, fontWeight:700 }}>✓</span>{f}
                    </li>
                  ))}
                </ul>
                <button className="btn btn-primary" style={{ width:'100%', background:plan.color }} onClick={handleGetStarted}>
                  Get Started
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding:'80px 0', background:'linear-gradient(135deg, var(--green-700), var(--green-600))' }}>
        <div className="container" style={{ textAlign:'center' }}>
          <h2 style={{ fontSize:'clamp(2rem, 4vw, 2.8rem)', color:'white', marginBottom:16 }}>
            Your health. Your bowl. Every morning.
          </h2>
          <p style={{ color:'rgba(255,255,255,0.8)', fontSize:'1.1rem', marginBottom:36 }}>
            Join 247+ Hyderabadis already eating smarter with AI.
          </p>
          <button className="btn btn-lg" style={{ background:'white', color:'var(--green-700)', fontWeight:700 }} onClick={handleGetStarted}>
            🥗 Start My Health Quiz — Free
          </button>
          <p style={{ color:'rgba(255,255,255,0.6)', marginTop:16, fontSize:'0.85rem' }}>
            No credit card required for the quiz. 7-day trial starts at ₹699.
          </p>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{ background:'var(--charcoal-900)', color:'rgba(255,255,255,0.7)', padding:'48px 0 24px' }}>
        <div className="container">
          <div style={{ display:'grid', gridTemplateColumns:'2fr 1fr 1fr 1fr', gap:40, marginBottom:40 }}>
            <div>
              <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:16 }}>
                <span style={{ fontSize:'1.5rem' }}>🥝</span>
                <span style={{ fontFamily:'Playfair Display, serif', fontSize:'1.2rem', color:'white', fontWeight:700 }}>FruityHealth</span>
              </div>
              <p style={{ fontSize:'0.85rem', lineHeight:1.7, maxWidth:280 }}>Hyderabad's premium therapeutic breakfast bowl service. AI-powered, medically aware, deliciously convenient.</p>
            </div>
            {[
              { title:'Product', links:['How It Works', 'Our Bowls', 'Pricing', 'Build My Bowl'] },
              { title:'Health', links:['PCOS Guide', 'Diabetes Diet', 'Heart Health', 'Weight Loss'] },
              { title:'Company', links:['About Us', 'Blog', 'Careers', 'Contact'] },
            ].map(col => (
              <div key={col.title}>
                <h6 style={{ color:'white', marginBottom:16, fontSize:'0.9rem' }}>{col.title}</h6>
                <ul style={{ listStyle:'none', display:'flex', flexDirection:'column', gap:8 }}>
                  {col.links.map(l => <li key={l}><a href="#" style={{ fontSize:'0.85rem', color:'rgba(255,255,255,0.5)', transition:'color 0.2s' }}>{l}</a></li>)}
                </ul>
              </div>
            ))}
          </div>
          <div style={{ borderTop:'1px solid rgba(255,255,255,0.1)', paddingTop:24, display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:12 }}>
            <p style={{ fontSize:'0.82rem' }}>© 2024 FruityHealth. All rights reserved. Hyderabad, Telangana.</p>
            <p style={{ fontSize:'0.78rem', color:'rgba(255,255,255,0.4)' }}>⚠️ Nutritional advice is informational. Consult your doctor for medical decisions.</p>
          </div>
        </div>
      </footer>

      <style>{`
        @media (max-width: 900px) {
          .hero-grid { grid-template-columns: 1fr !important; }
        }
        @media (max-width: 640px) {
          footer .container > div:first-child { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
};

export default LandingPage;
