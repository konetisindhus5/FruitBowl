import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/layout/Navbar';
import toast from 'react-hot-toast';

const SIGNATURE_BOWLS = [
  { slug:'power-protein-bowl', name:'Power Protein Bowl', emoji:'💪', tags:['high-protein','gym'], price:165, nutrition:{calories:514,protein:21.7,carbs:16.8,fiber:17.1,gi:42,healthScore:91}, description:'Maximum protein from egg + nuts + sprouts. High fiber ensures satiety 4-5 hours.', isVegan:false },
  { slug:'weight-loss-detox-bowl', name:'Weight Loss Detox Bowl', emoji:'🍃', tags:['low-calorie','detox'], price:130, nutrition:{calories:259,protein:6.7,carbs:11.2,fiber:9.5,gi:35,healthScore:94}, description:'Ultra-low calorie, ultra-high hydration. Papain + bromelain enzymes support fat digestion.', isVegan:true },
  { slug:'brain-energy-bowl', name:'Brain & Energy Bowl', emoji:'⚡', tags:['brain-boost','IT'], price:180, nutrition:{calories:489,protein:13.7,carbs:19.4,fiber:9.8,gi:48,healthScore:88}, description:'Omega-3 + anthocyanins + choline = triple brain boost. Sustained energy 5+ hours.', isVegan:false },
  { slug:'full-vegan-sprout-bowl', name:'Full Vegan Sprout Bowl', emoji:'🌿', tags:['vegan','gut-health'], price:115, nutrition:{calories:400,protein:14.7,carbs:16.5,fiber:17.9,gi:38,healthScore:95}, description:'Complete plant protein from sprouts + nuts + guava. Highest fiber bowl.', isVegan:true },
  { slug:'premium-avocado-bowl', name:'Premium Avocado Bowl', emoji:'🥑', tags:['premium','heart'], price:250, nutrition:{calories:452,protein:12.4,carbs:10.2,fiber:14.3,gi:35,healthScore:93}, description:'Heart-protective oleic acid + Omega-3 combo. Lutein + Vit C powerhouse.', isVegan:false },
  { slug:'hyderabadi-health-bowl', name:'Hyderabadi Health Bowl', emoji:'🥗', tags:['local','value'], price:95, nutrition:{calories:312,protein:8.2,carbs:15.7,fiber:15.5,gi:36,healthScore:90}, description:'All locally-sourced fruits. Balanced macros. High water content for Hyderabad heat.', isVegan:true },
  { slug:'mass-gain-power-bowl', name:'Mass Gain Power Bowl', emoji:'🏋️', tags:['gym','high-calorie'], price:200, nutrition:{calories:753,protein:28.2,carbs:23.5,fiber:14.9,gi:52,healthScore:82}, description:'Calorie-dense natural mass gainer. Complete protein from eggs + nuts + sprouts.', isVegan:false },
  { slug:'diabetic-safe-bowl', name:'Diabetic-Safe Bowl', emoji:'🩺', tags:['diabetic-safe','low-gi'], price:145, nutrition:{calories:406,protein:16.6,carbs:12.3,fiber:13.8,gi:32,healthScore:96}, description:'GI=32. Pectin from apple reduces insulin requirement. Omega-3 reduces insulin resistance.', isVegan:false },
];

