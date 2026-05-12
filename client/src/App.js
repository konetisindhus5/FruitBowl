import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import './styles/global.css';

import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import OnboardingPage from './pages/OnboardingPage';
import DashboardPage from './pages/DashboardPage';
import BowlBuilderPage from './pages/BowlBuilderPage';
import SubscriptionPage from './pages/SubscriptionPage';
import OrdersPage from './pages/OrdersPage';
import ChatbotPage from './pages/ChatbotPage';
import AdminPage from './pages/AdminPage';
import ProfilePage from './pages/ProfilePage';

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { user, loading } = useAuth();
  if (loading) return (
    <div style={{ display:'flex',alignItems:'center',justifyContent:'center',height:'100vh',flexDirection:'column',gap:16 }}>
      <div style={{ fontSize:'3rem' }}>🥗</div>
      <div className="spinner" />
      <p style={{ color:'var(--text-secondary)' }}>Loading FruityHealth...</p>
    </div>
  );
  if (!user) return <Navigate to="/auth" replace />;
  if (adminOnly && user.role !== 'admin') return <Navigate to="/dashboard" replace />;
  return children;
};

const OnboardingGuard = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/auth" replace />;
  if (!user.onboardingCompleted) return <Navigate to="/onboarding" replace />;
  return children;
};

const AppRoutes = () => {
  const { user } = useAuth();
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/auth" element={user ? <Navigate to={user.onboardingCompleted ? '/dashboard' : '/onboarding'} /> : <AuthPage />} />
      <Route path="/onboarding" element={<ProtectedRoute><OnboardingPage /></ProtectedRoute>} />
      <Route path="/dashboard" element={<OnboardingGuard><DashboardPage /></OnboardingGuard>} />
      <Route path="/build-bowl" element={<OnboardingGuard><BowlBuilderPage /></OnboardingGuard>} />
      <Route path="/subscribe" element={<ProtectedRoute><SubscriptionPage /></ProtectedRoute>} />
      <Route path="/orders" element={<OnboardingGuard><OrdersPage /></OnboardingGuard>} />
      <Route path="/assistant" element={<OnboardingGuard><ChatbotPage /></OnboardingGuard>} />
      <Route path="/profile" element={<OnboardingGuard><ProfilePage /></OnboardingGuard>} />
      <Route path="/admin" element={<ProtectedRoute adminOnly><AdminPage /></ProtectedRoute>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <Toaster position="top-right" toastOptions={{ duration:3500, style:{ fontFamily:'DM Sans, sans-serif', fontSize:'0.9rem', borderRadius:'12px' }, success:{ iconTheme:{ primary:'#22c55e', secondary:'white' } } }} />
        <AppRoutes />
      </AuthProvider>
    </Router>
  );
}

export default App;
