import { useState } from 'react';
import { useAuth } from '../lib/AuthContext';

export default function Login({ onToggle }) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
    } catch (err) {
      setError(err.message === 'Invalid login credentials'
        ? 'Email o contrasena incorrectos'
        : err.message);
    } finally {
      setLoading(false);
    }
  };

  const s = {
    background: '#161616', border: '1px solid #262626', color: '#f2f2f2',
    padding: '12px 16px', borderRadius: 8, fontSize: 14, width: '100%',
    marginBottom: 16, boxSizing: 'border-box',
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0a0a0a' }}>
      <form onSubmit={handleSubmit} style={{ width: '100%', maxWidth: 400, padding: 40 }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <h1 style={{ color: '#39ff8a', fontSize: 28, fontWeight: 800, letterSpacing: 1, marginBottom: 8 }}>RESERVAS IA</h1>
          <p style={{ color: '#9a9a9a', fontSize: 14 }}>Panel de gestion de reservas</p>
        </div>
        <h2 style={{ marginBottom: 20, fontSize: 20 }}>Iniciar sesion</h2>
        {error && (
          <div style={{ background: '#3a1b1b', border: '1px solid #FF4444', color: '#FF4444', padding: 12, borderRadius: 8, marginBottom: 16, fontWeight: 600, fontSize: 13 }}>
            {error}
          </div>
        )}
        <input style={s} type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required />
        <input style={s} type="password" placeholder="Contrasena" value={password} onChange={e => setPassword(e.target.value)} required />
        <button type="submit" disabled={loading}
          style={{
            width: '100%', background: '#39ff8a', color: '#000', border: 'none',
            padding: '12px', borderRadius: 8, cursor: 'pointer', fontWeight: 800,
            fontSize: 15, opacity: loading ? 0.6 : 1,
          }}>
          {loading ? 'Entrando...' : 'Entrar'}
        </button>
        <p style={{ textAlign: 'center', marginTop: 20, color: '#9a9a9a', fontSize: 13 }}>
          ¿No tienes cuenta?{' '}
          <span onClick={onToggle} style={{ color: '#39ff8a', cursor: 'pointer', fontWeight: 600 }}>
            Registrate
          </span>
        </p>
      </form>
    </div>
  );
}
