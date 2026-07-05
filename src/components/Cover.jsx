import { useEffect, useState, useCallback, useRef } from 'react';
import { supabase } from '../lib/supabase';

const ESTADOS = ['libre', 'reservada', 'ocupada', 'limpieza'];
const ESTADO_COLOR = { libre: '#39ff8a', reservada: '#FF9500', ocupada: '#FF4444', limpieza: '#4A9EFF' };

export default function Cover({ restaurantId }) {
  const [mesas, setMesas] = useState([]);
  const [dragging, setDragging] = useState(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [showQR, setShowQR] = useState(null);
  const coverRef = useRef(null);

  useEffect(() => {
    cargarMesas();
    const ch = supabase.channel('mesas-rt')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'mesas' }, (p) => {
        setMesas(prev => {
          if (p.eventType === 'INSERT') return [...prev, p.new];
          if (p.eventType === 'UPDATE') return prev.map(m => m.id === p.new.id ? p.new : m);
          return prev.filter(m => m.id !== p.old.id);
        });
      })
      .subscribe();
    return () => supabase.removeChannel(ch);
  }, [restaurantId]);

  const cargarMesas = async () => {
    const { data } = await supabase.from('mesas').select('*').eq('restaurant_id', restaurantId);
    setMesas(data || []);
  };

  const cambiarEstado = useCallback(async (mesa) => {
    const next = ESTADOS[(ESTADOS.indexOf(mesa.estado) + 1) % ESTADOS.length];
    await supabase.from('mesas').update({ estado: next }).eq('id', mesa.id);
  }, []);

  const handleMouseDown = (e, mesa) => {
    if (e.detail === 2) return;
    e.preventDefault();
    const rect = coverRef.current.getBoundingClientRect();
    setDragging(mesa.id);
    setOffset({
      x: e.clientX - rect.left - (mesa.pos_x || 0),
      y: e.clientY - rect.top - (mesa.pos_y || 0),
    });
  };

  const handleMouseMove = useCallback((e) => {
    if (!dragging || !coverRef.current) return;
    const rect = coverRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(e.clientX - rect.left - offset.x, rect.width - 80));
    const y = Math.max(0, Math.min(e.clientY - rect.top - offset.y, rect.height - 80));
    setMesas(prev => prev.map(m => m.id === dragging ? { ...m, pos_x: x, pos_y: y } : m));
  }, [dragging, offset]);

  const handleMouseUp = useCallback(async () => {
    if (!dragging) return;
    const mesa = mesas.find(m => m.id === dragging);
    if (mesa) {
      await supabase.from('mesas').update({ pos_x: mesa.pos_x, pos_y: mesa.pos_y }).eq('id', dragging);
    }
    setDragging(null);
  }, [dragging, mesas]);

  useEffect(() => {
    if (dragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [dragging, handleMouseMove, handleMouseUp]);

  const dobleClick = async (mesa) => {
    const hoy = new Date().toISOString().slice(0, 10);
    const hora = new Date().toTimeString().slice(0, 5);
    const { data: reserva } = await supabase.from('reservas').select('*')
      .eq('mesa_id', mesa.id).eq('fecha', hoy).eq('estado', 'confirmada').single();
    if (reserva) {
      await supabase.from('reservas').update({ estado: 'checkin' }).eq('id', reserva.id);
    }
    await supabase.from('mesas').update({ estado: 'ocupada' }).eq('id', mesa.id);
  };

  const generarQR = (mesa) => {
    const url = `${window.location.origin}/checkin?mesa=${mesa.id}&restaurant=${restaurantId}`;
    setShowQR(showQR === mesa.id ? null : mesa.id);
    return url;
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2>Cover — Plano de Mesas</h2>
        <div style={{ display: 'flex', gap: 8 }}>
          {Object.entries(ESTADO_COLOR).map(([k, v]) => (
            <span key={k} style={{ background: v, color: '#000', fontSize: 11, padding: '3px 10px', borderRadius: 20, fontWeight: 700 }}>{k}</span>
          ))}
        </div>
      </div>
      <div
        ref={coverRef}
        style={{
          background: '#161616', border: '1px solid #262626', borderRadius: 12,
          position: 'relative', height: 480, overflow: 'hidden', cursor: dragging ? 'grabbing' : 'default',
          backgroundImage: 'radial-gradient(circle, #262626 1px, transparent 1px)',
          backgroundSize: '30px 30px',
        }}
      >
        {mesas.map(m => (
          <div key={m.id}>
            <div
              onMouseDown={(e) => handleMouseDown(e, m)}
              onDoubleClick={() => dobleClick(m)}
              style={{
                position: 'absolute', left: m.pos_x ?? 50, top: m.pos_y ?? 50,
                width: 70, height: 70,
                background: ESTADO_COLOR[m.estado] || '#555',
                borderRadius: 8, cursor: 'grab', userSelect: 'none',
                display: 'flex', flexDirection: 'column', alignItems: 'center',
                justifyContent: 'center', color: '#000', fontWeight: 800, fontSize: 14,
                boxShadow: dragging === m.id ? '0 4px 20px rgba(57,255,138,.4)' : '0 2px 8px rgba(0,0,0,.4)',
                transition: dragging === m.id ? 'none' : 'box-shadow 0.2s',
                zIndex: dragging === m.id ? 100 : 1,
              }}
            >
              <span>#{m.numero}</span>
              <span style={{ fontSize: 11 }}>{m.capacidad}p</span>
            </div>
            <button
              onClick={() => generarQR(m)}
              style={{
                position: 'absolute', left: (m.pos_x ?? 50) + 72, top: (m.pos_y ?? 50),
                background: 'transparent', border: '1px solid #39ff8a', color: '#39ff8a',
                fontSize: 10, padding: '2px 6px', borderRadius: 4, cursor: 'pointer',
              }}
            >
              QR
            </button>
            {showQR === m.id && (
              <div style={{
                position: 'absolute', left: (m.pos_x ?? 50) + 80, top: (m.pos_y ?? 50),
                background: '#0a0a0a', border: '1px solid #39ff8a', borderRadius: 8, padding: 10, zIndex: 50,
              }}>
                <div id={`qrcode-${m.id}`} />
                <p style={{ color: '#9a9a9a', fontSize: 10, marginTop: 4 }}>
                  {`${window.location.origin}/checkin?mesa=${m.id}`}
                </p>
                <button
                  onClick={async () => {
                    const QRCode = (await import('https://cdn.jsdelivr.net/npm/qrcodejs@1.0.0/qrcode.min.js')).default;
                    new QRCode(document.getElementById(`qrcode-${m.id}`), {
                      text: `${window.location.origin}/checkin?mesa=${m.id}&restaurant=${restaurantId}`,
                      width: 100, height: 100,
                    });
                  }}
                  style={{ background: '#39ff8a', color: '#000', border: 'none', padding: '4px 10px', borderRadius: 4, cursor: 'pointer', fontSize: 11, fontWeight: 700, marginTop: 4 }}
                >
                  Generar QR
                </button>
              </div>
            )}
          </div>
        ))}
        {mesas.length === 0 && (
          <p style={{ color: '#9a9a9a', position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)' }}>
            Sin mesas. Añadelas desde la tabla mesas en Supabase.
          </p>
        )}
      </div>
      <div style={{ display: 'flex', gap: 16, marginTop: 12 }}>
        <p style={{ color: '#9a9a9a', fontSize: 12 }}>Arrastrar: mover mesa · Click: cambiar estado · Doble click: check-in rapido</p>
      </div>
    </div>
  );
}
