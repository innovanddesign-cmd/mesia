import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

const CANAL_COLOR = { whatsapp: '#25D366', llamada: '#4A9EFF', email: '#FF9500', rrss: '#FF69B4', manual: '#9a9a9a' };
const ESTADO_COLOR = { pendiente: '#FF9500', confirmada: '#39ff8a', cancelada: '#FF4444', checkin: '#4A9EFF' };

export default function InboxReservas({ restaurantId }) {
  const [reservas, setReservas] = useState([]);
  const [filtro, setFiltro] = useState('todas');
  const [mesas, setMesas] = useState([]);

  useEffect(() => {
    supabase.from('reservas').select('*, mesas(numero)').eq('restaurant_id', restaurantId)
      .order('fecha', { ascending: false }).order('hora', { ascending: false })
      .then(({ data }) => setReservas(data || []));
    supabase.from('mesas').select('id,numero').eq('restaurant_id', restaurantId)
      .then(({ data }) => setMesas(data || []));

    const ch = supabase.channel('reservas-rt')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'reservas' }, (p) => {
        setReservas(prev => {
          if (p.eventType === 'INSERT') return [p.new, ...prev];
          if (p.eventType === 'UPDATE') return prev.map(r => r.id === p.new.id ? { ...p.new, mesas: prev.find(x => x.id === p.new.id)?.mesas } : r);
          return prev.filter(r => r.id !== p.old.id);
        });
      })
      .subscribe();
    return () => supabase.removeChannel(ch);
  }, [restaurantId]);

  const actualizarEstado = async (id, estado, mesaId) => {
    const upd = { estado };
    if (mesaId) upd.mesa_id = mesaId;
    await supabase.from('reservas').update(upd).eq('id', id);
  };

  const filtradas = reservas.filter(r => {
    if (filtro === 'todas') return true;
    if (filtro === 'pendiente') return r.estado === 'pendiente';
    if (filtro === 'hoy') return r.fecha === new Date().toISOString().slice(0, 10);
    return r.canal === filtro;
  });

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2>Inbox de Reservas</h2>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {['todas', 'pendiente', 'hoy', 'whatsapp', 'llamada', 'email', 'manual'].map(f => (
            <button key={f} onClick={() => setFiltro(f)}
              style={{
                background: filtro === f ? '#39ff8a' : 'transparent',
                color: filtro === f ? '#000' : '#9a9a9a',
                border: '1px solid #262626', padding: '4px 12px', borderRadius: 20,
                cursor: 'pointer', fontSize: 12, fontWeight: 600,
              }}>
              {f === 'todas' ? 'Todas' : f === 'pendiente' ? 'Pendientes' : f === 'hoy' ? 'Hoy' : f}
            </button>
          ))}
        </div>
      </div>
      {filtradas.length === 0 && <p style={{ color: '#9a9a9a' }}>Sin reservas.</p>}
      {filtradas.map(r => (
        <div key={r.id} style={{
          background: '#161616', border: '1px solid #262626', borderRadius: 10, padding: 16,
          marginBottom: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          borderLeft: `4px solid ${CANAL_COLOR[r.canal] || '#555'}`,
        }}>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 4 }}>
              <span style={{
                background: CANAL_COLOR[r.canal] || '#555', color: '#000',
                fontSize: 10, padding: '2px 8px', borderRadius: 20, fontWeight: 700,
              }}>{r.canal}</span>
              {r.estado === 'checkin' && <span style={{ background: '#4A9EFF', color: '#fff', fontSize: 10, padding: '2px 8px', borderRadius: 20, fontWeight: 700 }}>EN MESA</span>}
            </div>
            <strong style={{ fontSize: 16 }}>{r.nombre_cliente}</strong>
            <span style={{ color: '#9a9a9a', marginLeft: 8 }}>— {r.comensales} comensales</span>
            <br />
            <span style={{ color: '#9a9a9a', fontSize: 13 }}>{r.fecha} a las {r.hora}</span>
            {r.mesas && <span style={{ color: '#39ff8a', fontSize: 13, marginLeft: 12 }}>Mesa #{r.mesas.numero}</span>}
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <span style={{ color: ESTADO_COLOR[r.estado] || '#fff', fontSize: 13, fontWeight: 700 }}>{r.estado}</span>
            {r.estado === 'pendiente' && (
              <div style={{ display: 'flex', gap: 6 }}>
                <select
                  value={r.mesa_id || ''}
                  onChange={(e) => actualizarEstado(r.id, 'confirmada', e.target.value || null)}
                  style={{
                    background: '#0a0a0a', border: '1px solid #262626', color: '#f2f2f2',
                    padding: '4px 8px', borderRadius: 6, fontSize: 12,
                  }}
                >
                  <option value="">Sin mesa</option>
                  {mesas.filter(m => m.estado === 'libre').map(m => (
                    <option key={m.id} value={m.id}>Mesa #{m.numero}</option>
                  ))}
                </select>
                <button onClick={() => actualizarEstado(r.id, 'confirmada')}
                  style={{ background: '#39ff8a', color: '#000', border: 'none', padding: '6px 14px', borderRadius: 6, cursor: 'pointer', fontWeight: 700 }}>
                  Confirmar
                </button>
                <button onClick={() => actualizarEstado(r.id, 'cancelada')}
                  style={{ background: 'transparent', color: '#FF4444', border: '1px solid #FF4444', padding: '6px 14px', borderRadius: 6, cursor: 'pointer', fontWeight: 700 }}>
                  Cancelar
                </button>
              </div>
            )}
            {r.estado === 'confirmada' && (
              <button onClick={() => actualizarEstado(r.id, 'cancelada')}
                style={{ background: 'transparent', color: '#FF4444', border: '1px solid #FF4444', padding: '6px 14px', borderRadius: 6, cursor: 'pointer', fontSize: 12 }}>
                Cancelar
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
