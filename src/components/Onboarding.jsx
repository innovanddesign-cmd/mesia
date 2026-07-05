import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../lib/AuthContext';

export default function Onboarding() {
  const { restaurant, completeOnboarding, logout } = useAuth();
  const [step, setStep] = useState(1);
  const [direccion, setDireccion] = useState('');
  const [numMesas, setNumMesas] = useState(10);
  const [capacidad, setCapacidad] = useState(4);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const primerPaso = async () => {
    setError('');
    if (!direccion.trim()) return setError('La direccion es obligatoria');
    setStep(2);
  };

  const crearMesas = async () => {
    setLoading(true);
    setError('');
    try {
      const mesas = Array.from({ length: numMesas }, (_, i) => ({
        restaurant_id: restaurant.id,
        numero: i + 1,
        capacidad: capacidad,
        estado: 'libre',
        pos_x: 50 + (i % 5) * 90,
        pos_y: 50 + Math.floor(i / 5) * 90,
      }));
      const { error: err } = await supabase.from('mesas').insert(mesas);
      if (err) throw err;

      await completeOnboarding({ direccion });
    } catch (err) {
      setError('Error al crear mesas: ' + err.message);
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
      <div style={{ width: '100%', maxWidth: 480, padding: 40 }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <h1 style={{ color: '#39ff8a', fontSize: 24, fontWeight: 800, marginBottom: 8 }}>
            {step === 1 ? 'Configura tu restaurante' : 'Crea tus mesas'}
          </h1>
          <p style={{ color: '#9a9a9a', fontSize: 14 }}>
            {step === 1
              ? 'Antes de empezar, necesitamos algunos datos.'
              : 'Define cuantas mesas tiene tu local para generar el plano.'}
          </p>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 16 }}>
            {[1, 2].map(i => (
              <div key={i} style={{
                width: 10, height: 10, borderRadius: '50%',
                background: step >= i ? '#39ff8a' : '#262626',
              }} />
            ))}
          </div>
        </div>

        {error && (
          <div style={{ background: '#3a1b1b', border: '1px solid #FF4444', color: '#FF4444', padding: 12, borderRadius: 8, marginBottom: 16, fontWeight: 600, fontSize: 13 }}>
            {error}
          </div>
        )}

        {step === 1 && (
          <>
            <div style={{ background: '#161616', border: '1px solid #262626', borderRadius: 10, padding: 20, marginBottom: 20 }}>
              <p style={{ color: '#9a9a9a', fontSize: 13, marginBottom: 4 }}>Nombre</p>
              <p style={{ fontSize: 16, fontWeight: 600 }}>{restaurant?.nombre}</p>
            </div>
            <input style={s} placeholder="Direccion del restaurante *" value={direccion} onChange={e => setDireccion(e.target.value)} />
            <button onClick={primerPaso}
              style={{
                width: '100%', background: '#39ff8a', color: '#000', border: 'none',
                padding: '12px', borderRadius: 8, cursor: 'pointer', fontWeight: 800, fontSize: 15,
              }}>
              Continuar
            </button>
          </>
        )}

        {step === 2 && (
          <>
            <div style={{ display: 'flex', gap: 16, marginBottom: 16 }}>
              <div style={{ flex: 1 }}>
                <label style={{ color: '#9a9a9a', fontSize: 12, marginBottom: 6, display: 'block' }}>Numero de mesas</label>
                <input type="number" min={1} max={100} style={s} value={numMesas}
                  onChange={e => setNumMesas(Math.max(1, Math.min(100, +e.target.value)))} />
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ color: '#9a9a9a', fontSize: 12, marginBottom: 6, display: 'block' }}>Capacidad por mesa</label>
                <input type="number" min={1} max={20} style={s} value={capacidad}
                  onChange={e => setCapacidad(Math.max(1, Math.min(20, +e.target.value)))} />
              </div>
            </div>
            <div style={{ background: '#161616', border: '1px solid #262626', borderRadius: 10, padding: 16, marginBottom: 20 }}>
              <p style={{ color: '#9a9a9a', fontSize: 12, marginBottom: 8 }}>Vista previa: {numMesas} mesas de {capacidad} personas</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                {Array.from({ length: Math.min(numMesas, 20) }, (_, i) => (
                  <div key={i} style={{
                    width: 30, height: 30, background: '#39ff8a', borderRadius: 4,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: '#000', fontSize: 10, fontWeight: 800,
                  }}>
                    {i + 1}
                  </div>
                ))}
                {numMesas > 20 && <span style={{ color: '#9a9a9a', fontSize: 12, alignSelf: 'center' }}>+{numMesas - 20} mas</span>}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 12 }}>
              <button onClick={() => setStep(1)}
                style={{
                  flex: 1, background: 'transparent', color: '#9a9a9a', border: '1px solid #262626',
                  padding: '12px', borderRadius: 8, cursor: 'pointer', fontWeight: 600, fontSize: 14,
                }}>
                Atras
              </button>
              <button onClick={crearMesas} disabled={loading}
                style={{
                  flex: 3, background: '#39ff8a', color: '#000', border: 'none',
                  padding: '12px', borderRadius: 8, cursor: 'pointer', fontWeight: 800,
                  fontSize: 15, opacity: loading ? 0.6 : 1,
                }}>
                {loading ? 'Creando...' : 'Finalizar y entrar'}
              </button>
            </div>
          </>
        )}

        <p style={{ textAlign: 'center', marginTop: 24 }}>
          <span onClick={logout} style={{ color: '#9a9a9a', cursor: 'pointer', fontSize: 13 }}>
            Cerrar sesion
          </span>
        </p>
      </div>
    </div>
  );
}
