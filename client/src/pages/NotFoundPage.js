import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NotFoundPage = () => {
  const { user } = useAuth();
  return (
    <div style={{ minHeight:'100vh', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', background:'var(--cream-50)', textAlign:'center', padding:24 }}>
      <div style={{ fontSize:'6rem', marginBottom:16 }}>🥗</div>
      <h1 style={{ fontSize:'4rem', fontFamily:'Playfair Display, serif', color:'var(--green-600)', marginBottom:8 }}>404</h1>
      <h2 style={{ marginBottom:12, color:'var(--text-primary)' }}>Bowl not found!</h2>
      <p style={{ color:'var(--text-secondary)', marginBottom:32, maxWidth:400 }}>
        The page you're looking for has gone missing — like that last slice of avocado.
      </p>
      <div style={{ display:'flex', gap:12 }}>
        <Link to="/" className="btn btn-secondary">← Home</Link>
        <Link to={user ? '/dashboard' : '/auth'} className="btn btn-primary">
          {user ? '🏠 Dashboard' : '🌱 Get Started'}
        </Link>
      </div>
    </div>
  );
};

export default NotFoundPage;
