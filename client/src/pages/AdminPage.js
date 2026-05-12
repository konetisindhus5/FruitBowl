import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Navbar from '../components/layout/Navbar';
import { BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, Legend } from 'recharts';

const CONDITION_COLORS = { pcos_pcod:'#ec4899', diabetes:'#f97316', obesity:'#8b5cf6', thyroid_hypo:'#3b82f6', heart_disease:'#ef4444' };
const PLAN_COLORS = { trial_weekly:'#22c55e', monthly:'#f97316', corporate:'#6366f1' };

const KPICard = ({ icon, label, value, sub, color = 'var(--primary)', delta }) => (
  <div className="card">
    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:10 }}>
      <div style={{ fontSize:'1.6rem' }}>{icon}</div>
      {delta !== undefined && <span style={{ fontSize:'0.75rem', fontWeight:700, padding:'3px 8px', borderRadius:'var(--radius-full)', background: delta >= 0 ? 'var(--green-50)' : '#fef2f2', color: delta >= 0 ? 'var(--green-700)' : '#ef4444' }}>{delta >= 0 ? '↑' : '↓'} {Math.abs(delta)}%</span>}
    </div>
    <div style={{ fontSize:'1.9rem', fontWeight:700, fontFamily:'Playfair Display, serif', color, lineHeight:1.1, marginBottom:4 }}>{value}</div>
    <div style={{ fontSize:'0.88rem', fontWeight:600, color:'var(--text-primary)', marginBottom:2 }}>{label}</div>
    {sub && <div style={{ fontSize:'0.76rem', color:'var(--text-muted)' }}>{sub}</div>}
  </div>
);

