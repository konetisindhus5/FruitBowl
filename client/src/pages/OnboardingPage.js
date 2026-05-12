import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const STEPS = ['Basic Profile', 'Health Conditions', 'Dietary Preferences', 'Your Goals', 'Bowl Preference'];

const CONDITIONS = [
  { id:'pcos_pcod', emoji:'🌸', label:'PCOS/PCOD', desc:'Hormone imbalance, irregular periods' },
  { id:'diabetes', emoji:'🩺', label:'Diabetes', desc:'Blood sugar management' },
  { id:'thyroid_hypo', emoji:'🦋', label:'Hypothyroid', desc:'Slow metabolism, fatigue' },
  { id:'thyroid_hyper', emoji:'⚡', label:'Hyperthyroid', desc:'Fast metabolism, anxiety' },
  { id:'heart_disease', emoji:'❤️', label:'Heart Disease', desc:'Cholesterol, heart health' },
  { id:'hypertension', emoji:'💊', label:'Hypertension', desc:'High blood pressure' },
  { id:'anaemia', emoji:'🩸', label:'Anaemia', desc:'Iron deficiency, fatigue' },
  { id:'gut_issues', emoji:'🌿', label:'Gut Issues', desc:'IBS, bloating, constipation' },
  { id:'obesity', emoji:'⚖️', label:'Obesity/Overweight', desc:'Weight management' },
  { id:'skin_concerns', emoji:'✨', label:'Skin Concerns', desc:'Acne, dullness, pigmentation' },
  { id:'fatigue', emoji:'😴', label:'Chronic Fatigue', desc:'Low energy, tiredness' },
  { id:'none', emoji:'💪', label:'Generally Healthy', desc:'Just want to eat better!' },
];

const GOALS = [
  { id:'weight_loss', emoji:'🔥', label:'Weight Loss', desc:'Burn fat, feel lighter' },
  { id:'weight_gain', emoji:'💪', label:'Weight Gain', desc:'Healthy muscle building' },
  { id:'energy', emoji:'⚡', label:'More Energy', desc:'Beat fatigue, stay alert' },
  { id:'hormonal_balance', emoji:'🌸', label:'Hormonal Balance', desc:'Regulate hormones naturally' },
  { id:'immunity', emoji:'🛡️', label:'Better Immunity', desc:'Stay healthy, fight infections' },
  { id:'gut_health', emoji:'🌿', label:'Gut Health', desc:'Fix digestion, reduce bloating' },
  { id:'muscle_gain', emoji:'🏋️', label:'Muscle Gain', desc:'Build lean muscle mass' },
  { id:'better_digestion', emoji:'🍽️', label:'Better Digestion', desc:'Reduce bloating, improve metabolism' },
  { id:'skin_health', emoji:'✨', label:'Skin Health', desc:'Glow from the inside out' },
  { id:'general_wellness', emoji:'💚', label:'General Wellness', desc:'Overall health improvement' },
];

const ACTIVITY_LEVELS = [
  { id:'sedentary', label:'Sedentary', desc:'Little to no exercise', emoji:'🛋️' },
  { id:'light', label:'Light', desc:'1-3 days/week', emoji:'🚶' },
  { id:'moderate', label:'Moderate', desc:'3-5 days/week', emoji:'🏃' },
  { id:'active', label:'Active', desc:'6-7 days/week', emoji:'⚡' },
  { id:'very_active', label:'Very Active', desc:'Hard exercise daily', emoji:'🏆' },
];

const BOWL_SIZES = [
  { id:'small', label:'Small', desc:'~250g · 200-300 kcal', icon:'🥣', weight:'250g', for:'Light eaters, weight loss' },
  { id:'medium', label:'Medium', desc:'~400g · 350-450 kcal', icon:'🍲', weight:'400g', for:'Most users, balanced nutrition' },
  { id:'large', label:'Large', desc:'~600g · 500-700 kcal', icon:'🫕', weight:'600g', for:'Active users, gym-goers' },
];

