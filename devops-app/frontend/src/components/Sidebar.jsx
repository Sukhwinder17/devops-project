import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Kanban, Activity, Container, GitBranch, Settings, Zap } from 'lucide-react';

const navItems = [
  { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/tasks', icon: Kanban, label: 'Task Board' },
  { path: '/health', icon: Activity, label: 'System Health' },
];

export default function Sidebar() {
  return (
    <aside style={{
      width: 240,
      background: 'var(--bg-surface)',
      borderRight: '1px solid var(--border)',
      display: 'flex',
      flexDirection: 'column',
      flexShrink: 0,
    }}>
      {/* Logo */}
      <div style={{
        padding: '20px 20px 16px',
        borderBottom: '1px solid var(--border)',
        display: 'flex',
        alignItems: 'center',
        gap: 12,
      }}>
        <div style={{
          width: 38, height: 38,
          background: 'linear-gradient(135deg, var(--accent), var(--purple))',
          borderRadius: 10,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Zap size={20} color="#fff" />
        </div>
        <div>
          <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: 14, color: 'var(--text-primary)', letterSpacing: '-0.5px' }}>
            DevOps
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
            v1.0.0 · prod
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '12px 10px', display: 'flex', flexDirection: 'column', gap: 2 }}>
        <div style={{ fontSize: 10, fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', letterSpacing: '0.1em', padding: '8px 10px 6px', textTransform: 'uppercase' }}>
          Navigation
        </div>
        {navItems.map(({ path, icon: Icon, label }) => (
          <NavLink
            key={path}
            to={path}
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '9px 12px',
              borderRadius: 8,
              textDecoration: 'none',
              fontSize: 14,
              fontWeight: 500,
              color: isActive ? 'var(--accent)' : 'var(--text-secondary)',
              background: isActive ? 'var(--accent-glow)' : 'transparent',
              border: `1px solid ${isActive ? 'rgba(79,142,247,0.2)' : 'transparent'}`,
              transition: 'all 0.15s',
            })}
          >
            <Icon size={16} />
            {label}
          </NavLink>
        ))}

        <div style={{ marginTop: 16, fontSize: 10, fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', letterSpacing: '0.1em', padding: '8px 10px 6px', textTransform: 'uppercase' }}>
          Infrastructure
        </div>
        {[
          { icon: Container, label: 'Docker', badge: 'running' },
          { icon: GitBranch, label: 'CI/CD', badge: 'active' },
        ].map(({ icon: Icon, label, badge }) => (
          <div key={label} style={{
            display: 'flex', alignItems: 'center', gap: 10,
            padding: '9px 12px', borderRadius: 8, cursor: 'default', opacity: 0.7,
          }}>
            <Icon size={16} color="var(--text-muted)" />
            <span style={{ fontSize: 14, color: 'var(--text-muted)', flex: 1 }}>{label}</span>
            <span style={{
              fontSize: 9, fontFamily: 'var(--font-mono)',
              background: 'rgba(16,217,138,0.12)', color: 'var(--success)',
              padding: '2px 7px', borderRadius: 999,
              border: '1px solid rgba(16,217,138,0.2)',
            }}>
              {badge}
            </span>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div style={{
        padding: '14px 20px',
        borderTop: '1px solid var(--border)',
        fontSize: 11,
        fontFamily: 'var(--font-mono)',
        color: 'var(--text-muted)',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Node.js + React</span>
          <span style={{ color: 'var(--success)' }}>● live</span>
        </div>
        <div style={{ marginTop: 4, color: 'var(--text-muted)', opacity: 0.6 }}>
          PostgreSQL · Redis · Nginx
        </div>
      </div>
    </aside>
  );
}