const AdminPage = () => {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    Promise.allSettled([
      axios.get('/api/admin/stats'),
      axios.get('/api/admin/users'),
      axios.get('/api/admin/orders'),
    ]).then(([s, u, o]) => {
      if (s.status === 'fulfilled') setStats(s.value.data.stats);
      if (u.status === 'fulfilled') setUsers(u.value.data.users || []);
      if (o.status === 'fulfilled') setOrders(o.value.data.orders || []);
    }).finally(() => setLoading(false));
  }, []);

  const weeklyData = (stats?.weeklyRevenue || [42000, 51000, 48000, 63000, 57000, 44000, 71000]).map((r, i) => ({
    day:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][i], revenue:r
  }));

  const subData = stats ? [
    { name:'7-Day Trial', value:stats.subscriptionBreakdown?.trial_weekly || 67, color:PLAN_COLORS.trial_weekly },
    { name:'Monthly', value:stats.subscriptionBreakdown?.monthly || 148, color:PLAN_COLORS.monthly },
    { name:'Corporate', value:stats.subscriptionBreakdown?.corporate || 12, color:PLAN_COLORS.corporate },
  ] : [];

  if (loading) return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', flexDirection:'column', gap:16 }}>
      <div className="spinner" /><p style={{ color:'var(--text-secondary)' }}>Loading admin data...</p>
    </div>
  );

  return (
    <div style={{ minHeight:'100vh', background:'var(--bg-muted)' }}>
      <Navbar />
      <div style={{ paddingTop:88 }}>
        {/* Header */}
        <div style={{ background:'linear-gradient(135deg, #1e1b4b, #312e81)', padding:'28px 0' }}>
          <div className="container">
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:16 }}>
              <div>
                <div className="chip" style={{ background:'rgba(255,255,255,0.2)', color:'white', marginBottom:8 }}>⚙️ Admin Panel</div>
                <h2 style={{ color:'white', marginBottom:4 }}>FruityHealth Dashboard</h2>
                <p style={{ color:'rgba(255,255,255,0.6)', fontSize:'0.9rem' }}>Hyderabad Operations · {new Date().toLocaleDateString('en-IN', { weekday:'long', year:'numeric', month:'long', day:'numeric' })}</p>
              </div>
              <div style={{ display:'flex', gap:10 }}>
                {[
                  { label:'MRR', value:`₹${((stats?.mrr||472611)/1000).toFixed(0)}K`, color:'#22c55e' },
                  { label:'Users', value:stats?.totalUsers||247, color:'#f97316' },
                  { label:'Orders Today', value:stats?.todayOrders||143, color:'#6366f1' },
                ].map(k => (
                  <div key={k.label} style={{ padding:'12px 20px', background:'rgba(255,255,255,0.1)', borderRadius:'var(--radius-md)', textAlign:'center', border:'1px solid rgba(255,255,255,0.15)' }}>
                    <div style={{ fontSize:'1.4rem', fontWeight:700, color:k.color, fontFamily:'Playfair Display, serif' }}>{k.value}</div>
                    <div style={{ fontSize:'0.72rem', color:'rgba(255,255,255,0.6)', textTransform:'uppercase', letterSpacing:'0.05em' }}>{k.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ background:'white', borderBottom:'1px solid var(--border-light)', position:'sticky', top:68, zIndex:100 }}>
          <div className="container">
            <div style={{ display:'flex', gap:0 }}>
              {['overview','users','orders','analytics'].map(tab => (
                <button key={tab} onClick={() => setActiveTab(tab)} style={{ padding:'16px 24px', border:'none', background:'none', cursor:'pointer', fontFamily:'DM Sans, sans-serif', fontWeight:600, fontSize:'0.88rem', color: activeTab===tab ? 'var(--primary)' : 'var(--text-secondary)', borderBottom:`2px solid ${activeTab===tab ? 'var(--primary)' : 'transparent'}`, textTransform:'capitalize', transition:'all 0.2s' }}>
                  {tab === 'overview' ? '📊 Overview' : tab === 'users' ? '👥 Users' : tab === 'orders' ? '📦 Orders' : '📈 Analytics'}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="container" style={{ paddingTop:28, paddingBottom:60 }}>

          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <div>
              <div className="grid-4" style={{ marginBottom:24 }}>
                <KPICard icon="👥" label="Total Users" value={stats?.totalUsers||247} sub="Registered customers" delta={18} />
                <KPICard icon="🌟" label="Active Subscriptions" value={stats?.activeSubscriptions||189} sub={`${Math.round((stats?.activeSubscriptions||189)/(stats?.totalUsers||247)*100)}% of users`} delta={12} color="var(--accent)" />
                <KPICard icon="💰" label="Monthly Revenue" value={`₹${((stats?.mrr||472611)/1000).toFixed(0)}K`} sub="MRR this month" delta={8} color="#6366f1" />
                <KPICard icon="🚚" label="Delivery Success" value={`${stats?.deliverySuccessRate||97.3}%`} sub="On-time rate" delta={2} color="#06b6d4" />
              </div>

              <div style={{ display:'grid', gridTemplateColumns:'2fr 1fr', gap:24, marginBottom:24 }}>
                {/* Revenue Chart */}
                <div className="card">
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
                    <div>
                      <h4 style={{ marginBottom:2 }}>Weekly Revenue</h4>
                      <p style={{ fontSize:'0.82rem', color:'var(--text-muted)' }}>This week's performance</p>
                    </div>
                    <span style={{ background:'var(--green-50)', color:'var(--green-700)', padding:'4px 12px', borderRadius:'var(--radius-full)', fontSize:'0.8rem', fontWeight:600 }}>↑ 8% vs last week</span>
                  </div>
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={weeklyData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border-light)" />
                      <XAxis dataKey="day" tick={{ fontSize:11, fill:'var(--text-muted)' }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize:11, fill:'var(--text-muted)' }} tickFormatter={v => `₹${(v/1000).toFixed(0)}K`} axisLine={false} tickLine={false} />
                      <Tooltip formatter={v => [`₹${v.toLocaleString()}`, 'Revenue']} contentStyle={{ borderRadius:8, border:'none', boxShadow:'var(--shadow-md)', fontFamily:'DM Sans' }} />
                      <Bar dataKey="revenue" fill="var(--primary)" radius={[6,6,0,0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                {/* Subscription Breakdown */}
                <div className="card">
                  <h4 style={{ marginBottom:4 }}>Plan Distribution</h4>
                  <p style={{ fontSize:'0.82rem', color:'var(--text-muted)', marginBottom:20 }}>Active subscriptions by plan</p>
                  <ResponsiveContainer width="100%" height={160}>
                    <PieChart>
                      <Pie data={subData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} dataKey="value">
                        {subData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                      </Pie>
                      <Tooltip formatter={(v, n) => [v, n]} contentStyle={{ borderRadius:8, fontFamily:'DM Sans', fontSize:12 }} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div style={{ display:'flex', flexDirection:'column', gap:8, marginTop:8 }}>
                    {subData.map(s => (
                      <div key={s.name} style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                        <div style={{ display:'flex', alignItems:'center', gap:6 }}>
                          <div style={{ width:10, height:10, borderRadius:'50%', background:s.color }} />
                          <span style={{ fontSize:'0.8rem', color:'var(--text-secondary)' }}>{s.name}</span>
                        </div>
                        <span style={{ fontSize:'0.85rem', fontWeight:700, color:'var(--text-primary)' }}>{s.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Top Conditions & Bowls */}
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:24 }}>
                <div className="card">
                  <h4 style={{ marginBottom:20 }}>Top Health Conditions</h4>
                  {(stats?.popularConditions||[]).map((c, i) => (
                    <div key={c.condition} style={{ marginBottom:14 }}>
                      <div style={{ display:'flex', justifyContent:'space-between', marginBottom:5 }}>
                        <span style={{ fontSize:'0.85rem', fontWeight:500, textTransform:'capitalize', color:'var(--text-secondary)' }}>{c.condition.replace(/_/g,' ')}</span>
                        <span style={{ fontSize:'0.85rem', fontWeight:700, color:'var(--text-primary)' }}>{c.count} users</span>
                      </div>
                      <div style={{ height:6, borderRadius:'var(--radius-full)', background:'var(--border)' }}>
                        <div style={{ height:'100%', width:`${(c.count/100)*100}%`, background:Object.values(CONDITION_COLORS)[i], borderRadius:'var(--radius-full)', transition:'width 0.8s ease' }} />
                      </div>
                    </div>
                  ))}
                </div>
                <div className="card">
                  <h4 style={{ marginBottom:20 }}>Most Popular Bowls</h4>
                  {(stats?.popularBowls||[]).map((b, i) => (
                    <div key={b.name} style={{ display:'flex', alignItems:'center', gap:14, marginBottom:16 }}>
                      <div style={{ width:28, height:28, borderRadius:'50%', background: i===0 ? '#fbbf24' : i===1 ? '#9ca3af' : i===2 ? '#d97706' : 'var(--border)', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:700, fontSize:'0.8rem', color: i<3?'white':'var(--text-muted)', flexShrink:0, fontFamily:'DM Mono, monospace' }}>{i+1}</div>
                      <div style={{ flex:1 }}>
                        <div style={{ fontSize:'0.88rem', fontWeight:600, marginBottom:3 }}>{b.name}</div>
                        <div style={{ height:4, borderRadius:'var(--radius-full)', background:'var(--border)' }}>
                          <div style={{ height:'100%', width:`${(b.orders/1000)*100}%`, background:'var(--primary)', borderRadius:'var(--radius-full)' }} />
                        </div>
                      </div>
                      <span style={{ fontSize:'0.82rem', color:'var(--text-muted)', flexShrink:0 }}>{b.orders} orders</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* USERS TAB */}
          {activeTab === 'users' && (
            <div className="card" style={{ padding:0, overflow:'hidden' }}>
              <div style={{ padding:'20px 24px', borderBottom:'1px solid var(--border-light)', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                <h4>All Users ({users.length})</h4>
              </div>
              <div style={{ overflowX:'auto' }}>
                <table style={{ width:'100%', borderCollapse:'collapse', fontSize:'0.88rem' }}>
                  <thead>
                    <tr style={{ background:'var(--bg-muted)' }}>
                      {['Name','Email','Conditions','Plan','Status','Joined'].map(h => (
                        <th key={h} style={{ textAlign:'left', padding:'12px 20px', fontWeight:600, color:'var(--text-secondary)', fontSize:'0.8rem', textTransform:'uppercase', letterSpacing:'0.04em', borderBottom:'1px solid var(--border)' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u, i) => (
                      <tr key={u.id||i} style={{ borderBottom:'1px solid var(--border-light)' }} onMouseEnter={e=>e.currentTarget.style.background='var(--cream-50)'} onMouseLeave={e=>e.currentTarget.style.background='white'}>
                        <td style={{ padding:'14px 20px', fontWeight:600 }}>
                          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                            <div style={{ width:32, height:32, borderRadius:'50%', background:'linear-gradient(135deg, var(--primary), var(--green-400))', color:'white', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:700, fontSize:'0.85rem', flexShrink:0, fontFamily:'DM Sans' }}>{u.name?.charAt(0)?.toUpperCase()}</div>
                            {u.name}
                          </div>
                        </td>
                        <td style={{ padding:'14px 20px', color:'var(--text-secondary)' }}>{u.email}</td>
                        <td style={{ padding:'14px 20px' }}>
                          <div style={{ display:'flex', gap:4, flexWrap:'wrap' }}>
                            {(u.conditions||u.healthConditions||[]).slice(0,2).map(c => (
                              <span key={c} style={{ padding:'2px 8px', borderRadius:'var(--radius-full)', background:'var(--green-50)', color:'var(--green-700)', fontSize:'0.72rem', fontWeight:600 }}>{c.replace(/_/g,' ')}</span>
                            ))}
                          </div>
                        </td>
                        <td style={{ padding:'14px 20px' }}>
                          {u.plan ? <span style={{ padding:'4px 10px', borderRadius:'var(--radius-full)', background: u.plan==='monthly' ? '#fff7ed' : u.plan==='corporate' ? '#f5f3ff' : 'var(--green-50)', color: u.plan==='monthly' ? 'var(--accent)' : u.plan==='corporate' ? '#6d28d9' : 'var(--green-700)', fontSize:'0.78rem', fontWeight:600 }}>{u.plan}</span> : <span style={{ color:'var(--text-muted)', fontSize:'0.8rem' }}>—</span>}
                        </td>
                        <td style={{ padding:'14px 20px' }}>
                          <span style={{ padding:'4px 10px', borderRadius:'var(--radius-full)', background:'var(--green-50)', color:'var(--green-700)', fontSize:'0.78rem', fontWeight:600 }}>● Active</span>
                        </td>
                        <td style={{ padding:'14px 20px', color:'var(--text-muted)', fontSize:'0.8rem' }}>
                          {u.joinedAt ? new Date(u.joinedAt).toLocaleDateString('en-IN') : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ORDERS TAB */}
          {activeTab === 'orders' && (
            <div className="card" style={{ padding:0, overflow:'hidden' }}>
              <div style={{ padding:'20px 24px', borderBottom:'1px solid var(--border-light)' }}>
                <h4>Recent Orders</h4>
              </div>
              <div style={{ overflowX:'auto' }}>
                <table style={{ width:'100%', borderCollapse:'collapse', fontSize:'0.88rem' }}>
                  <thead>
                    <tr style={{ background:'var(--bg-muted)' }}>
                      {['Order #','Bowl','Status','Date','Amount','Rating'].map(h => (
                        <th key={h} style={{ textAlign:'left', padding:'12px 20px', fontWeight:600, color:'var(--text-secondary)', fontSize:'0.8rem', textTransform:'uppercase', letterSpacing:'0.04em', borderBottom:'1px solid var(--border)' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((o, i) => {
                      const s = { out_for_delivery:{c:'#f97316',b:'#fff7ed',l:'In Transit'}, delivered:{c:'#22c55e',b:'#f0fdf4',l:'Delivered'}, scheduled:{c:'#6b7280',b:'#f9fafb',l:'Scheduled'} }[o.status] || {c:'#6b7280',b:'#f9fafb',l:o.status};
                      return (
                        <tr key={o.id||i} style={{ borderBottom:'1px solid var(--border-light)' }} onMouseEnter={e=>e.currentTarget.style.background='var(--cream-50)'} onMouseLeave={e=>e.currentTarget.style.background='white'}>
                          <td style={{ padding:'14px 20px', fontWeight:600, fontFamily:'DM Mono, monospace', color:'var(--green-700)' }}>{o.orderNumber}</td>
                          <td style={{ padding:'14px 20px' }}>{o.bowl?.name||'Fruit Bowl'}</td>
                          <td style={{ padding:'14px 20px' }}><span style={{ padding:'4px 10px', borderRadius:'var(--radius-full)', background:s.b, color:s.c, fontSize:'0.78rem', fontWeight:600 }}>{s.l}</span></td>
                          <td style={{ padding:'14px 20px', color:'var(--text-muted)', fontSize:'0.82rem' }}>{new Date(o.scheduledDate||o.createdAt).toLocaleDateString('en-IN')}</td>
                          <td style={{ padding:'14px 20px', fontWeight:700, color:'var(--green-700)' }}>₹{o.payment?.amount||'—'}</td>
                          <td style={{ padding:'14px 20px', color:'#fbbf24' }}>{o.rating ? '★'.repeat(o.rating) : <span style={{ color:'var(--text-muted)', fontSize:'0.8rem' }}>Not rated</span>}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ANALYTICS TAB */}
          {activeTab === 'analytics' && (
            <div style={{ display:'grid', gridTemplateColumns:'1fr', gap:24 }}>
              <div className="card">
                <h4 style={{ marginBottom:4 }}>Business Metrics</h4>
                <p style={{ fontSize:'0.82rem', color:'var(--text-muted)', marginBottom:20 }}>Key performance indicators</p>
                <div className="grid-4">
                  {[
                    { label:'Avg Health Score', value:`${stats?.avgHealthScore||84.6}`, unit:'/100', color:'var(--primary)' },
                    { label:'Churn Rate', value:`${stats?.churnRate||4.2}`, unit:'%', color:'#ef4444' },
                    { label:'Delivery Success', value:`${stats?.deliverySuccessRate||97.3}`, unit:'%', color:'var(--primary)' },
                    { label:'Revenue This Month', value:`₹${((stats?.revenueThisMonth||534200)/1000).toFixed(0)}K`, unit:'', color:'#6366f1' },
                  ].map(m => (
                    <div key={m.label} style={{ textAlign:'center', padding:'20px 12px', background:'var(--bg-muted)', borderRadius:'var(--radius-md)' }}>
                      <div style={{ fontSize:'2rem', fontWeight:700, fontFamily:'Playfair Display, serif', color:m.color }}>{m.value}<span style={{ fontSize:'1rem' }}>{m.unit}</span></div>
                      <div style={{ fontSize:'0.78rem', color:'var(--text-muted)', marginTop:4 }}>{m.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminPage;
