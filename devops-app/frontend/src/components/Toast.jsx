import React from 'react';
import { CheckCircle, AlertCircle, XCircle, Info } from 'lucide-react';

const TYPES = {
  success: { icon: CheckCircle, color: 'var(--success)', bg: 'rgba(16,217,138,0.1)', border: 'rgba(16,217,138,0.25)' },
  error: { icon: XCircle, color: 'var(--danger)', bg: 'rgba(255,77,109,0.1)', border: 'rgba(255,77,109,0.25)' },
  warning: { icon: AlertCircle, color: 'var(--warning)', bg: 'rgba(245,166,35,0.1)', border: 'rgba(245,166,35,0.25)' },
  info: { icon: Info, color: 'var(--accent)', bg: 'rgba(79,142,247,0.1)', border: 'rgba(79,142,247,0.25)' },
};

export default function Toast({ message, type = 'success' }) {
  const { icon: Icon, color, bg, border } = TYPES[type] || TYPES.info;
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 10,
      background: bg, border: `1px solid ${border}`,
      borderRadius: 10, padding: '12px 16px',
      minWidth: 260, maxWidth: 380,
      animation: 'slideIn 0.3s ease',
      backdropFilter: 'blur(12px)',
    }}>
      <Icon size={16} color={color} style={{ flexShrink: 0 }} />
      <span style={{ fontSize: 13, color: 'var(--text-primary)', fontWeight: 500 }}>{message}</span>
    </div>
  );
}