const MultiSelect = ({ options, selected, onToggle, max }) => (
  <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(220px, 1fr))', gap:10 }}>
    {options.map(opt => {
      const isSelected = selected.includes(opt.id);
      const isDisabled = max && !isSelected && selected.length >= max;
      return (
        <button key={opt.id} onClick={() => !isDisabled && onToggle(opt.id)} style={{ display:'flex', alignItems:'center', gap:12, padding:'14px 16px', borderRadius:'var(--radius-md)', border:`2px solid ${isSelected ? 'var(--primary)' : 'var(--border)'}`, background: isSelected ? 'var(--green-50)' : 'white', cursor: isDisabled ? 'not-allowed' : 'pointer', opacity: isDisabled ? 0.5 : 1, textAlign:'left', transition:'all 0.2s' }}>
          <span style={{ fontSize:'1.4rem' }}>{opt.emoji}</span>
          <div>
            <div style={{ fontWeight:600, fontSize:'0.88rem', color: isSelected ? 'var(--green-700)' : 'var(--text-primary)' }}>{opt.label}</div>
            <div style={{ fontSize:'0.76rem', color:'var(--text-muted)' }}>{opt.desc}</div>
          </div>
          {isSelected && <span style={{ marginLeft:'auto', color:'var(--primary)', fontWeight:700 }}>✓</span>}
        </button>
      );
    })}
  </div>
);

