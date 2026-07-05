import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export default function QRScanner({ restaurantId }) {
  const [mesaId, setMesaId] = useState('');
  const [mesa, setMesa] = useState(null);
  const [resultado, setResultado] = useState(null);
  const [nfcSupport, setNfcSupport] = useState(false);

  useEffect(() => {
    setNfcSupport('NDEFReader' in window);
  }, []);

  const buscarMesa = async (id) => {
    const { data } = await supabase.from('mesas').select('*').eq('id', id).eq('restaurant_id', restaurantId).single();
    if (data) {
      setMesa(data);
      setResultado(null);
    } else {
      setMesa(null);
      setResultado({ tipo: 'error', msg: 'Mesa no encontrada en este restaurante' });
    }
  };

  const hacerCheckin = async () => {
    if (!mesa) return;
    const hoy = new Date().toISOString().slice(0, 10);
    const hora = new Date().toTimeString().slice(0, 5);

    const { data: reserva } = await supabase.from('reservas').select('*')
      .eq('mesa_id', mesa.id).eq('fecha', hoy).eq('estado', 'confirmada').single();

    if (reserva) {
      await supabase.from('reservas').update({ estado: 'checkin' }).eq('id', reserva.id);
      await supabase.from('mesas').update({ estado: 'ocupada' }).eq('id', mesa.id);
      setResultado({ tipo: 'ok', msg: `Check-in realizado. Reserva de ${reserva.nombre_cliente} confirmada.` });
    } else {
      const { error } = await supabase.from('reservas').insert({
        restaurant_id: restaurantId, mesa_id: mesa.id,
        nombre_cliente: 'Walk-in', comensales: mesa.capacidad,
        fecha: hoy, hora, canal: 'manual', estado: 'checkin',
      });
      if (!error) {
        await supabase.from('mesas').update({ estado: 'ocupada' }).eq('id', mesa.id);
        setResultado({ tipo: 'ok', msg: 'Mesa marcada como ocupada (Walk-in).' });
      } else {
        setResultado({ tipo: 'error', msg: 'Error al registrar: ' + error.message });
      }
    }
    setMesa(null);
    setMesaId('');
  };

  const escanearNFC = async () => {
    try {
      const reader = new NDEFReader();
      await reader.scan();
      reader.onreading = (event) => {
        const record = event.message.records[0];
        const decoder = new TextDecoder('utf-8');
        const id = decoder.decode(record.data);
        setMesaId(id);
        buscarMesa(id);
      };
      setResultado({ tipo: 'info', msg: 'Acerca el telefono al tag NFC de la mesa...' });
    } catch (err) {
      setResultado({ tipo: 'error', msg: 'Error NFC: ' + err.message });
    }
  };

  const leerURL = () => {
    const params = new URLSearchParams(window.location.search);
    const m = params.get('mesa');
    const r = params.get('restaurant');
    if (m) {
      setMesaId(m);
      buscarMesa(m);
    }
  };

  useEffect(() => { leerURL(); }, []);

  return (
    <div>
      <h2 style={{ marginBottom: 16 }}>Check-in QR / NFC</h2>
      <p style={{ color: '#9a9a9a', marginBottom: 16, fontSize: 14 }}>
        Escanea el codigo QR de la mesa o usa NFC para marcarla como ocupada automaticamente.
      </p>

      <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
        <input
          style={{
            flex: 1, background: '#161616', border: '1px solid #262626', color: '#f2f2f2',
            padding: '10px 14px', borderRadius: 8, fontSize: 14,
          }}
          placeholder="ID de la mesa (o escanea QR)"
          value={mesaId}
          onChange={(e) => setMesaId(e.target.value)}
        />
        <button onClick={() => buscarMesa(mesaId)}
          style={{ background: '#39ff8a', color: '#000', border: 'none', padding: '10px 20px', borderRadius: 8, cursor: 'pointer', fontWeight: 700 }}>
          Buscar
        </button>
        {nfcSupport && (
          <button onClick={escanearNFC}
            style={{ background: '#4A9EFF', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: 8, cursor: 'pointer', fontWeight: 700 }}>
            NFC
          </button>
        )}
      </div>

      {mesa && (
        <div style={{ background: '#161616', border: '1px solid #262626', borderRadius: 10, padding: 20, marginBottom: 16 }}>
          <h3 style={{ marginBottom: 8 }}>Mesa #{mesa.numero}</h3>
          <p style={{ color: '#9a9a9a', marginBottom: 4 }}>Capacidad: {mesa.capacidad} personas</p>
          <p style={{ color: '#9a9a9a', marginBottom: 16 }}>Estado actual: <span style={{ color: '#39ff8a' }}>{mesa.estado}</span></p>
          <button onClick={hacerCheckin}
            style={{
              background: '#39ff8a', color: '#000', border: 'none', padding: '12px 28px',
              borderRadius: 8, cursor: 'pointer', fontWeight: 800, fontSize: 15,
            }}>
            Confirmar Check-in
          </button>
        </div>
      )}

      {resultado && (
        <div style={{
          background: resultado.tipo === 'ok' ? '#1b3a28' : resultado.tipo === 'error' ? '#3a1b1b' : '#1b2a3a',
          border: `1px solid ${resultado.tipo === 'ok' ? '#39ff8a' : resultado.tipo === 'error' ? '#FF4444' : '#4A9EFF'}`,
          color: resultado.tipo === 'ok' ? '#39ff8a' : resultado.tipo === 'error' ? '#FF4444' : '#4A9EFF',
          padding: 12, borderRadius: 8, fontWeight: 600,
        }}>
          {resultado.msg}
        </div>
      )}

      <div style={{ marginTop: 24, padding: 16, background: '#161616', borderRadius: 10, border: '1px solid #262626' }}>
        <h3 style={{ marginBottom: 8, fontSize: 14, color: '#9a9a9a' }}>URLs de prueba (accede desde el navegador)</h3>
        <p style={{ color: '#9a9a9a', fontSize: 12, fontFamily: 'monospace', wordBreak: 'break-all' }}>
          {window.location.origin}/?mesa=ID_DE_MESA&restaurant={restaurantId}
        </p>
      </div>
    </div>
  );
}