const INGREDIENTS_LIST = [
  { key:'banana', name:'Banana', emoji:'🍌', cal:89, protein:1.1, fiber:2.6, gi:51, category:'fruit', whyThis:'Instant energy + potassium for heart health + tryptophan (mood booster)', amount:100 },
  { key:'mango', name:'Mango', emoji:'🥭', cal:60, protein:0.8, fiber:1.6, gi:51, category:'fruit', whyThis:'Rich in Vit A & C. Amylase enzymes help digest starch.', amount:100 },
  { key:'apple', name:'Apple', emoji:'🍎', cal:52, protein:0.3, fiber:2.4, gi:36, category:'fruit', whyThis:'Pectin reduces cholesterol 15-23%. Low GI=36 — ideal for diabetics and PCOS.', amount:100 },
  { key:'blueberry', name:'Blueberries', emoji:'🫐', cal:57, protein:0.7, fiber:2.4, gi:53, category:'fruit', whyThis:'Highest antioxidant fruit. Anthocyanins reduce insulin resistance. Boost memory 50%.', amount:100 },
  { key:'strawberry', name:'Strawberries', emoji:'🍓', cal:32, protein:0.7, fiber:2.0, gi:41, category:'fruit', whyThis:'Low GI=41 — insulin-friendly. Ellagic acid fights inflammation and brightens skin.', amount:100 },
  { key:'pomegranate', name:'Pomegranate', emoji:'❤️', cal:83, protein:1.7, fiber:4.0, gi:18, category:'fruit', whyThis:'GI=18 — lowest of all fruits. 3x antioxidants of green tea.', amount:100 },
  { key:'kiwi', name:'Kiwi', emoji:'🥝', cal:61, protein:1.1, fiber:3.0, gi:39, category:'fruit', whyThis:'Vit C covers 154% daily need! Serotonin improves sleep quality.', amount:100 },
  { key:'guava', name:'Guava', emoji:'💚', cal:68, protein:2.6, fiber:5.4, gi:12, category:'fruit', whyThis:'Highest protein fruit (2.6g/100g). GI=12 — extremely safe for diabetics.', amount:100 },
  { key:'papaya', name:'Papaya', emoji:'🧡', cal:43, protein:0.5, fiber:1.7, gi:60, category:'fruit', whyThis:'Papain enzyme is a powerful digestive aid. Low calorie — perfect for fat loss.', amount:100 },
  { key:'avocado', name:'Avocado', emoji:'🥑', cal:160, protein:2.0, fiber:6.7, gi:15, category:'fruit', whyThis:'Only fruit that is a complete macro food. More potassium than banana!', amount:50 },
  { key:'watermelon', name:'Watermelon', emoji:'🍉', cal:30, protein:0.6, fiber:0.4, gi:72, category:'fruit', whyThis:'92% water — most hydrating fruit. Only 30 kcal/100g.', amount:100 },
  { key:'orange', name:'Orange', emoji:'🍊', cal:47, protein:0.9, fiber:2.4, gi:43, category:'fruit', whyThis:'Vit C covers 89% daily need. Hesperidin lowers LDL cholesterol.', amount:100 },
  { key:'almonds', name:'Soaked Almonds', emoji:'🤎', cal:578, protein:21, fiber:12.5, gi:0, category:'nut', whyThis:'Soaking removes tannins — 60% better absorption. Riboflavin boosts brain & energy.', amount:15 },
  { key:'walnuts', name:'Soaked Walnuts', emoji:'🟤', cal:654, protein:15, fiber:6.7, gi:0, category:'nut', whyThis:'Highest Omega-3 of all nuts. Reduces cortisol (stress hormone).', amount:15 },
  { key:'cashews', name:'Soaked Cashews', emoji:'🌰', cal:553, protein:18, fiber:3.3, gi:22, category:'nut', whyThis:'Rich in zinc for immune system. Soaking makes them creamy and digestible.', amount:15 },
  { key:'moong', name:'Moong Sprouts', emoji:'🌱', cal:30, protein:3.0, fiber:1.8, gi:25, category:'sprout', whyThis:'Lowest calorie sprouted food. Vit C increases 600% during sprouting.', amount:80 },
  { key:'chana', name:'Chana Sprouts', emoji:'🫛', cal:120, protein:7.3, fiber:6.2, gi:33, category:'sprout', whyThis:'Highest protein sprouted legume. Iron fights anaemia and boosts energy.', amount:80 },
  { key:'mixed_sprouts', name:'Mixed Sprouts', emoji:'🌿', cal:65, protein:5.5, fiber:4.0, gi:30, category:'sprout', whyThis:'Combining moong + chana + matki = complete amino acid profile.', amount:80 },
  { key:'boiled_egg', name:'Boiled Egg', emoji:'🥚', cal:155, protein:13, fiber:0, gi:0, category:'protein', whyThis:'All 9 essential amino acids. Choline supports brain health. Vit D.', amount:50 },
];