const OnboardingPage = () => {
  const navigate = useNavigate();
  const { updateUser, user } = useAuth();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [aiProfile, setAiProfile] = useState(null);

  const [basicProfile, setBasicProfile] = useState({ name: user?.name || '', age:'', gender:'', height:'', weight:'', activityLevel:'moderate', sleepQuality:'good', waterIntake:6 });
  const [conditions, setConditions] = useState([]);
  const [dietaryPrefs, setDietaryPrefs] = useState({ type:'vegetarian', dairyFree:false, glutenFree:false, nutAllergy:false, jain:false, favoriteFruits:[], dislikedIngredients:[], sweetness:'medium', spice:'none' });
  const [goals, setGoals] = useState([]);
  const [bowlSize, setBowlSize] = useState('medium');

  const toggleCondition = (id) => {
    if (id === 'none') { setConditions(['none']); return; }
    setConditions(prev => prev.includes('none') ? [id] : prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]);
  };
  const toggleGoal = (id) => setGoals(prev => prev.includes(id) ? prev.filter(g => g !== id) : prev.length >= 3 ? prev : [...prev, id]);

  const bmi = basicProfile.height && basicProfile.weight ? (basicProfile.weight / Math.pow(basicProfile.height / 100, 2)).toFixed(1) : null;
  const getBmiCategory = (bmi) => {
    if (!bmi) return null;
    const b = parseFloat(bmi);
    if (b < 18.5) return { label:'Underweight', color:'#3b82f6' };
    if (b < 25) return { label:'Healthy', color:'#22c55e' };
    if (b < 30) return { label:'Overweight', color:'#f97316' };
    return { label:'Obese', color:'#ef4444' };
  };
  const bmiInfo = getBmiCategory(bmi);

  const saveStep = async (stepNum, data) => {
    try {
      const res = await axios.put('/api/users/onboarding', { step: stepNum, data });
      if (res.data.aiProfile) setAiProfile(res.data.aiProfile);
      if (stepNum === 5) updateUser({ onboardingCompleted: true });
    } catch (err) {
      console.error('Save step error:', err);
    }
  };

  const nextStep = async () => {
    setLoading(true);
    try {
      let data;
      switch(step) {
        case 1: data = basicProfile; break;
        case 2: data = { conditions }; break;
        case 3: data = dietaryPrefs; break;
        case 4: data = { goals }; break;
        case 5: data = { bowlSize }; break;
        default: data = {};
      }
      await saveStep(step, data);
      if (step === 5) {
        toast.success('🎉 Profile complete! Generating your AI nutrition plan...');
        setTimeout(() => navigate('/dashboard'), 1500);
      } else {
        setStep(s => s + 1);
      }
    } finally {
      setLoading(false);
    }
  };

  const canProceed = () => {
    if (step === 1) return basicProfile.age && basicProfile.gender && basicProfile.height && basicProfile.weight;
    if (step === 2) return conditions.length > 0;
    if (step === 4) return goals.length > 0;
    return true;
  };

  return (
    <div style={{ minHeight:'100vh', background:'var(--cream-50)' }}>
      {/* Header */}
      <div style={{ background:'white', borderBottom:'1px solid var(--border-light)', padding:'16px 24px', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
          <span style={{ fontSize:'1.4rem' }}>🥝</span>
          <span style={{ fontFamily:'Playfair Display, serif', fontSize:'1.1rem', fontWeight:700, color:'var(--green-700)' }}>FruityHealth</span>
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
          {STEPS.map((s, i) => (
            <div key={i} style={{ display:'flex', alignItems:'center', gap:4 }}>
              <div style={{ width:28, height:28, borderRadius:'50%', background: i+1 < step ? 'var(--primary)' : i+1 === step ? 'var(--primary)' : 'var(--border)', color: i+1 <= step ? 'white' : 'var(--text-muted)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'0.75rem', fontWeight:700, flexShrink:0, fontFamily:'DM Mono, monospace' }}>
                {i+1 < step ? '✓' : i+1}
              </div>
              <span style={{ fontSize:'0.75rem', color: i+1 === step ? 'var(--text-primary)' : 'var(--text-muted)', fontWeight: i+1 === step ? 600 : 400, display:'none' }} className="step-label">{s}</span>
              {i < STEPS.length-1 && <div style={{ width:24, height:2, background: i+1 < step ? 'var(--primary)' : 'var(--border)', borderRadius:'999px' }} />}
            </div>
          ))}
        </div>
        <div style={{ fontSize:'0.82rem', color:'var(--text-muted)' }}>Step {step} of {STEPS.length}</div>
      </div>

      {/* Progress */}
      <div style={{ height:3, background:'var(--border)' }}>
        <div style={{ height:'100%', width:`${(step/STEPS.length)*100}%`, background:'linear-gradient(90deg, var(--primary), var(--green-400))', transition:'width 0.5s ease', borderRadius:'0 999px 999px 0' }} />
      </div>

      <div className="container" style={{ paddingTop:48, paddingBottom:80, maxWidth:760 }}>
        {/* STEP 1: Basic Profile */}
        {step === 1 && (
          <div style={{ animation:'fadeInUp 0.4s ease' }}>
            <div className="chip chip-green" style={{ marginBottom:12 }}>Step 1 of 5</div>
            <h2 style={{ marginBottom:8 }}>Tell us about yourself</h2>
            <p style={{ color:'var(--text-secondary)', marginBottom:32 }}>This helps us calculate your daily nutrition needs.</p>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20 }}>
              <div className="form-group" style={{ gridColumn:'span 2' }}>
                <label className="form-label">Gender</label>
                <div style={{ display:'flex', gap:8 }}>
                  {['male','female','other'].map(g => (
                    <button key={g} onClick={() => setBasicProfile(p => ({...p, gender:g}))} style={{ flex:1, padding:'12px', borderRadius:'var(--radius-md)', border:`2px solid ${basicProfile.gender===g ? 'var(--primary)' : 'var(--border)'}`, background: basicProfile.gender===g ? 'var(--green-50)' : 'white', color: basicProfile.gender===g ? 'var(--green-700)' : 'var(--text-secondary)', fontWeight:600, cursor:'pointer', textTransform:'capitalize', fontFamily:'DM Sans, sans-serif', transition:'all 0.2s' }}>
                      {g === 'male' ? '👨' : g === 'female' ? '👩' : '🧑'} {g}
                    </button>
                  ))}
                </div>
              </div>
              {[
                { key:'age', label:'Age', placeholder:'25', type:'number', suffix:'yrs' },
                { key:'height', label:'Height', placeholder:'165', type:'number', suffix:'cm' },
                { key:'weight', label:'Current Weight', placeholder:'60', type:'number', suffix:'kg' },
                { key:'waterIntake', label:'Daily Water Intake', placeholder:'6', type:'number', suffix:'glasses' },
              ].map(f => (
                <div key={f.key} className="form-group">
                  <label className="form-label">{f.label}</label>
                  <div style={{ position:'relative' }}>
                    <input className="form-input" type={f.type} placeholder={f.placeholder} value={basicProfile[f.key]} onChange={e => setBasicProfile(p => ({...p, [f.key]: e.target.value}))} style={{ width:'100%', paddingRight: f.suffix ? 52 : 16 }} />
                    {f.suffix && <span style={{ position:'absolute', right:12, top:'50%', transform:'translateY(-50%)', fontSize:'0.8rem', color:'var(--text-muted)' }}>{f.suffix}</span>}
                  </div>
                </div>
              ))}
            </div>

            {/* BMI Display */}
            {bmi && (
              <div style={{ background:'white', border:'1px solid var(--border)', borderRadius:'var(--radius-md)', padding:'16px 20px', marginTop:4, display:'flex', alignItems:'center', gap:12 }}>
                <div style={{ fontSize:'2rem' }}>📊</div>
                <div>
                  <div style={{ fontSize:'0.82rem', color:'var(--text-muted)', marginBottom:2 }}>Your BMI</div>
                  <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                    <span style={{ fontSize:'1.4rem', fontWeight:700, fontFamily:'Playfair Display, serif', color:bmiInfo?.color }}>{bmi}</span>
                    <span style={{ padding:'2px 10px', borderRadius:'var(--radius-full)', background:`${bmiInfo?.color}15`, color:bmiInfo?.color, fontSize:'0.8rem', fontWeight:600 }}>{bmiInfo?.label}</span>
                  </div>
                </div>
              </div>
            )}

            <div className="form-group" style={{ marginTop:20 }}>
              <label className="form-label">Activity Level</label>
              <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                {ACTIVITY_LEVELS.map(a => (
                  <button key={a.id} onClick={() => setBasicProfile(p => ({...p, activityLevel:a.id}))} style={{ display:'flex', alignItems:'center', gap:6, padding:'10px 14px', borderRadius:'var(--radius-full)', border:`2px solid ${basicProfile.activityLevel===a.id ? 'var(--primary)' : 'var(--border)'}`, background: basicProfile.activityLevel===a.id ? 'var(--green-50)' : 'white', color: basicProfile.activityLevel===a.id ? 'var(--green-700)' : 'var(--text-secondary)', cursor:'pointer', fontWeight:600, fontSize:'0.82rem', fontFamily:'DM Sans, sans-serif', transition:'all 0.2s' }}>
                    <span>{a.emoji}</span>{a.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: Health Conditions */}
        {step === 2 && (
          <div style={{ animation:'fadeInUp 0.4s ease' }}>
            <div className="chip chip-orange" style={{ marginBottom:12 }}>Step 2 of 5</div>
            <h2 style={{ marginBottom:8 }}>Any health conditions?</h2>
            <p style={{ color:'var(--text-secondary)', marginBottom:32 }}>Select all that apply. This personalizes your bowl for your specific needs. (Select up to 4)</p>
            <MultiSelect options={CONDITIONS} selected={conditions} onToggle={toggleCondition} max={4} />
          </div>
        )}

        {/* STEP 3: Dietary Preferences */}
        {step === 3 && (
          <div style={{ animation:'fadeInUp 0.4s ease' }}>
            <div className="chip chip-blue" style={{ marginBottom:12 }}>Step 3 of 5</div>
            <h2 style={{ marginBottom:8 }}>Dietary preferences</h2>
            <p style={{ color:'var(--text-secondary)', marginBottom:32 }}>Tell us what you eat and what to avoid.</p>
            
            <div className="form-group">
              <label className="form-label">Diet Type</label>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(2, 1fr)', gap:8 }}>
                {[{id:'vegetarian',e:'🌱',l:'Vegetarian'},{id:'vegan',e:'🌿',l:'Vegan'},{id:'eggetarian',e:'🥚',l:'Eggetarian'},{id:'non_vegetarian',e:'🍗',l:'Non-Vegetarian'}].map(d => (
                  <button key={d.id} onClick={() => setDietaryPrefs(p => ({...p, type:d.id}))} style={{ display:'flex', alignItems:'center', gap:10, padding:'14px 16px', borderRadius:'var(--radius-md)', border:`2px solid ${dietaryPrefs.type===d.id ? 'var(--primary)' : 'var(--border)'}`, background: dietaryPrefs.type===d.id ? 'var(--green-50)' : 'white', cursor:'pointer', textAlign:'left', fontFamily:'DM Sans, sans-serif', transition:'all 0.2s' }}>
                    <span style={{ fontSize:'1.4rem' }}>{d.e}</span>
                    <span style={{ fontWeight:600, color: dietaryPrefs.type===d.id ? 'var(--green-700)' : 'var(--text-primary)' }}>{d.l}</span>
                    {dietaryPrefs.type===d.id && <span style={{ marginLeft:'auto', color:'var(--primary)' }}>✓</span>}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Restrictions & Allergies</label>
              <div style={{ display:'flex', flexWrap:'wrap', gap:8 }}>
                {[{id:'dairyFree',l:'🥛 Dairy-Free'},{id:'glutenFree',l:'🌾 Gluten-Free'},{id:'nutAllergy',l:'🥜 Nut Allergy'},{id:'jain',l:'⭕ Jain Diet'}].map(r => (
                  <button key={r.id} onClick={() => setDietaryPrefs(p => ({...p, [r.id]:!p[r.id]}))} className={`condition-tag ${dietaryPrefs[r.id] ? 'active' : ''}`} style={{ cursor:'pointer', border:'none', fontFamily:'DM Sans, sans-serif' }}>
                    {r.l}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20 }}>
              <div className="form-group">
                <label className="form-label">Sweetness Preference</label>
                <div style={{ display:'flex', gap:8 }}>
                  {['low','medium','high'].map(s => (
                    <button key={s} onClick={() => setDietaryPrefs(p => ({...p, sweetness:s}))} style={{ flex:1, padding:'10px 8px', borderRadius:'var(--radius-md)', border:`2px solid ${dietaryPrefs.sweetness===s ? 'var(--primary)' : 'var(--border)'}`, background: dietaryPrefs.sweetness===s ? 'var(--green-50)' : 'white', cursor:'pointer', fontWeight:600, fontSize:'0.82rem', color: dietaryPrefs.sweetness===s ? 'var(--green-700)' : 'var(--text-secondary)', fontFamily:'DM Sans, sans-serif', textTransform:'capitalize', transition:'all 0.2s' }}>
                      {s === 'low' ? '😐' : s === 'medium' ? '😊' : '😍'}<br/>{s}
                    </button>
                  ))}
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Spice Tolerance</label>
                <div style={{ display:'flex', gap:8 }}>
                  {['none','mild','medium','hot'].map(s => (
                    <button key={s} onClick={() => setDietaryPrefs(p => ({...p, spice:s}))} style={{ flex:1, padding:'10px 4px', borderRadius:'var(--radius-md)', border:`2px solid ${dietaryPrefs.spice===s ? 'var(--primary)' : 'var(--border)'}`, background: dietaryPrefs.spice===s ? 'var(--green-50)' : 'white', cursor:'pointer', fontWeight:600, fontSize:'0.72rem', color: dietaryPrefs.spice===s ? 'var(--green-700)' : 'var(--text-secondary)', fontFamily:'DM Sans, sans-serif', textTransform:'capitalize', transition:'all 0.2s' }}>
                      {s === 'none' ? '❄️' : s === 'mild' ? '🌶️' : s === 'medium' ? '🌶️🌶️' : '🔥'}<br/>{s}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: Goals */}
        {step === 4 && (
          <div style={{ animation:'fadeInUp 0.4s ease' }}>
            <div className="chip chip-purple" style={{ marginBottom:12 }}>Step 4 of 5</div>
            <h2 style={{ marginBottom:8 }}>What are your primary goals?</h2>
            <p style={{ color:'var(--text-secondary)', marginBottom:32 }}>Select up to 3 goals. We'll optimize your bowl for these outcomes.</p>
            <MultiSelect options={GOALS} selected={goals} onToggle={toggleGoal} max={3} />
            {goals.length > 0 && (
              <div style={{ marginTop:20, padding:'14px 18px', background:'var(--green-50)', borderRadius:'var(--radius-md)', border:'1px solid var(--green-100)' }}>
                <span style={{ fontSize:'0.85rem', color:'var(--green-700)', fontWeight:500 }}>
                  ✓ Selected: {goals.map(g => GOALS.find(o => o.id===g)?.label).join(', ')}
                </span>
              </div>
            )}
          </div>
        )}

        {/* STEP 5: Bowl Size */}
        {step === 5 && (
          <div style={{ animation:'fadeInUp 0.4s ease' }}>
            <div className="chip chip-green" style={{ marginBottom:12 }}>Step 5 of 5</div>
            <h2 style={{ marginBottom:8 }}>Choose your bowl size</h2>
            <p style={{ color:'var(--text-secondary)', marginBottom:32 }}>This sets your default portion. You can always change it per order.</p>
            <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
              {BOWL_SIZES.map(size => (
                <button key={size.id} onClick={() => setBowlSize(size.id)} style={{ display:'flex', alignItems:'center', gap:16, padding:'20px 24px', borderRadius:'var(--radius-lg)', border:`2px solid ${bowlSize===size.id ? 'var(--primary)' : 'var(--border)'}`, background: bowlSize===size.id ? 'var(--green-50)' : 'white', cursor:'pointer', textAlign:'left', transition:'all 0.2s', transform: bowlSize===size.id ? 'scale(1.01)' : 'scale(1)' }}>
                  <span style={{ fontSize:'2.5rem' }}>{size.icon}</span>
                  <div style={{ flex:1 }}>
                    <div style={{ fontWeight:700, fontSize:'1rem', color: bowlSize===size.id ? 'var(--green-700)' : 'var(--text-primary)' }}>{size.label} Bowl — {size.weight}</div>
                    <div style={{ fontSize:'0.85rem', color:'var(--text-secondary)', marginTop:2 }}>{size.desc}</div>
                    <div style={{ fontSize:'0.78rem', color:'var(--text-muted)', marginTop:2 }}>Best for: {size.for}</div>
                  </div>
                  {bowlSize===size.id && <div style={{ width:24, height:24, borderRadius:'50%', background:'var(--primary)', display:'flex', alignItems:'center', justifyContent:'center', color:'white', fontWeight:700, fontSize:'0.85rem' }}>✓</div>}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Navigation */}
        <div style={{ display:'flex', justifyContent:'space-between', marginTop:40, paddingTop:24, borderTop:'1px solid var(--border-light)' }}>
          <button onClick={() => setStep(s => s-1)} disabled={step===1} className="btn btn-secondary" style={{ opacity: step===1 ? 0.4 : 1 }}>
            ← Back
          </button>
          <button onClick={nextStep} className="btn btn-primary btn-lg" disabled={!canProceed() || loading}>
            {loading ? <span style={{ display:'flex', alignItems:'center', gap:8 }}><span className="spinner" style={{ width:18, height:18, borderWidth:2 }} />Saving...</span>
              : step === 5 ? '🎉 Complete Profile' : 'Next Step →'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default OnboardingPage;
