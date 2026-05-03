import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Bell, RefreshCw, Clock } from 'lucide-react';

const TITLES = {
  '/dashboard': 'Dashboard',
  '/tasks': 'Task Board',
  '/health': 'System Health',
};

export default function Topbar() {
  const location = useLocation();
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header style={{
      height: 60,
      background: 'var(--bg-surface)',
      borderBottom: '1px solid var(--border)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 24px',
      flexShrink: 0,
    }}>
      <div>
        <h1 style={{ fontSize: 18, fontWeight: 600, color: 'var(--text-primary)' }}>
          {TITLES[location.pathname] || 'DevOps App'}
        </h1>
        <p style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
          Production Environment
        </p>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 6,
          fontSize: 12, fontFamily: 'var(--font-mono)', color: 'var(--text-muted)',
        }}>
          <Clock size={13} />
          {time.toLocaleTimeString()}
        </div>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 6,
          background: 'rgba(16,217,138,0.08)',
          border: '1px solid rgba(16,217,138,0.2)',
          borderRadius: 20, padding: '5px 12px',
          fontSize: 12, fontFamily: 'var(--font-mono)', color: 'var(--success)',
        }}>
          <span style={{ width: 6, height: 6, background: 'var(--success)', borderRadius: '50%', display: 'inline-block' }} />
          All systems operational
        </div>
        <button style={{
          background: 'transparent', border: '1px solid var(--border)',
          borderRadius: 8, padding: '6px 8px', cursor: 'pointer', color: 'var(--text-secondary)',
          display: 'flex', alignItems: 'center',
        }}
          onClick={() => window.location.reload()}
        >
          <RefreshCw size={15} />
        </button>
      </div>
    </header>
  );
}
