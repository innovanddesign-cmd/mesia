import { useState } from 'react';
import { useAuth } from '../lib/AuthContext';

export default function Register({ onToggle }) {
  const { register } = useAuth();
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(email, password, nombre);
      setDone(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const s = {
    background: '#161616', border: '1px solid #262626', color: '#f2f2f2',
    padding: '12px 16px', borderRadius: 8, fontSize: 14, width: '100%',
    marginBottom: 16, boxSizing: 'border-box',
  };

  if (done) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0a0a0a' }}>
        <div style={{ maxWidth: 400, padding: 40, textAlign: 'center' }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>🎉</div>
          <h2 style={{ marginBottom: 12 }}>Cuenta creada</h2>
          <p style={{ color: '#9a9a9a', marginBottom: 20 }}>
            Te hemos enviado un email de confirmacion. Revisa tu bandeja de entrada y haz clic en el enlace para verificar tu cuenta.
          </p>
          <p style={{ color: '#9a9a9a', fontSize: 13 }}>
            ¿Ya verificaste?{' '}
            <span onClick={onToggle} style={{ color: '#39ff8a', cursor: 'pointer', fontWeight: 600 }}>
              Inicia sesion
            </span>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0a0a0a' }}>
      <form onSubmit={handleSubmit} style={{ width: '100%', maxWidth: 400, padding: 40 }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <h1 style={{ color: '#39ff8a', fontSize: 28, fontWeight: 800, letterSpacing: 1, marginBottom: 8 }}>RESERVAS IA</h1>
          <p style={{ color: '#9a9a9a', fontSize: 14 }}>Crea tu cuenta de beta tester</p>
        </div>
        <h2 style={{ marginBottom: 20, fontSize: 20 }}>Registrar negocio</h2>
        {error && (
          <div style={{ background: '#3a1b1b', border: '1px solid #FF4444', color: '#FF4444', padding: 12, borderRadius: 8, marginBottom: 16, fontWeight: 600, fontSize: 13 }}>
            {error}
          </div>
        )}
        <input style={s} placeholder="Nombre de tu restaurante *" value={nombre} onChange={e => setNombre(e.target.value)} required />
        <input style={s} type="email" placeholder="Email *" value={email} onChange={e => setEmail(e.target.value)} required />
        <input style={s} type="password" placeholder="Contrasena (min 6 caracteres) *" value={password} onChange={e => setPassword(e.target.value)} required minLength={6} />
        <button type="submit" disabled={loading}
          style={{
            width: '100%', background: '#39ff8a', color: '#000', border: 'none',
            padding: '12px', borderRadius: 8, cursor: 'pointer', fontWeight: 800,
            fontSize: 15, opacity: loading ? 0.6 : 1,
          }}>
          {loading ? 'Creando...' : 'Crear cuenta'}
        </button>
        <p style={{ textAlign: 'center', marginTop: 20, color: '#9a9a9a', fontSize: 13 }}>
          ¿Ya tienes cuenta?{' '}
          <span onClick={onToggle} style={{ color: '#39ff8a', cursor: 'pointer', fontWeight: 600 }}>
            Inicia sesion
          </span>
        </p>
      </form>
    </div>
  );
}
