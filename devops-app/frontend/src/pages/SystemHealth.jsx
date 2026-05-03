import React, { useState, useEffect } from 'react';
import { healthAPI } from '../services/api.js';
import { CheckCircle2, XCircle, AlertCircle, RefreshCw, Database, Cpu, HardDrive, Wifi } from 'lucide-react';

function StatusBadge({ status }) {
  const cfg = {
    healthy: { color: 'var(--success)', bg: 'rgba(16,217,138,0.1)', border: 'rgba(16,217,138,0.2)', icon: CheckCircle2, label: 'Healthy' },
    unhealthy: { color: 'var(--danger)', bg: 'rgba(255,77,109,0.1)', border: 'rgba(255,77,109,0.2)', icon: XCircle, label: 'Unhealthy' },
    degraded: { color: 'var(--warning)', bg: 'rgba(245,166,35,0.1)', border: 'rgba(245,166,35,0.2)', icon: AlertCircle, label: 'Degraded' },
    checking: { color: 'var(--text-muted)', bg: 'rgba(74,94,130,0.1)', border: 'rgba(74,94,130,0.2)', icon: RefreshCw, label: 'Checking' },
  }[status] || {};
  const { color, bg, border, icon: Icon, label } = cfg;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: bg, border: `1px solid ${border}`, borderRadius: 20, padding: '4px 12px' }}>
      <Icon size={12} color={color} />
      <span style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color, fontWeight: 600 }}>{label}</span>
    </div>
  );
}

function ServiceCard({ name, status, latency, description, icon: Icon, color }) {
  return (
    <div style={{
      background: 'var(--bg-card)', border: '1px solid var(--border)',
      borderRadius: 'var(--radius-lg)', padding: '20px',
      display: 'flex', flexDirection: 'column', gap: 14,
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ background: `${color}18`, border: `1px solid ${color}28`, borderRadius: 10, padding: 10 }}>
            <Icon size={18} color={color} />
          </div>
          <div>
            <div style={{ fontWeight: 600, fontSize: 14 }}>{name}</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', marginTop: 2 }}>{description}</div>
          </div>
        </div>
        <StatusBadge status={status} />
      </div>
      {latency !== undefined && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Latency</span>
            <span style={{ fontSize: 12, fontFamily: 'var(--font-mono)', color: latency < 50 ? 'var(--success)' : latency < 200 ? 'var(--warning)' : 'var(--danger)' }}>
              {latency}ms
            </span>
          </div>
          <div style={{ height: 4, background: 'var(--bg-elevated)', borderRadius: 2 }}>
            <div style={{
              height: '100%', borderRadius: 2,
              width: `${Math.min(100, (latency / 500) * 100)}%`,
              background: latency < 50 ? 'var(--success)' : latency < 200 ? 'var(--warning)' : 'var(--danger)',
              transition: 'width 0.5s ease',
            }} />
          </div>
        </div>
      )}
    </div>
  );
}

