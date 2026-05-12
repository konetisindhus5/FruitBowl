import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/layout/Navbar';
import { RadialBarChart, RadialBar, ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const mockWeeklyData = DAYS.map((day, i) => ({
  day,
  calories: 280 + Math.round(Math.random() * 120),
  protein: 10 + Math.round(Math.random() * 8),
  fiber: 12 + Math.round(Math.random() * 6),
}));

const StatCard = ({ icon, label, value, sub, color = 'var(--primary)', trend }) => (
  <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
      <div style={{ fontSize: '1.8rem' }}>{icon}</div>
      {trend && <span style={{ fontSize: '0.75rem', fontWeight: 600, color: trend > 0 ? 'var(--primary)' : '#ef4444', background: trend > 0 ? 'var(--green-50)' : '#fef2f2', padding: '2px 8px', borderRadius: 'var(--radius-full)' }}>{trend > 0 ? '↑' : '↓'} {Math.abs(trend)}%</span>}
    </div>
    <div style={{ fontSize: '1.8rem', fontWeight: 700, fontFamily: 'Playfair Display, serif', color }}>{value}</div>
    <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>{label}</div>
    {sub && <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{sub}</div>}
  </div>
);

const NutriBar = ({ label, value, max, color, unit }) => (
  <div style={{ marginBottom: 14 }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
      <span style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-secondary)' }}>{label}</span>
      <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)' }}>{value}{unit}</span>
    </div>
    <div className="progress-bar">
      <div className="progress-fill" style={{ width: `${Math.min((value / max) * 100, 100)}%`, background: color || 'linear-gradient(90deg, var(--primary), var(--green-400))' }} />
    </div>
  </div>
);