const NutriPill = ({ label, value, unit, color }) => (
  <div style={{ textAlign:'center', padding:'8px 12px', background:'white', borderRadius:'var(--radius-md)', border:`1px solid ${color}30` }}>
    <div style={{ fontSize:'1.1rem', fontWeight:700, color }}>{value}</div>
    <div style={{ fontSize:'0.7rem', color:'var(--text-muted)', textTransform:'uppercase', letterSpacing:'0.05em' }}>{unit || label}</div>
  </div>
);

const GIBadge = ({ gi }) => {
  const level = gi <= 40 ? { label:'Very Low GI', color:'#22c55e' } : gi <= 55 ? { label:'Low GI', color:'#84cc16' } : gi <= 70 ? { label:'Medium GI', color:'#f97316' } : { label:'High GI', color:'#ef4444' };
  return <span style={{ padding:'3px 10px', borderRadius:'var(--radius-full)', background:`${level.color}15`, color:level.color, fontSize:'0.75rem', fontWeight:700 }}>{level.label} ({gi})</span>;
};

const BowlBuilderPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [view, setView] = useState('signature'); // 'signature' | 'custom'
  const [selectedBowl, setSelectedBowl] = useState(null);
  const [customIngredients, setCustomIngredients] = useState([]);
  const [bowlSize, setBowlSize] = useState('medium');
  const [activeCategory, setActiveCategory] = useState('all');
  const [showTooltip, setShowTooltip] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiRecommendation, setAiRecommendation] = useState(null);

  const sizeMultipliers = { small: 0.65, medium: 1, large: 1.5 };
  const sizePriceMultipliers = { small: 0.75, medium: 1, large: 1.35 };

  const calcNutrition = () => {
    const base = customIngredients.reduce((acc, ing) => {
      const ratio = (ing.amount || 100) / 100;
      return { calories: acc.calories + (ing.cal || 0) * ratio, protein: acc.protein + (ing.protein || 0) * ratio, fiber: acc.fiber + (ing.fiber || 0) * ratio };
    }, { calories: 0, protein: 0, fiber: 0 });
    const m = sizeMultipliers[bowlSize];
    return { calories: Math.round(base.calories * m), protein: +(base.protein * m).toFixed(1), fiber: +(base.fiber * m).toFixed(1) };
  };

  const avgGI = customIngredients.filter(i => i.gi > 0).length
    ? Math.round(customIngredients.filter(i => i.gi > 0).reduce((a, b) => a + b.gi, 0) / customIngredients.filter(i => i.gi > 0).length)
    : 0;

  const addIngredient = (ing) => {
    if (customIngredients.find(i => i.key === ing.key)) { toast('Already in your bowl!', { icon: '⚠️' }); return; }
    if (customIngredients.length >= 8) { toast.error('Max 8 ingredients per bowl'); return; }
    setCustomIngredients(prev => [...prev, { ...ing }]);
    toast.success(`${ing.emoji} ${ing.name} added!`, { duration: 1500 });
  };

  const removeIngredient = (key) => setCustomIngredients(prev => prev.filter(i => i.key !== key));

  const loadAiRecommendation = async () => {
    setAiLoading(true);
    try {
      const res = await axios.post('/api/bowls/ai-generate');
      setAiRecommendation(res.data.recommendation);
      if (res.data.recommendation?.customIngredients) {
        setCustomIngredients(res.data.recommendation.customIngredients.map(i => ({ ...i, emoji: INGREDIENTS_LIST.find(il => il.key === i.key)?.emoji || '🥗' })));
        setView('custom');
        toast.success('🤖 AI bowl generated for your health profile!');
      }
    } catch { toast.error('Could not load AI recommendation'); }
    finally { setAiLoading(false); }
  };

  const handleAddToCart = () => {
    if (view === 'signature' && !selectedBowl) { toast.error('Please select a bowl first!'); return; }
    if (view === 'custom' && customIngredients.length < 2) { toast.error('Add at least 2 ingredients to build your bowl!'); return; }
    toast.success('Bowl added! Redirecting to subscription...');
    setTimeout(() => navigate('/subscribe'), 1200);
  };

  const filteredIngredients = activeCategory === 'all' ? INGREDIENTS_LIST : INGREDIENTS_LIST.filter(i => i.category === activeCategory);
  const nut = calcNutrition();

  return (
    <div style={{ minHeight:'100vh', background:'var(--bg-muted)' }}>
      <Navbar />
      <div style={{ paddingTop:80 }}>
        {/* Header */}
        <div style={{ background:'white', borderBottom:'1px solid var(--border-light)', padding:'24px 0' }}>
          <div className="container">
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:16 }}>
              <div>
                <h2 style={{ marginBottom:4 }}>Build Your Bowl 🥗</h2>
                <p style={{ color:'var(--text-secondary)', fontSize:'0.9rem' }}>Choose a signature bowl or build your own from scratch.</p>
              </div>
              <div style={{ display:'flex', gap:8 }}>
                <button onClick={() => setView('signature')} className={`btn ${view==='signature' ? 'btn-primary' : 'btn-secondary'}`}>
                  🌟 Signature Bowls
                </button>
                <button onClick={() => setView('custom')} className={`btn ${view==='custom' ? 'btn-primary' : 'btn-secondary'}`}>
                  ✏️ Build Custom
                </button>
                <button onClick={loadAiRecommendation} className="btn btn-secondary" disabled={aiLoading} style={{ borderColor:'var(--primary)', color:'var(--primary)' }}>
                  {aiLoading ? '⏳ Loading...' : '🤖 AI Generate'}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="container" style={{ paddingTop:24, paddingBottom:60 }}>
          {view === 'signature' ? (
            <div>
              {/* AI Recommendation Banner */}
              {aiRecommendation && (
                <div style={{ background:'linear-gradient(135deg, var(--green-50), var(--cream-100))', border:'1px solid var(--green-100)', borderRadius:'var(--radius-lg)', padding:'20px 24px', marginBottom:24, display:'flex', alignItems:'center', gap:16 }}>
                  <div style={{ fontSize:'2rem' }}>🤖</div>
                  <div style={{ flex:1 }}>
                    <div style={{ fontWeight:600, marginBottom:4 }}>AI Recommendation for You</div>
                    <p style={{ fontSize:'0.85rem', color:'var(--text-secondary)' }}>{aiRecommendation.reasoning?.slice(0, 180)}...</p>
                  </div>
                  <button className="btn btn-primary btn-sm" onClick={() => { setView('custom'); if(aiRecommendation.customIngredients) setCustomIngredients(aiRecommendation.customIngredients.map(i=>({...i,emoji:INGREDIENTS_LIST.find(il=>il.key===i.key)?.emoji||'🥗'}))); }}>
                    Use This →
                  </button>
                </div>
              )}

              <div className="grid-4">
                {SIGNATURE_BOWLS.map(bowl => (
                  <div key={bowl.slug} onClick={() => setSelectedBowl(bowl)} style={{ cursor:'pointer', borderRadius:'var(--radius-lg)', border:`2px solid ${selectedBowl?.slug===bowl.slug ? 'var(--primary)' : 'var(--border)'}`, background: selectedBowl?.slug===bowl.slug ? 'var(--green-50)' : 'white', padding:'20px', transition:'all 0.2s', transform: selectedBowl?.slug===bowl.slug ? 'scale(1.02)' : 'scale(1)', boxShadow: selectedBowl?.slug===bowl.slug ? '0 0 0 4px rgba(34,197,94,0.15)' : 'var(--shadow-sm)' }}>
                    <div style={{ display:'flex', justifyContent:'space-between', marginBottom:8 }}>
                      <span style={{ fontSize:'2rem' }}>{bowl.emoji}</span>
                      {selectedBowl?.slug===bowl.slug && <span style={{ width:24,height:24,background:'var(--primary)',borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',color:'white',fontWeight:700,fontSize:'0.85rem' }}>✓</span>}
                    </div>
                    <h5 style={{ fontSize:'0.9rem', marginBottom:4, color: selectedBowl?.slug===bowl.slug ? 'var(--green-700)' : 'var(--text-primary)' }}>{bowl.name}</h5>
                    <p style={{ fontSize:'0.75rem', color:'var(--text-muted)', lineHeight:1.5, marginBottom:12 }}>{bowl.description.slice(0,80)}...</p>
                    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:8 }}>
                      <span style={{ fontWeight:700, color:'var(--green-700)', fontSize:'1.05rem' }}>₹{bowl.price}</span>
                      <GIBadge gi={bowl.nutrition.gi} />
                    </div>
                    <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                      {bowl.tags.slice(0,2).map(t => <span key={t} className="chip chip-green" style={{ fontSize:'0.7rem' }}>{t}</span>)}
                      {bowl.isVegan && <span className="chip chip-green" style={{ fontSize:'0.7rem' }}>Vegan</span>}
                    </div>
                    <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:6, marginTop:12 }}>
                      {[['🔥',bowl.nutrition.calories,'kcal'],['💪',bowl.nutrition.protein,'g protein'],['🌿',bowl.nutrition.fiber,'g fiber']].map(([e,v,u])=>(
                        <div key={u} style={{ textAlign:'center', padding:'6px', background:'var(--bg-muted)', borderRadius:'var(--radius-sm)' }}>
                          <div style={{ fontSize:'0.75rem', fontWeight:700, color:'var(--text-primary)' }}>{v}</div>
                          <div style={{ fontSize:'0.65rem', color:'var(--text-muted)' }}>{u}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {selectedBowl && (
                <div style={{ position:'sticky', bottom:0, background:'white', borderTop:'1px solid var(--border)', padding:'16px 0', marginTop:24 }}>
                  <div className="container" style={{ display:'flex', justifyContent:'space-between', alignItems:'center', gap:16 }}>
                    <div style={{ display:'flex', alignItems:'center', gap:16 }}>
                      <span style={{ fontSize:'1.5rem' }}>{selectedBowl.emoji}</span>
                      <div>
                        <div style={{ fontWeight:600 }}>{selectedBowl.name}</div>
                        <div style={{ fontSize:'0.82rem', color:'var(--text-muted)' }}>{selectedBowl.nutrition.calories} kcal · {selectedBowl.nutrition.protein}g protein</div>
                      </div>
                    </div>
                    <div style={{ display:'flex', gap:8, alignItems:'center' }}>
                      {['small','medium','large'].map(s => (
                        <button key={s} onClick={() => setBowlSize(s)} style={{ padding:'8px 14px', borderRadius:'var(--radius-full)', border:`2px solid ${bowlSize===s ? 'var(--primary)' : 'var(--border)'}`, background: bowlSize===s ? 'var(--green-50)' : 'white', color: bowlSize===s ? 'var(--green-700)' : 'var(--text-secondary)', fontWeight:600, cursor:'pointer', fontSize:'0.82rem', fontFamily:'DM Sans, sans-serif', textTransform:'capitalize', transition:'all 0.2s' }}>
                          {s} — ₹{Math.round(selectedBowl.price * sizePriceMultipliers[s])}
                        </button>
                      ))}
                      <button className="btn btn-primary btn-lg" onClick={handleAddToCart}>
                        Subscribe to This Bowl →
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div style={{ display:'grid', gridTemplateColumns:'1fr 340px', gap:24 }}>
              {/* Ingredient Picker */}
              <div>
                {/* Category Filter */}
                <div style={{ display:'flex', gap:8, marginBottom:20, flexWrap:'wrap' }}>
                  {['all','fruit','nut','sprout','protein'].map(cat => (
                    <button key={cat} onClick={() => setActiveCategory(cat)} style={{ padding:'8px 16px', borderRadius:'var(--radius-full)', border:`2px solid ${activeCategory===cat ? 'var(--primary)' : 'var(--border)'}`, background: activeCategory===cat ? 'var(--green-50)' : 'white', color: activeCategory===cat ? 'var(--green-700)' : 'var(--text-secondary)', fontWeight:600, cursor:'pointer', fontSize:'0.82rem', fontFamily:'DM Sans, sans-serif', textTransform:'capitalize', transition:'all 0.2s' }}>
                      {cat==='all' ? '🥗 All' : cat==='fruit' ? '🍎 Fruits' : cat==='nut' ? '🌰 Nuts' : cat==='sprout' ? '🌱 Sprouts' : '🥚 Protein'}
                    </button>
                  ))}
                </div>

                <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(200px, 1fr))', gap:12 }}>
                  {filteredIngredients.map(ing => {
                    const inBowl = customIngredients.find(i => i.key === ing.key);
                    return (
                      <div key={ing.key} style={{ position:'relative' }}>
                        <div onClick={() => inBowl ? removeIngredient(ing.key) : addIngredient(ing)} style={{ cursor:'pointer', padding:'16px', borderRadius:'var(--radius-md)', border:`2px solid ${inBowl ? 'var(--primary)' : 'var(--border)'}`, background: inBowl ? 'var(--green-50)' : 'white', transition:'all 0.2s', opacity: inBowl ? 1 : 1 }}>
                          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:8 }}>
                            <span style={{ fontSize:'1.6rem' }}>{ing.emoji}</span>
                            {inBowl ? <span style={{ color:'var(--primary)', fontWeight:700, fontSize:'1.1rem' }}>✓</span> : <span style={{ color:'var(--text-muted)', fontSize:'1.1rem' }}>+</span>}
                          </div>
                          <div style={{ fontWeight:600, fontSize:'0.85rem', marginBottom:2, color: inBowl ? 'var(--green-700)' : 'var(--text-primary)' }}>{ing.name}</div>
                          <div style={{ fontSize:'0.75rem', color:'var(--text-muted)', display:'flex', gap:8 }}>
                            <span>{ing.cal} kcal</span>
                            <span>{ing.protein}g pro</span>
                            <span>{ing.fiber}g fiber</span>
                          </div>
                          {ing.gi > 0 && <div style={{ marginTop:6 }}><GIBadge gi={ing.gi} /></div>}
                        </div>
                        {/* Tooltip trigger */}
                        <button onClick={(e) => { e.stopPropagation(); setShowTooltip(showTooltip===ing.key ? null : ing.key); }} style={{ position:'absolute', top:10, right:10, width:18, height:18, borderRadius:'50%', border:'1px solid var(--border)', background:'var(--bg-muted)', cursor:'pointer', fontSize:'0.65rem', fontWeight:700, color:'var(--text-muted)', display:'flex', alignItems:'center', justifyContent:'center', fontFamily:'DM Mono, monospace' }}>?</button>
                        {showTooltip === ing.key && (
                          <div style={{ position:'absolute', top:'100%', left:0, right:0, zIndex:10, background:'var(--charcoal-900)', color:'white', padding:'12px', borderRadius:'var(--radius-md)', fontSize:'0.78rem', lineHeight:1.6, marginTop:4, boxShadow:'var(--shadow-lg)' }}>
                            {ing.whyThis}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Bowl Preview Panel */}
              <div style={{ position:'sticky', top:100 }}>
                <div className="card" style={{ marginBottom:16 }}>
                  <h5 style={{ marginBottom:16 }}>Your Custom Bowl</h5>

                  {customIngredients.length === 0 ? (
                    <div style={{ textAlign:'center', padding:'32px 16px', color:'var(--text-muted)' }}>
                      <div style={{ fontSize:'2.5rem', marginBottom:8 }}>🥣</div>
                      <p style={{ fontSize:'0.85rem' }}>Click ingredients to add them to your bowl</p>
                    </div>
                  ) : (
                    <div style={{ display:'flex', flexDirection:'column', gap:8, marginBottom:16 }}>
                      {customIngredients.map(ing => (
                        <div key={ing.key} style={{ display:'flex', alignItems:'center', gap:10, padding:'10px 12px', background:'var(--bg-muted)', borderRadius:'var(--radius-sm)' }}>
                          <span style={{ fontSize:'1.2rem' }}>{ing.emoji}</span>
                          <div style={{ flex:1 }}>
                            <div style={{ fontSize:'0.85rem', fontWeight:600 }}>{ing.name}</div>
                            <div style={{ fontSize:'0.72rem', color:'var(--text-muted)' }}>{ing.amount}g · {Math.round((ing.cal||0)*ing.amount/100)} kcal</div>
                          </div>
                          <button onClick={() => removeIngredient(ing.key)} style={{ width:22, height:22, borderRadius:'50%', border:'none', background:'#fef2f2', color:'#ef4444', cursor:'pointer', fontSize:'0.75rem', fontWeight:700, display:'flex', alignItems:'center', justifyContent:'center' }}>×</button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Size Selector */}
                  <div style={{ display:'flex', gap:6, marginBottom:16 }}>
                    {['small','medium','large'].map(s => (
                      <button key={s} onClick={() => setBowlSize(s)} style={{ flex:1, padding:'8px 4px', borderRadius:'var(--radius-md)', border:`2px solid ${bowlSize===s ? 'var(--primary)' : 'var(--border)'}`, background: bowlSize===s ? 'var(--green-50)' : 'white', color: bowlSize===s ? 'var(--green-700)' : 'var(--text-secondary)', fontWeight:600, cursor:'pointer', fontSize:'0.78rem', fontFamily:'DM Sans, sans-serif', textTransform:'capitalize', transition:'all 0.2s' }}>
                        {s}
                      </button>
                    ))}
                  </div>

                  {/* Live Nutrition */}
                  <div style={{ background:'linear-gradient(135deg, var(--green-50), var(--cream-50))', borderRadius:'var(--radius-md)', padding:'14px 16px', marginBottom:16 }}>
                    <div style={{ fontSize:'0.78rem', fontWeight:600, color:'var(--text-secondary)', marginBottom:10, textTransform:'uppercase', letterSpacing:'0.05em' }}>Live Nutrition ({bowlSize})</div>
                    <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:8 }}>
                      <NutriPill label="kcal" value={nut.calories} unit="kcal" color="var(--accent)" />
                      <NutriPill label="protein" value={`${nut.protein}g`} unit="protein" color="#6366f1" />
                      <NutriPill label="fiber" value={`${nut.fiber}g`} unit="fiber" color="var(--primary)" />
                    </div>
                    {avgGI > 0 && <div style={{ marginTop:10, textAlign:'center' }}><GIBadge gi={avgGI} /></div>}
                  </div>

                  <button className="btn btn-primary" style={{ width:'100%' }} onClick={handleAddToCart} disabled={customIngredients.length < 2}>
                    {customIngredients.length < 2 ? `Add ${2 - customIngredients.length} more ingredient${2-customIngredients.length!==1?'s':''}` : 'Subscribe to This Bowl →'}
                  </button>
                </div>

                {aiRecommendation?.alternativeSwaps?.length > 0 && (
                  <div className="card">
                    <h6 style={{ marginBottom:12, fontSize:'0.85rem' }}>🔄 Suggested Swaps</h6>
                    {aiRecommendation.alternativeSwaps.slice(0,3).map(swap => (
                      <div key={swap.key} onClick={() => addIngredient({ ...swap, emoji: INGREDIENTS_LIST.find(i=>i.key===swap.key)?.emoji||'🥗', cal: swap.nutrition?.calories||50, protein:swap.nutrition?.protein||1, fiber:swap.nutrition?.fiber||1, gi:35, category:'fruit', amount:100 })} style={{ display:'flex', alignItems:'center', gap:10, padding:'10px', borderRadius:'var(--radius-sm)', cursor:'pointer', marginBottom:8, border:'1px solid var(--border)', transition:'background 0.2s' }} onMouseEnter={e=>e.currentTarget.style.background='var(--green-50)'} onMouseLeave={e=>e.currentTarget.style.background='white'}>
                        <span style={{ fontSize:'1.1rem' }}>🔄</span>
                        <div style={{ flex:1 }}>
                          <div style={{ fontSize:'0.82rem', fontWeight:600 }}>{swap.name}</div>
                          <div style={{ fontSize:'0.72rem', color:'var(--text-muted)' }}>{swap.reason?.slice(0,60)}...</div>
                        </div>
                        <span style={{ color:'var(--primary)', fontWeight:700 }}>+</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BowlBuilderPage;