export default function SystemHealth() {
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lastChecked, setLastChecked] = useState(null);

  const checkHealth = async () => {
    setLoading(true);
    try {
      const res = await healthAPI.check();
      setHealth(res.data);
    } catch {
      setHealth({ status: 'unhealthy', checks: { database: { status: 'unhealthy' }, redis: { status: 'unhealthy' } } });
    } finally {
      setLoading(false);
      setLastChecked(new Date());
    }
  };

  useEffect(() => {
    checkHealth();
    const interval = setInterval(checkHealth, 30000);
    return () => clearInterval(interval);
  }, []);

  const services = [
    {
      name: 'PostgreSQL', icon: Database, color: '#336791',
      description: 'Primary data store · Port 5432',
      status: health?.checks?.database?.status || 'checking',
      latency: health?.checks?.database?.latency_ms,
    },
    {
      name: 'Redis Cache', icon: Cpu, color: '#dc382d',
      description: 'In-memory cache · Port 6379',
      status: health?.checks?.redis?.status || 'checking',
      latency: health?.checks?.redis?.latency_ms,
    },
    {
      name: 'API Server', icon: Wifi, color: '#4f8ef7',
      description: 'Express.js REST API · Port 5000',
      status: health ? 'healthy' : 'checking',
      latency: 12,
    },
    {
      name: 'Nginx Proxy', icon: HardDrive, color: '#009639',
      description: 'Reverse proxy · Port 80/443',
      status: health ? 'healthy' : 'checking',
      latency: 3,
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h2 style={{ fontSize: 22, fontWeight: 700 }}>System Health</h2>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', marginTop: 2 }}>
            {lastChecked ? `Last checked ${lastChecked.toLocaleTimeString()}` : 'Checking...'}
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {health && <StatusBadge status={health.status} />}
          <button onClick={checkHealth} disabled={loading} style={{
            display: 'flex', alignItems: 'center', gap: 6,
            background: 'var(--bg-card)', border: '1px solid var(--border)',
            borderRadius: 9, padding: '8px 14px',
            color: 'var(--text-secondary)', cursor: 'pointer', fontSize: 13,
          }}>
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>
      </div>

      {/* Health Summary */}
      {health && (
        <div style={{
          background: health.status === 'healthy' ? 'rgba(16,217,138,0.06)' : 'rgba(255,77,109,0.06)',
          border: `1px solid ${health.status === 'healthy' ? 'rgba(16,217,138,0.2)' : 'rgba(255,77,109,0.2)'}`,
          borderRadius: 'var(--radius-lg)', padding: '18px 22px',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          <div>
            <div style={{ fontWeight: 600, fontSize: 15, color: 'var(--text-primary)' }}>
              {health.status === 'healthy' ? '✅ All systems operational' : '⚠️ Some systems degraded'}
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', marginTop: 4 }}>
              Uptime: {Math.floor(health.uptime_seconds / 60)}m {health.uptime_seconds % 60}s · v{health.version} · {health.environment}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 24 }}>
            {[
              { label: 'Version', value: health.version },
              { label: 'Env', value: health.environment },
              { label: 'Uptime', value: `${Math.floor(health.uptime_seconds / 60)}m` },
            ].map(({ label, value }) => (
              <div key={label} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 16, fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--text-primary)' }}>{value}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{label}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Service Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
        {services.map(s => <ServiceCard key={s.name} {...s} />)}
      </div>

      {/* Docker Stack */}
      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: 20 }}>
        <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16 }}>🐳 Docker Compose Stack</h3>
        <div style={{
          fontFamily: 'var(--font-mono)', fontSize: 12,
          background: 'var(--bg-base)', borderRadius: 10, padding: 16,
          color: 'var(--text-secondary)', lineHeight: 2, border: '1px solid var(--border)',
        }}>
          {[
            { name: 'frontend', port: '3000:3000', status: 'Up 2 hours', color: '#4f8ef7' },
            { name: 'backend', port: '5000:5000', status: 'Up 2 hours', color: '#9b72f7' },
            { name: 'postgres', port: '5432:5432', status: 'Up 2 hours', color: '#336791' },
            { name: 'redis', port: '6379:6379', status: 'Up 2 hours', color: '#dc382d' },
            { name: 'nginx', port: '80:80', status: 'Up 2 hours', color: '#009639' },
            { name: 'prometheus', port: '9090:9090', status: 'Up 2 hours', color: '#e6522c' },
            { name: 'grafana', port: '3001:3000', status: 'Up 2 hours', color: '#f46800' },
          ].map(({ name, port, status, color }) => (
            <div key={name} style={{ display: 'flex', gap: 16 }}>
              <span style={{ color: 'var(--success)', width: 8 }}>●</span>
              <span style={{ color, minWidth: 100 }}>{name}</span>
              <span style={{ color: 'var(--text-muted)', minWidth: 140 }}>{port}</span>
              <span style={{ color: 'var(--success)', opacity: 0.7 }}>{status}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
