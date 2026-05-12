import React from 'react';

// Health Score Ring
export const HealthScoreRing = ({ score = 0, size = 80, strokeWidth = 6, label = 'Health Score' }) => {
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (score / 100) * circumference;
  const color = score >= 80 ? '#22c55e' : score >= 60 ? '#f97316' : '#ef4444';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
      <div style={{ position: 'relative', width: size, height: size }}>
        <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
          <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="var(--border)" strokeWidth={strokeWidth} />
          <circle
            cx={size / 2} cy={size / 2} r={radius} fill="none"
            stroke={color} strokeWidth={strokeWidth}
            strokeDasharray={circumference} strokeDashoffset={offset}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 1s ease, stroke 0.3s ease' }}
          />
        </svg>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <span style={{ fontSize: size > 80 ? '1.4rem' : '1rem', fontWeight: 700, color, fontFamily: 'DM Mono, monospace', lineHeight: 1 }}>{score}</span>
        </div>
      </div>
      <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 500 }}>{label}</span>
    </div>
  );
};

// Horizontal Nutrition Meter
export const NutritionMeter = ({ nutrition = {}, targets = {} }) => {
  const defaultTargets = { calories: 500, protein: 25, fiber: 30, carbs: 50, fat: 20, ...targets };
  const items = [
    { key: 'calories', label: 'Calories', unit: 'kcal', color: '#f97316', emoji: '🔥' },
    { key: 'protein', label: 'Protein', unit: 'g', color: '#6366f1', emoji: '💪' },
    { key: 'fiber', label: 'Fiber', unit: 'g', color: '#22c55e', emoji: '🌿' },
    { key: 'carbs', label: 'Carbs', unit: 'g', color: '#06b6d4', emoji: '⚡' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {items.map(item => {
        const value = nutrition[item.key] || 0;
        const target = defaultTargets[item.key];
        const pct = Math.min((value / target) * 100, 100);
        return (
          <div key={item.key}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ fontSize: '0.9rem' }}>{item.emoji}</span>
                <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: 500 }}>{item.label}</span>
              </div>
              <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                {typeof value === 'number' ? value.toFixed(value % 1 === 0 ? 0 : 1) : value}
                <span style={{ fontWeight: 400, color: 'var(--text-muted)', fontSize: '0.75rem' }}>{item.unit}</span>
              </span>
            </div>
            <div style={{ height: 6, borderRadius: 999, background: 'var(--border)', overflow: 'hidden' }}>
              <div style={{ width: `${pct}%`, height: '100%', background: item.color, borderRadius: 999, transition: 'width 0.6s ease' }} />
            </div>
          </div>
        );
      })}
    </div>
  );
};

// GI Badge
export const GIBadge = ({ gi, style = {} }) => {
  if (!gi && gi !== 0) return null;
  const info = gi <= 40
    ? { label: 'Very Low GI', color: '#22c55e', bg: '#f0fdf4' }
    : gi <= 55 ? { label: 'Low GI', color: '#84cc16', bg: '#f7fee7' }
    : gi <= 70 ? { label: 'Medium GI', color: '#f97316', bg: '#fff7ed' }
    : { label: 'High GI', color: '#ef4444', bg: '#fef2f2' };
  return (
    <span style={{ padding: '3px 10px', borderRadius: 999, background: info.bg, color: info.color, fontSize: '0.72rem', fontWeight: 700, ...style }}>
      {info.label} ({gi})
    </span>
  );
};

// Condition Badge
export const ConditionBadge = ({ condition }) => {
  const labels = {
    pcos_pcod: { l: 'PCOS/PCOD', e: '🌸' }, diabetes: { l: 'Diabetes', e: '🩺' },
    thyroid_hypo: { l: 'Hypothyroid', e: '🦋' }, thyroid_hyper: { l: 'Hyperthyroid', e: '⚡' },
    heart_disease: { l: 'Heart Disease', e: '❤️' }, hypertension: { l: 'Hypertension', e: '💊' },
    anaemia: { l: 'Anaemia', e: '🩸' }, gut_issues: { l: 'Gut Issues', e: '🌿' },
    obesity: { l: 'Obesity', e: '⚖️' }, fatigue: { l: 'Fatigue', e: '😴' },
    general_wellness: { l: 'General Wellness', e: '💚' }, none: { l: 'Generally Healthy', e: '💪' },
  };
  const info = labels[condition] || { l: condition, e: '🏥' };
  return (
    <span className="condition-tag active">
      {info.e} {info.l}
    </span>
  );
};

// Empty State
export const EmptyState = ({ icon = '📦', title, description, action }) => (
  <div style={{ textAlign: 'center', padding: '60px 24px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
    <div style={{ fontSize: '3.5rem' }}>{icon}</div>
    <h4 style={{ color: 'var(--text-primary)' }}>{title}</h4>
    {description && <p style={{ color: 'var(--text-secondary)', maxWidth: 360, fontSize: '0.9rem', lineHeight: 1.6 }}>{description}</p>}
    {action && <div style={{ marginTop: 8 }}>{action}</div>}
  </div>
);

// Delivery Status Badge
export const DeliveryStatusBadge = ({ status }) => {
  const map = {
    scheduled: { label: 'Scheduled', color: '#6b7280', bg: '#f9fafb', icon: '📅' },
    preparing: { label: 'Preparing', color: '#6366f1', bg: '#f5f3ff', icon: '👨‍🍳' },
    out_for_delivery: { label: 'Out for Delivery', color: '#f97316', bg: '#fff7ed', icon: '🚚' },
    delivered: { label: 'Delivered', color: '#22c55e', bg: '#f0fdf4', icon: '✅' },
    cancelled: { label: 'Cancelled', color: '#ef4444', bg: '#fef2f2', icon: '❌' },
  };
  const info = map[status] || map.scheduled;
  return (
    <span style={{ padding: '5px 12px', borderRadius: 999, background: info.bg, color: info.color, fontSize: '0.8rem', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
      {info.icon} {info.label}
    </span>
  );
};
