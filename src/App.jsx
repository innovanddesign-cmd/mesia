import { useState } from 'react';
import { AuthProvider, useAuth } from './lib/AuthContext';
import Login from './components/Login';
import Register from './components/Register';
import Onboarding from './components/Onboarding';
import Dashboard from './components/Dashboard';

const STYLE_GLOBAL = `
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: 'Segoe UI', system-ui, sans-serif; background: #0a0a0a; color: #f2f2f2; line-height: 1.5; }
  ::-webkit-scrollbar { width: 6px; }
  ::-webkit-scrollbar-track { background: #0a0a0a; }
  ::-webkit-scrollbar-thumb { background: #262626; border-radius: 3px; }
  ::-webkit-scrollbar-thumb:hover { background: #39ff8a; }
  input:focus, select:focus, textarea:focus { outline: none; border-color: #39ff8a !important; }
  button:active { transform: scale(0.97); }
`;

function AppContent() {
  const { user, loading, restaurant } = useAuth();
  const [authView, setAuthView] = useState('login');

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0a0a0a' }}>
        <p style={{ color: '#9a9a9a' }}>Cargando...</p>
      </div>
    );
  }

  if (!user) {
    return authView === 'login'
      ? <Login onToggle={() => setAuthView('register')} />
      : <Register onToggle={() => setAuthView('login')} />;
  }

  if (restaurant && !restaurant.onboarding_complete) {
    return <Onboarding />;
  }

  if (restaurant) {
    return <Dashboard />;
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0a0a0a' }}>
      <div style={{ textAlign: 'center' }}>
        <p style={{ color: '#9a9a9a', marginBottom: 12 }}>Cargando tu restaurante...</p>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <>
      <style>{STYLE_GLOBAL}</style>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </>
  );
}
