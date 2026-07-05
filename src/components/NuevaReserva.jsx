import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

const CANALES = ['whatsapp', 'llamada', 'email', 'manual'];

export default function NuevaReserva({ restaurantId }) {
  const [f, setF] = useState({ nombre: '', telefono: '', comensales: 2, fecha: '', hora: '', canal: 'manual', mesa_id: '' });
  const [ok, setOk] = useState(false);
  const [error, setError] = useState('');
  const [mesas, setMesas] = useState([]);

  useEffect(() => {
    supabase.from('mesas').select('*').eq('restaurant_id', restaurantId).eq('estado', 'libre')
      .then(({ data }) => setMesas(data || []));
  }, [restaurantId]);

  const inp = (k, v) => setF(p => ({ ...p, [k]: v }));

  const guardar = async () => {
    setError('');
    if (!f.nombre.trim()) return setError('El nombre es obligatorio');
    if (!f.fecha) return setError('La fecha es obligatoria');
    if (!f.hora) return setError('La hora es obligatoria');
    if (f.comensales < 1 || f.comensales > 50) return setError('Comensales debe ser entre 1 y 50');

    const { error: err } = await supabase.from('reservas').insert({
      restaurant_id: restaurantId,
      nombre_cliente: f.nombre.trim(),
      telefono: f.telefono,
      comensales: f.comensales,
      fecha: f.fecha,
      hora: f.hora,
      canal: f.canal,
      mesa_id: f.mesa_id || null,
      estado: 'pendiente',
    });

    if (err) {
      setError('Error al crear: ' + err.message);
    } else {
      setOk(true);
      setF({ nombre: '', telefono: '', comensales: 2, fecha: '', hora: '', canal: 'manual', mesa_id: '' });
      setTimeout(() => setOk(false), 4000);
    }
  };

  const hoy = new Date().toISOString().slice(0, 10);
  const s = {
    background: '#161616', border: '1px solid #262626', color: '#f2f2f2',
    padding: '10px 14px', borderRadius: 8, fontSize: 14, width: '100%', marginBottom: 12,
    boxSizing: 'border-box',
  };

  return (
    <div style={{ maxWidth: 520 }}>
      <h2 style={{ marginBottom: 16 }}>Nueva Reserva Manual</h2>
      {ok && (
        <div style={{ background: '#1b3a28', border: '1px solid #39ff8a', color: '#39ff8a', padding: 12, borderRadius: 8, marginBottom: 12, fontWeight: 600 }}>
          Reserva creada correctamente
        </div>
      )}
      {error && (
        <div style={{ background: '#3a1b1b', border: '1px solid #FF4444', color: '#FF4444', padding: 12, borderRadius: 8, marginBottom: 12, fontWeight: 600 }}>
          {error}
        </div>
      )}
      <input style={s} placeholder="Nombre del cliente *" value={f.nombre} onChange={e => inp('nombre', e.target.value)} />
      <input style={s} placeholder="Telefono (opcional)" value={f.telefono} onChange={e => inp('telefono', e.target.value)} />
      <div style={{ display: 'flex', gap: 12 }}>
        <input style={{ ...s, width: '50%' }} type="number" min={1} max={50} placeholder="Comensales" value={f.comensales} onChange={e => inp('comensales', +e.target.value)} />
        <select style={{ ...s, width: '50%' }} value={f.canal} onChange={e => inp('canal', e.target.value)}>
          {CANALES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>
      <div style={{ display: 'flex', gap: 12 }}>
        <input style={{ ...s, width: '50%' }} type="date" min={hoy} value={f.fecha} onChange={e => inp('fecha', e.target.value)} />
        <input style={{ ...s, width: '50%' }} type="time" value={f.hora} onChange={e => inp('hora', e.target.value)} />
      </div>
      <select style={s} value={f.mesa_id} onChange={e => inp('mesa_id', e.target.value)}>
        <option value="">Sin asignar mesa</option>
        {mesas.map(m => (
          <option key={m.id} value={m.id}>Mesa #{m.numero} ({m.capacidad} p)</option>
        ))}
      </select>
      <button onClick={guardar}
        style={{
          background: '#39ff8a', color: '#000', border: 'none', padding: '12px 28px',
          borderRadius: 8, cursor: 'pointer', fontWeight: 800, fontSize: 15, width: '100%',
        }}>
        Crear Reserva
      </button>
    </div>
  );
}
