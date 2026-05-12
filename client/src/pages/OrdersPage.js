import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import toast from 'react-hot-toast';

const STATUS_MAP = {
  scheduled: { label:'Scheduled', color:'#6b7280', bg:'#f9fafb', icon:'📅', step:0 },
  preparing: { label:'Preparing', color:'#6366f1', bg:'#f5f3ff', icon:'👨‍🍳', step:1 },
  out_for_delivery: { label:'Out for Delivery', color:'#f97316', bg:'#fff7ed', icon:'🚚', step:2 },
  delivered: { label:'Delivered', color:'#22c55e', bg:'#f0fdf4', icon:'✅', step:3 },
  cancelled: { label:'Cancelled', color:'#ef4444', bg:'#fef2f2', icon:'❌', step:-1 },
};

const TRACKING_STEPS = [
  { label:'Order Confirmed', icon:'📋' },
  { label:'Being Prepared', icon:'👨‍🍳' },
  { label:'Out for Delivery', icon:'🚚' },
  { label:'Delivered', icon:'🏠' },
];

const RatingModal = ({ order, onRate, onClose }) => {
  const [rating, setRating] = useState(order.rating || 0);
  const [review, setReview] = useState(order.review || '');
  const [hover, setHover] = useState(0);

  return (
    <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.5)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:9999, padding:16 }}>
      <div style={{ background:'white', borderRadius:'var(--radius-xl)', padding:32, width:'100%', maxWidth:420, animation:'fadeInUp 0.3s ease' }}>
        <div style={{ display:'flex', justifyContent:'space-between', marginBottom:20 }}>
          <h4>Rate Your Bowl</h4>
          <button onClick={onClose} style={{ width:32, height:32, borderRadius:'50%', border:'none', background:'var(--bg-muted)', cursor:'pointer', fontSize:'1rem', fontWeight:700 }}>×</button>
        </div>
        <div style={{ fontSize:'1.5rem', fontWeight:600, marginBottom:16, color:'var(--text-secondary)' }}>{order.bowl?.name}</div>
        
        {/* Stars */}
        <div style={{ display:'flex', gap:8, marginBottom:20, justifyContent:'center' }}>
          {[1,2,3,4,5].map(s => (
            <button key={s} onMouseEnter={() => setHover(s)} onMouseLeave={() => setHover(0)} onClick={() => setRating(s)} style={{ fontSize:'2rem', background:'none', border:'none', cursor:'pointer', color: (hover||rating) >= s ? '#fbbf24' : '#d1d5db', transition:'transform 0.1s', transform: hover>=s ? 'scale(1.2)' : 'scale(1)' }}>★</button>
          ))}
        </div>

        <textarea className="form-input" placeholder="Tell us about your experience (optional)..." value={review} onChange={e => setReview(e.target.value)} style={{ width:'100%', minHeight:80, resize:'vertical', marginBottom:20 }} />

        <button className="btn btn-primary" style={{ width:'100%' }} onClick={() => { if(!rating){ toast.error('Please give a star rating'); return; } onRate(rating, review); }}>
          Submit Review ★
        </button>
      </div>
    </div>
  );
};

const OrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrder, setExpandedOrder] = useState(null);
  const [ratingOrder, setRatingOrder] = useState(null);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    axios.get('/api/orders/my').then(res => {
      setOrders(res.data.orders || []);
    }).catch(()=>{}).finally(()=>setLoading(false));
  }, []);

  const handleRate = async (orderId, rating, review) => {
    try {
      await axios.put(`/api/orders/${orderId}/rate`, { rating, review });
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, rating, review } : o));
      toast.success('Thanks for your feedback! ⭐');
    } catch { toast.error('Could not submit rating'); }
    setRatingOrder(null);
  };

  const filteredOrders = filter === 'all' ? orders : orders.filter(o => o.status === filter);

  if (loading) return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', flexDirection:'column', gap:16 }}>
      <div className="spinner" /><p style={{ color:'var(--text-secondary)' }}>Loading orders...</p>
    </div>
  );

  return (
    <div style={{ minHeight:'100vh', background:'var(--bg-muted)' }}>
      <Navbar />
      <div style={{ paddingTop:88 }}>
        <div style={{ background:'white', borderBottom:'1px solid var(--border-light)', padding:'24px 0' }}>
          <div className="container">
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:16 }}>
              <div>
                <h2 style={{ marginBottom:4 }}>My Orders 📦</h2>
                <p style={{ color:'var(--text-secondary)', fontSize:'0.9rem' }}>{orders.length} total orders · Delivery history and tracking</p>
              </div>
              <Link to="/subscribe" className="btn btn-primary">+ New Subscription</Link>
            </div>
          </div>
        </div>

        <div className="container" style={{ paddingTop:24, paddingBottom:60 }}>
          {/* Stats */}
          <div className="grid-4" style={{ marginBottom:24 }}>
            {[
              { icon:'📦', label:'Total Orders', value:orders.length },
              { icon:'✅', label:'Delivered', value:orders.filter(o=>o.status==='delivered').length },
              { icon:'🚚', label:'In Transit', value:orders.filter(o=>o.status==='out_for_delivery').length },
              { icon:'⭐', label:'Avg Rating', value: orders.filter(o=>o.rating).length ? (orders.filter(o=>o.rating).reduce((a,b)=>a+b.rating,0)/orders.filter(o=>o.rating).length).toFixed(1) : '—' },
            ].map(s => (
              <div key={s.label} className="card" style={{ textAlign:'center' }}>
                <div style={{ fontSize:'1.8rem', marginBottom:6 }}>{s.icon}</div>
                <div style={{ fontSize:'1.6rem', fontWeight:700, fontFamily:'Playfair Display, serif', color:'var(--green-600)' }}>{s.value}</div>
                <div style={{ fontSize:'0.82rem', color:'var(--text-muted)', marginTop:4 }}>{s.label}</div>
              </div>
            ))}
          </div>

          {/* Filters */}
          <div style={{ display:'flex', gap:8, marginBottom:20, flexWrap:'wrap' }}>
            {['all','out_for_delivery','delivered','scheduled','cancelled'].map(f => (
              <button key={f} onClick={() => setFilter(f)} style={{ padding:'8px 16px', borderRadius:'var(--radius-full)', border:`2px solid ${filter===f ? 'var(--primary)' : 'var(--border)'}`, background: filter===f ? 'var(--green-50)' : 'white', color: filter===f ? 'var(--green-700)' : 'var(--text-secondary)', fontWeight:600, cursor:'pointer', fontSize:'0.82rem', fontFamily:'DM Sans, sans-serif', textTransform:'capitalize', transition:'all 0.2s' }}>
                {f === 'all' ? '📋 All Orders' : f === 'out_for_delivery' ? '🚚 In Transit' : f === 'delivered' ? '✅ Delivered' : f === 'scheduled' ? '📅 Scheduled' : '❌ Cancelled'}
                {f !== 'all' && <span style={{ marginLeft:6, background:'rgba(0,0,0,0.08)', padding:'2px 6px', borderRadius:'var(--radius-full)', fontSize:'0.72rem' }}>{orders.filter(o=>o.status===f).length}</span>}
              </button>
            ))}
          </div>

          {filteredOrders.length === 0 ? (
            <div style={{ textAlign:'center', padding:'60px 20px', background:'white', borderRadius:'var(--radius-xl)' }}>
              <div style={{ fontSize:'3rem', marginBottom:16 }}>📦</div>
              <h4 style={{ marginBottom:8 }}>No orders {filter !== 'all' ? `with status "${filter}"` : 'yet'}</h4>
              <p style={{ color:'var(--text-secondary)', marginBottom:20 }}>Subscribe to start receiving your personalized wellness bowls!</p>
              <Link to="/subscribe" className="btn btn-primary">Subscribe Now →</Link>
            </div>
          ) : (
            <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
              {filteredOrders.map(order => {
                const statusInfo = STATUS_MAP[order.status] || STATUS_MAP.scheduled;
                const isExpanded = expandedOrder === order.id;
                return (
                  <div key={order.id} className="card" style={{ padding:0, overflow:'hidden' }}>
                    {/* Order Header */}
                    <div style={{ padding:'20px 24px', display:'flex', alignItems:'center', gap:16, cursor:'pointer' }} onClick={() => setExpandedOrder(isExpanded ? null : order.id)}>
                      <div style={{ fontSize:'2rem' }}>🥗</div>
                      <div style={{ flex:1 }}>
                        <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:4 }}>
                          <span style={{ fontWeight:700 }}>{order.bowl?.name || 'Fruit Bowl'}</span>
                          <span style={{ padding:'3px 10px', borderRadius:'var(--radius-full)', background:statusInfo.bg, color:statusInfo.color, fontSize:'0.75rem', fontWeight:700 }}>{statusInfo.icon} {statusInfo.label}</span>
                        </div>
                        <div style={{ fontSize:'0.82rem', color:'var(--text-muted)', display:'flex', gap:16, flexWrap:'wrap' }}>
                          <span>#{order.orderNumber}</span>
                          <span>{new Date(order.scheduledDate).toLocaleDateString('en-IN', { weekday:'short', month:'short', day:'numeric' })}</span>
                          {order.bowl?.size && <span>{order.bowl.size} size</span>}
                          <span>₹{order.payment?.amount}</span>
                        </div>
                      </div>
                      <div style={{ display:'flex', gap:8, alignItems:'center' }}>
                        {order.rating && <span style={{ color:'#fbbf24', fontSize:'0.9rem' }}>{'★'.repeat(order.rating)}</span>}
                        {order.status === 'delivered' && !order.rating && (
                          <button className="btn btn-secondary btn-sm" onClick={e => { e.stopPropagation(); setRatingOrder(order); }}>
                            ⭐ Rate
                          </button>
                        )}
                        <span style={{ color:'var(--text-muted)', transition:'transform 0.2s', transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)' }}>▼</span>
                      </div>
                    </div>

                    {/* Expanded: Tracking Timeline */}
                    {isExpanded && (
                      <div style={{ padding:'0 24px 24px', borderTop:'1px solid var(--border-light)' }}>
                        {/* Tracking */}
                        <div style={{ paddingTop:20, marginBottom:20 }}>
                          <div style={{ fontSize:'0.85rem', fontWeight:600, color:'var(--text-secondary)', marginBottom:16, textTransform:'uppercase', letterSpacing:'0.05em' }}>Delivery Tracking</div>
                          <div style={{ display:'flex', alignItems:'flex-start', gap:0 }}>
                            {TRACKING_STEPS.map((ts, i) => {
                              const done = statusInfo.step >= i;
                              const current = statusInfo.step === i;
                              return (
                                <div key={i} style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', gap:8, position:'relative' }}>
                                  {i < TRACKING_STEPS.length-1 && (
                                    <div style={{ position:'absolute', top:16, left:'50%', right:'-50%', height:2, background: done ? 'var(--primary)' : 'var(--border)', zIndex:0 }} />
                                  )}
                                  <div style={{ width:32, height:32, borderRadius:'50%', background: done ? 'var(--primary)' : 'var(--bg-muted)', border:`2px solid ${done ? 'var(--primary)' : 'var(--border)'}`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:'0.9rem', zIndex:1, transition:'all 0.3s', boxShadow: current ? '0 0 0 4px rgba(34,197,94,0.2)' : 'none' }}>
                                    {done ? '✓' : ts.icon}
                                  </div>
                                  <div style={{ fontSize:'0.72rem', color: done ? 'var(--green-700)' : 'var(--text-muted)', fontWeight: done ? 600 : 400, textAlign:'center' }}>{ts.label}</div>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* Nutrition if available */}
                        {order.nutrition && (
                          <div style={{ display:'flex', gap:16, padding:'12px 16px', background:'var(--bg-muted)', borderRadius:'var(--radius-md)' }}>
                            <div style={{ fontSize:'0.82rem', color:'var(--text-secondary)', fontWeight:600 }}>Nutrition:</div>
                            {[['🔥',order.nutrition.calories,'kcal'],['💪',order.nutrition.protein,'g protein'],['🌿',order.nutrition.fiber,'g fiber']].map(([e,v,u])=>(
                              <span key={u} style={{ fontSize:'0.82rem', color:'var(--text-secondary)' }}>{e} {v}{u}</span>
                            ))}
                          </div>
                        )}

                        {order.review && (
                          <div style={{ marginTop:12, padding:'12px 16px', background:'#fff7ed', borderRadius:'var(--radius-md)', fontSize:'0.85rem', color:'var(--text-secondary)', fontStyle:'italic' }}>
                            <span style={{ color:'#fbbf24' }}>{'★'.repeat(order.rating)}</span> "{order.review}"
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {ratingOrder && (
        <RatingModal order={ratingOrder} onRate={(r, rev) => handleRate(ratingOrder.id, r, rev)} onClose={() => setRatingOrder(null)} />
      )}
    </div>
  );
};

export default OrdersPage;