const DashboardPage = () => {
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [aiProfile, setAiProfile] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [dashRes, aiRes, ordersRes] = await Promise.allSettled([
          axios.get('/api/users/dashboard'),
          axios.get('/api/users/ai-profile'),
          axios.get('/api/orders/my'),
        ]);
        if (dashRes.status === 'fulfilled') setDashboard(dashRes.value.data.dashboard);
        if (aiRes.status === 'fulfilled') setAiProfile(aiRes.value.data.aiProfile);
        if (ordersRes.status === 'fulfilled') setOrders(ordersRes.value.data.orders || []);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  const healthScore = dashboard?.healthScore || 78;
  const streak = dashboard?.streak || 3;
  const todayBowl = dashboard?.todaysBowl || { name: 'Hyderabadi Health Bowl', nutrition: { calories: 312, protein: 8.2, fiber: 15.5 }, deliveryStatus: 'out_for_delivery', eta: '8:45 AM' };

  const statusMap = {
    out_for_delivery: { label: '🚚 Out for Delivery', color: '#f97316', bg: '#fff7ed' },
    delivered: { label: '✅ Delivered', color: '#22c55e', bg: '#f0fdf4' },
    preparing: { label: '👨‍🍳 Preparing', color: '#6366f1', bg: '#f5f3ff' },
    scheduled: { label: '📅 Scheduled', color: '#6b7280', bg: '#f9fafb' },
  };

  const statusInfo = statusMap[todayBowl.deliveryStatus] || statusMap.scheduled;

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16 }}>
      <div style={{ fontSize: '3rem' }}>🥗</div>
      <div className="spinner" />
      <p style={{ color: 'var(--text-secondary)' }}>Loading your dashboard...</p>
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-muted)' }}>
      <Navbar />
      <div style={{ paddingTop: 88 }}>
        {/* Top Header */}
        <div style={{ background: 'linear-gradient(135deg, var(--green-700), var(--green-600))', padding: '32px 0 80px' }}>
          <div className="container">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
              <div>
                <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.9rem', marginBottom: 4 }}>Good morning 🌅</p>
                <h2 style={{ color: 'white', fontSize: '1.8rem', marginBottom: 8 }}>{user?.name?.split(' ')[0] || 'Friend'} !</h2>
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                  {user?.healthConditions?.filter(c => c !== 'none').slice(0, 3).map(c => (
                    <span key={c} style={{ background: 'rgba(255,255,255,0.2)', color: 'white', padding: '4px 12px', borderRadius: 'var(--radius-full)', fontSize: '0.78rem', fontWeight: 600 }}>
                      {c.replace(/_/g, ' ')}
                    </span>
                  ))}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 12 }}>
                <Link to="/build-bowl" className="btn" style={{ background: 'rgba(255,255,255,0.2)', color: 'white', border: '1px solid rgba(255,255,255,0.3)' }}>
                  🥗 Build Bowl
                </Link>
                <Link to="/assistant" className="btn" style={{ background: 'white', color: 'var(--green-700)', fontWeight: 700 }}>
                  🤖 AI Assistant
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Cards overlapping the header */}
        <div className="container" style={{ marginTop: -56 }}>
          <div className="grid-4" style={{ marginBottom: 28 }}>
            <StatCard icon="🏥" label="Health Score" value={`${healthScore}/100`} sub="Based on your profile" color="var(--green-600)" trend={5} />
            <StatCard icon="🔥" label="Active Streak" value={`${streak} days`} sub="Keep it going!" color="var(--accent)" trend={null} />
            <StatCard icon="🥗" label="Bowls This Month" value={orders.length || 12} sub="Total deliveries" color="var(--green-600)" trend={8} />
            <StatCard icon="💧" label="Avg Daily Fiber" value="14.2g" sub="Goal: 25-30g" color="#6366f1" trend={12} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 24, marginBottom: 24 }}>
            {/* Today's Bowl */}
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
                <div>
                  <h4 style={{ marginBottom: 4 }}>Today's Bowl</h4>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Your personalized delivery</p>
                </div>
                <span style={{ padding: '6px 14px', borderRadius: 'var(--radius-full)', background: statusInfo.bg, color: statusInfo.color, fontSize: '0.82rem', fontWeight: 600 }}>
                  {statusInfo.label}
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 24, padding: '16px 20px', background: 'var(--cream-50)', borderRadius: 'var(--radius-md)' }}>
                <div style={{ fontSize: '3rem' }}>🥗</div>
                <div style={{ flex: 1 }}>
                  <h5 style={{ marginBottom: 4 }}>{todayBowl.name}</h5>
                  <div style={{ display: 'flex', gap: 12 }}>
                    {[['🔥', todayBowl.nutrition?.calories, 'kcal'], ['💪', todayBowl.nutrition?.protein, 'g protein'], ['🌿', todayBowl.nutrition?.fiber, 'g fiber']].map(([e, v, u]) => (
                      <span key={u} style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{e} {v}{u}</span>
                    ))}
                  </div>
                </div>
                {todayBowl.deliveryStatus === 'out_for_delivery' && (
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>ETA</div>
                    <div style={{ fontWeight: 700, color: 'var(--accent)', fontSize: '1.1rem' }}>{todayBowl.eta}</div>
                  </div>
                )}
              </div>

              {/* Delivery Timeline */}
              <div style={{ display: 'flex', justifyContent: 'space-between', position: 'relative' }}>
                <div style={{ position: 'absolute', top: 12, left: '10%', right: '10%', height: 2, background: 'var(--border)' }} />
                <div style={{ position: 'absolute', top: 12, left: '10%', width: '55%', height: 2, background: 'var(--primary)' }} />
                {[{ icon: '✅', label: 'Confirmed', done: true }, { icon: '👨‍🍳', label: 'Preparing', done: true }, { icon: '🚚', label: 'On the way', done: todayBowl.deliveryStatus === 'out_for_delivery' || todayBowl.deliveryStatus === 'delivered' }, { icon: '🏠', label: 'Delivered', done: todayBowl.deliveryStatus === 'delivered' }].map((s, i) => (
                  <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, position: 'relative', zIndex: 1 }}>
                    <div style={{ width: 26, height: 26, borderRadius: '50%', background: s.done ? 'var(--primary)' : 'var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', transition: 'all 0.3s' }}>
                      {s.done ? '✓' : s.icon}
                    </div>
                    <span style={{ fontSize: '0.72rem', color: s.done ? 'var(--green-700)' : 'var(--text-muted)', fontWeight: s.done ? 600 : 400 }}>{s.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* AI Recommendation */}
            <div className="card" style={{ background: 'linear-gradient(160deg, var(--green-50), white)', border: '1px solid var(--green-100)' }}>
              <div style={{ fontSize: '1.5rem', marginBottom: 12 }}>🤖</div>
              <h5 style={{ marginBottom: 8 }}>AI Insight</h5>
              {aiProfile ? (
                <>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 16 }}>
                    {aiProfile.reasoning?.slice(0, 140)}...
                  </p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                    <div style={{ flex: 1, background: 'var(--border)', borderRadius: 'var(--radius-full)', height: 8 }}>
                      <div style={{ width: `${aiProfile.healthScore || 78}%`, height: '100%', background: 'var(--primary)', borderRadius: 'var(--radius-full)' }} />
                    </div>
                    <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--green-700)' }}>{aiProfile.healthScore || 78}</span>
                  </div>
                  <Link to="/build-bowl" className="btn btn-primary btn-sm" style={{ width: '100%', justifyContent: 'center' }}>
                    View My Bowl →
                  </Link>
                </>
              ) : (
                <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                  {dashboard?.aiSuggestion || 'Based on your profile, we recommend adding extra fiber today. Your gut bacteria will thank you!'}
                </p>
              )}
            </div>
          </div>

          {/* Charts Row */}
          <div style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: 24, marginBottom: 24 }}>
            {/* Weekly Nutrition Chart */}
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <div>
                  <h4 style={{ marginBottom: 2 }}>Weekly Nutrition</h4>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>This week's intake</p>
                </div>
                <div style={{ display: 'flex', gap: 12 }}>
                  {[['var(--primary)', 'Calories'], ['#6366f1', 'Protein'], ['#f97316', 'Fiber']].map(([color, label]) => (
                    <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <div style={{ width: 8, height: 8, borderRadius: '50%', background: color }} />
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{label}</span>
                    </div>
                  ))}
                </div>
              </div>
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={mockWeeklyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-light)" />
                  <XAxis dataKey="day" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                  <YAxis hide />
                  <Tooltip contentStyle={{ borderRadius: 8, border: 'none', boxShadow: 'var(--shadow-md)', fontFamily: 'DM Sans' }} />
                  <Area type="monotone" dataKey="calories" stroke="var(--primary)" fill="rgba(34,197,94,0.1)" strokeWidth={2} />
                  <Area type="monotone" dataKey="protein" stroke="#6366f1" fill="rgba(99,102,241,0.05)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Today's Nutrition */}
            <div className="card">
              <h4 style={{ marginBottom: 6 }}>Today's Nutrition</h4>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: 20 }}>vs. daily targets</p>
              <NutriBar label="Calories" value={todayBowl.nutrition?.calories || 312} max={500} color="linear-gradient(90deg, var(--primary), var(--green-400))" unit=" kcal" />
              <NutriBar label="Protein" value={todayBowl.nutrition?.protein || 8.2} max={25} color="linear-gradient(90deg, #6366f1, #818cf8)" unit="g" />
              <NutriBar label="Fiber" value={todayBowl.nutrition?.fiber || 15.5} max={30} color="linear-gradient(90deg, var(--accent), #fb923c)" unit="g" />
              <NutriBar label="Hydration" value={72} max={100} color="linear-gradient(90deg, #06b6d4, #67e8f9)" unit="%" />
            </div>
          </div>

          {/* Recent Orders */}
          <div className="card" style={{ marginBottom: 32 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h4>Recent Orders</h4>
              <Link to="/orders" style={{ fontSize: '0.85rem', color: 'var(--primary)', fontWeight: 600 }}>View all →</Link>
            </div>
            {orders.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)' }}>
                <div style={{ fontSize: '2.5rem', marginBottom: 12 }}>📦</div>
                <p>No orders yet. Subscribe to start receiving your personalized bowls!</p>
                <Link to="/subscribe" className="btn btn-primary btn-sm" style={{ marginTop: 16 }}>Subscribe Now</Link>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {orders.slice(0, 3).map((order) => (
                  <div key={order.id} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '14px 16px', background: 'var(--bg-muted)', borderRadius: 'var(--radius-md)' }}>
                    <div style={{ fontSize: '1.8rem' }}>🥗</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{order.bowl?.name}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        {new Date(order.scheduledDate).toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' })} · {order.bowl?.size} · ₹{order.payment?.amount}
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      {order.rating && <span style={{ color: '#fbbf24', fontSize: '0.85rem' }}>{'★'.repeat(order.rating)}</span>}
                      <span style={{ padding: '4px 10px', borderRadius: 'var(--radius-full)', background: order.status === 'delivered' ? 'var(--green-50)' : order.status === 'out_for_delivery' ? '#fff7ed' : 'var(--cream-100)', color: order.status === 'delivered' ? 'var(--green-700)' : order.status === 'out_for_delivery' ? 'var(--accent)' : 'var(--text-secondary)', fontSize: '0.78rem', fontWeight: 600 }}>
                        {order.status?.replace(/_/g, ' ')}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div className="grid-4" style={{ marginBottom: 40 }}>
            {[
              { to: '/build-bowl', icon: '🥗', label: 'Build Custom Bowl', desc: 'Customize your next bowl', color: 'var(--green-50)', border: 'var(--green-100)' },
              { to: '/subscribe', icon: '🌟', label: 'Manage Subscription', desc: 'Pause, modify or upgrade', color: '#fff7ed', border: '#fed7aa' },
              { to: '/assistant', icon: '🤖', label: 'Ask AI Assistant', desc: 'Nutrition questions, swaps', color: '#f5f3ff', border: '#ddd6fe' },
              { to: '/profile', icon: '👤', label: 'Update Profile', desc: 'Health data, preferences', color: 'var(--cream-100)', border: 'var(--border)' },
            ].map(action => (
              <Link key={action.to} to={action.to} style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: '20px', background: action.color, borderRadius: 'var(--radius-lg)', border: `1px solid ${action.border}`, textDecoration: 'none', transition: 'transform 0.2s, box-shadow 0.2s' }} onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = 'var(--shadow-md)'; }} onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}>
                <div style={{ fontSize: '1.8rem' }}>{action.icon}</div>
                <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-primary)' }}>{action.label}</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{action.desc}</div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
