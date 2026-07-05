import { useState } from 'react';
import Cover from './Cover';
import InboxReservas from './InboxReservas';
import NuevaReserva from './NuevaReserva';
import QRScanner from './QRScanner';
import { useAuth } from '../lib/AuthContext';

const TABS = ['Inbox', 'Cover', 'Nueva Reserva', 'Check-in QR'];

export default function Dashboard() {
  const [tab, setTab] = useState(0);
  const { restaurant, logout } = useAuth();

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header style={{
        background: '#161616', padding: '14px 24px', borderBottom: '1px solid #262626',
        display: 'flex', alignItems: 'center', position: 'sticky', top: 0,
        zIndex: 100, backdropFilter: 'blur(10px)',
        gap: 24,
      }}>
        <span style={{ color: '#39ff8a', fontWeight: 800, fontSize: 18, letterSpacing: 1, whiteSpace: 'nowrap' }}>
          RESERVAS IA
        </span>
        <nav style={{ display: 'flex', gap: 8, flex: 1, overflowX: 'auto' }}>
          {TABS.map((t, i) => (
            <button key={i} onClick={() => setTab(i)}
              style={{
                background: tab === i ? '#39ff8a' : 'transparent',
                color: tab === i ? '#000' : '#9a9a9a',
                border: 'none', padding: '6px 16px', borderRadius: 6,
                cursor: 'pointer', fontWeight: 600, fontSize: 13,
                whiteSpace: 'nowrap', transition: 'all 0.2s',
              }}>
              {t}
            </button>
          ))}
        </nav>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ color: '#9a9a9a', fontSize: 12, fontWeight: 600, textAlign: 'right' }}>
            {restaurant?.nombre}
          </span>
          <button onClick={logout}
            style={{
              background: 'transparent', color: '#FF4444', border: '1px solid #FF4444',
              padding: '4px 12px', borderRadius: 6, cursor: 'pointer', fontSize: 12, fontWeight: 600,
            }}>
            Salir
          </button>
        </div>
      </header>
      <main style={{ padding: 24, maxWidth: 1200, margin: '0 auto', width: '100%', flex: 1 }}>
        {tab === 0 && <InboxReservas restaurantId={restaurant.id} />}
        {tab === 1 && <Cover restaurantId={restaurant.id} />}
        {tab === 2 && <NuevaReserva restaurantId={restaurant.id} />}
        {tab === 3 && <QRScanner restaurantId={restaurant.id} />}
      </main>
      <footer style={{
        padding: '16px 24px', textAlign: 'center', color: '#9a9a9a',
        fontSize: 12, borderTop: '1px solid #262626', marginTop: 40,
      }}>
        Reservas IA &copy; 2026 — Innova and Design — Proyecto Antigravity
      </footer>
    </div>
  );
}
