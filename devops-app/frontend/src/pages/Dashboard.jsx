import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area } from 'recharts';
import { taskAPI } from '../services/api.js';
import { CheckCircle2, Clock, BarChart3, Flame, ArrowUpRight, Database, Server, Cpu } from 'lucide-react';

const PRIORITY_COLORS = { critical: '#ff2d55', high: '#ff8c42', medium: '#4f8ef7', low: '#10d98a' };
const STATUS_COLORS = { todo: '#4a5e82', in_progress: '#4f8ef7', review: '#9b72f7', done: '#10d98a' };

const activityData = [
  { day: 'Mon', commits: 12, deploys: 2, tests: 45 },
  { day: 'Tue', commits: 8, deploys: 1, tests: 32 },
  { day: 'Wed', commits: 19, deploys: 3, tests: 67 },
  { day: 'Thu', commits: 6, deploys: 1, tests: 28 },
  { day: 'Fri', commits: 24, deploys: 4, tests: 89 },
  { day: 'Sat', commits: 5, deploys: 0, tests: 15 },
  { day: 'Sun', commits: 11, deploys: 2, tests: 43 },
];

function StatCard({ icon: Icon, label, value, sub, color = 'var(--accent)' }) {
  return (
    <div style={{
      background: 'var(--bg-card)',
      border: '1px solid var(--border)',
      borderRadius: 'var(--radius-lg)',
      padding: '20px 22px',
      display: 'flex',
      flexDirection: 'column',
      gap: 12,
      animation: 'fadeIn 0.5s ease forwards',
      transition: 'border-color 0.2s, box-shadow 0.2s',
    }}
      onMouseEnter={e => {
        e.currentTarget.style.borderColor = color;
        e.currentTarget.style.boxShadow = `0 0 20px ${color}22`;
      }}
      onMouseLeave={e => {
        e.currentTarget.style.borderColor = 'var(--border)';
        e.currentTarget.style.boxShadow = 'none';
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ background: `${color}18`, borderRadius: 10, padding: 10, border: `1px solid ${color}28` }}>
          <Icon size={18} color={color} />
        </div>
        <ArrowUpRight size={14} color="var(--text-muted)" />
      </div>
      <div>
        <div style={{ fontSize: 28, fontWeight: 700, fontFamily: 'var(--font-mono)', color: 'var(--text-primary)', lineHeight: 1 }}>
          {value ?? <span className="skeleton" style={{ display: 'inline-block', width: 60, height: 28 }} />}
        </div>
        <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>{label}</div>
        {sub && <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2, fontFamily: 'var(--font-mono)' }}>{sub}</div>}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    taskAPI.getStats()
      .then(r => setStats(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const pieData = stats ? [
    { name: 'Todo', value: parseInt(stats.todo), color: STATUS_COLORS.todo },
    { name: 'In Progress', value: parseInt(stats.in_progress), color: STATUS_COLORS.in_progress },
    { name: 'Review', value: parseInt(stats.review), color: STATUS_COLORS.review },
    { name: 'Done', value: parseInt(stats.done), color: STATUS_COLORS.done },
  ] : [];

  const prioData = stats ? [
    { name: 'Critical', value: parseInt(stats.critical), fill: PRIORITY_COLORS.critical },
    { name: 'High', value: parseInt(stats.high), fill: PRIORITY_COLORS.high },
  ] : [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Header */}
      <div>
        <h2 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-primary)' }}>
          Project Overview
        </h2>
        <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4, fontFamily: 'var(--font-mono)' }}>
          DevOps Dashboard · Dockerized Production App
        </p>
      </div>

      {/* Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
        <StatCard icon={BarChart3} label="Total Tasks" value={stats?.total} sub="All sprints" color="var(--accent)" />
        <StatCard icon={Clock} label="In Progress" value={stats?.in_progress} sub="Active now" color="var(--purple)" />
        <StatCard icon={CheckCircle2} label="Completed" value={stats?.done} sub="This sprint" color="var(--success)" />
        <StatCard icon={Flame} label="Critical" value={stats?.critical} sub="Need attention" color="var(--critical)" />
      </div>

      {/* Charts Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 16 }}>
        {/* Activity Chart */}
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: 20 }}>
          <div style={{ marginBottom: 16 }}>
            <h3 style={{ fontSize: 15, fontWeight: 600 }}>Weekly Activity</h3>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', marginTop: 2 }}>Commits · Deploys · Tests</p>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={activityData} barSize={8} barGap={4}>
              <XAxis dataKey="day" tick={{ fill: '#4a5e82', fontSize: 11, fontFamily: 'Space Mono' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#4a5e82', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: '#162038', border: '1px solid #1e2d4a', borderRadius: 8, fontSize: 12 }}
                labelStyle={{ color: '#e2e8f5', fontFamily: 'Space Mono' }}
              />
              <Bar dataKey="commits" fill="#4f8ef7" radius={[4, 4, 0, 0]} />
              <Bar dataKey="deploys" fill="#9b72f7" radius={[4, 4, 0, 0]} />
              <Bar dataKey="tests" fill="#1edfb4" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Task Status Pie */}
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: 20 }}>
          <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 4 }}>Task Status</h3>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', marginBottom: 16 }}>Distribution</p>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={3} dataKey="value">
                {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Tooltip contentStyle={{ background: '#162038', border: '1px solid #1e2d4a', borderRadius: 8, fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {pieData.map((d) => (
              <div key={d.name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                  <span style={{ width: 8, height: 8, borderRadius: 2, background: d.color, display: 'inline-block' }} />
                  <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{d.name}</span>
                </div>
                <span style={{ fontSize: 12, fontFamily: 'var(--font-mono)', color: 'var(--text-primary)', fontWeight: 600 }}>{d.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Stack Info */}
      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: 20 }}>
        <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16 }}>Tech Stack</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
          {[
            { icon: Server, label: 'Node.js', tag: 'v20-alpine', color: '#339933' },
            { icon: Database, label: 'PostgreSQL', tag: 'v16', color: '#336791' },
            { icon: Cpu, label: 'Redis', tag: 'v7-alpine', color: '#dc382d' },
            { icon: BarChart3, label: 'Nginx', tag: 'alpine', color: '#009639' },
          ].map(({ icon: Icon, label, tag, color }) => (
            <div key={label} style={{
              background: 'var(--bg-elevated)', border: '1px solid var(--border)',
              borderRadius: 10, padding: '14px 16px',
              display: 'flex', flexDirection: 'column', gap: 8,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Icon size={16} color={color} />
                <span style={{ fontWeight: 600, fontSize: 13 }}>{label}</span>
              </div>
              <span style={{
                fontSize: 10, fontFamily: 'var(--font-mono)',
                background: `${color}18`, color, padding: '2px 8px',
                borderRadius: 999, border: `1px solid ${color}30`, alignSelf: 'flex-start',
              }}>
                {tag}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
