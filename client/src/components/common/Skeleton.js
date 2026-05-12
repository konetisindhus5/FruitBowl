import React from 'react';

const Skeleton = ({ width = '100%', height = 16, borderRadius = 8, style = {} }) => (
  <div style={{
    width, height, borderRadius,
    background: 'linear-gradient(90deg, #f0f0f0 25%, #e8e8e8 50%, #f0f0f0 75%)',
    backgroundSize: '200% 100%',
    animation: 'skeleton-shimmer 1.5s infinite',
    ...style
  }} />
);

const CardSkeleton = () => (
  <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
    <Skeleton height={20} width="60%" />
    <Skeleton height={14} width="80%" />
    <Skeleton height={14} width="70%" />
    <Skeleton height={40} borderRadius={12} style={{ marginTop: 8 }} />
    <style>{`
      @keyframes skeleton-shimmer {
        0% { background-position: 200% 0; }
        100% { background-position: -200% 0; }
      }
    `}</style>
  </div>
);

const TableSkeleton = ({ rows = 5 }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} style={{ display: 'flex', gap: 16, alignItems: 'center', padding: '12px 0', borderBottom: '1px solid var(--border-light)' }}>
        <Skeleton width={36} height={36} borderRadius={18} style={{ flexShrink: 0 }} />
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
          <Skeleton height={14} width="50%" />
          <Skeleton height={12} width="30%" />
        </div>
        <Skeleton height={24} width={80} borderRadius={12} />
      </div>
    ))}
  </div>
);

export { Skeleton, CardSkeleton, TableSkeleton };
export default Skeleton;
