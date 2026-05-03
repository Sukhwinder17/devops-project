import React, { useState, useEffect, useContext } from 'react';
import { taskAPI } from '../services/api.js';
import { ToastContext } from '../App.jsx';
import { Plus, Trash2, Tag, AlertTriangle, Loader, ArrowRight } from 'lucide-react';

const COLUMNS = [
  { id: 'todo', label: 'To Do', color: '#4a5e82' },
  { id: 'in_progress', label: 'In Progress', color: '#4f8ef7' },
  { id: 'review', label: 'Review', color: '#9b72f7' },
  { id: 'done', label: 'Done', color: '#10d98a' },
];

const PRIORITY_META = {
  critical: { color: '#ff2d55', label: '🔴 Critical' },
  high: { color: '#ff8c42', label: '🟠 High' },
  medium: { color: '#4f8ef7', label: '🔵 Medium' },
  low: { color: '#10d98a', label: '🟢 Low' },
};

const NEXT_STATUS = { todo: 'in_progress', in_progress: 'review', review: 'done', done: null };

function TaskCard({ task, onDelete, onMove }) {
  const { color, label } = PRIORITY_META[task.priority] || PRIORITY_META.medium;
  return (
    <div style={{
      background: 'var(--bg-elevated)',
      border: `1px solid var(--border)`,
      borderLeft: `3px solid ${color}`,
      borderRadius: 10,
      padding: '12px 14px',
      display: 'flex',
      flexDirection: 'column',
      gap: 8,
      cursor: 'default',
      transition: 'border-color 0.15s, transform 0.15s',
    }}
      onMouseEnter={e => { e.currentTarget.style.borderColor = color; e.currentTarget.style.transform = 'translateY(-1px)'; }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = 'none'; }}
    >
      <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.4 }}>
        {task.title}
      </div>
      {task.description && (
        <div style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.5, opacity: 0.85 }} className="truncate">
          {task.description}
        </div>
      )}
      {task.tags?.length > 0 && (
        <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
          {task.tags.map(t => (
            <span key={t} style={{
              fontSize: 10, fontFamily: 'var(--font-mono)',
              background: 'rgba(79,142,247,0.1)', color: 'var(--accent)',
              padding: '2px 7px', borderRadius: 999, border: '1px solid rgba(79,142,247,0.2)',
            }}>{t}</span>
          ))}
        </div>
      )}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
        <span style={{ fontSize: 10, fontFamily: 'var(--font-mono)', color, opacity: 0.9 }}>{label}</span>
        <div style={{ display: 'flex', gap: 6 }}>
          {NEXT_STATUS[task.status] && (
            <button
              onClick={() => onMove(task.id, NEXT_STATUS[task.status])}
              style={{
                background: 'transparent', border: '1px solid var(--border)',
                borderRadius: 6, padding: '3px 6px', cursor: 'pointer',
                color: 'var(--text-muted)', display: 'flex', alignItems: 'center',
              }}
              title="Move to next stage"
            >
              <ArrowRight size={12} />
            </button>
          )}
          <button
            onClick={() => onDelete(task.id)}
            style={{
              background: 'transparent', border: '1px solid var(--border)',
              borderRadius: 6, padding: '3px 6px', cursor: 'pointer', color: 'var(--text-muted)',
            }}
          >
            <Trash2 size={12} />
          </button>
        </div>
      </div>
    </div>
  );
}

function AddTaskModal({ onClose, onAdd }) {
  const [form, setForm] = useState({ title: '', description: '', priority: 'medium', status: 'todo', tags: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!form.title.trim()) return;
    setLoading(true);
    const payload = {
      ...form,
      tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
    };
    await onAdd(payload);
    setLoading(false);
    onClose();
  };

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)',
      backdropFilter: 'blur(6px)', zIndex: 1000,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }} onClick={onClose}>
      <div style={{
        background: 'var(--bg-card)', border: '1px solid var(--border)',
        borderRadius: 16, padding: 28, width: 440,
        display: 'flex', flexDirection: 'column', gap: 16,
      }} onClick={e => e.stopPropagation()}>
        <h3 style={{ fontSize: 16, fontWeight: 700 }}>New Task</h3>
        {[
          { label: 'Title *', key: 'title', type: 'text', placeholder: 'e.g. Setup Kubernetes cluster' },
          { label: 'Description', key: 'description', type: 'textarea', placeholder: 'Task details...' },
          { label: 'Tags (comma-separated)', key: 'tags', type: 'text', placeholder: 'docker, devops, nginx' },
        ].map(({ label, key, type, placeholder }) => (
          <div key={key} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <label style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 500 }}>{label}</label>
            {type === 'textarea' ? (
              <textarea
                value={form[key]} rows={3} placeholder={placeholder}
                onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))}
                style={{
                  background: 'var(--bg-elevated)', border: '1px solid var(--border)',
                  borderRadius: 8, padding: '9px 12px', color: 'var(--text-primary)',
                  fontSize: 13, resize: 'vertical', fontFamily: 'var(--font-sans)', outline: 'none',
                }}
              />
            ) : (
              <input
                value={form[key]} placeholder={placeholder} type="text"
                onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))}
                style={{
                  background: 'var(--bg-elevated)', border: '1px solid var(--border)',
                  borderRadius: 8, padding: '9px 12px', color: 'var(--text-primary)',
                  fontSize: 13, fontFamily: 'var(--font-sans)', outline: 'none',
                }}
              />
            )}
          </div>
        ))}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          {[
            { label: 'Priority', key: 'priority', options: ['low', 'medium', 'high', 'critical'] },
            { label: 'Status', key: 'status', options: ['todo', 'in_progress', 'review', 'done'] },
          ].map(({ label, key, options }) => (
            <div key={key} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 500 }}>{label}</label>
              <select
                value={form[key]}
                onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))}
                style={{
                  background: 'var(--bg-elevated)', border: '1px solid var(--border)',
                  borderRadius: 8, padding: '9px 12px', color: 'var(--text-primary)',
                  fontSize: 13, outline: 'none', cursor: 'pointer',
                }}
              >
                {options.map(o => <option key={o} value={o}>{o.replace('_', ' ')}</option>)}
              </select>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
          <button onClick={onClose} style={{
            flex: 1, padding: '10px', background: 'transparent',
            border: '1px solid var(--border)', borderRadius: 8,
            color: 'var(--text-secondary)', cursor: 'pointer', fontSize: 13,
          }}>
            Cancel
          </button>
          <button onClick={handleSubmit} disabled={loading} style={{
            flex: 2, padding: '10px',
            background: 'linear-gradient(135deg, var(--accent), var(--purple))',
            border: 'none', borderRadius: 8, color: '#fff',
            cursor: 'pointer', fontSize: 13, fontWeight: 600,
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
          }}>
            {loading ? <Loader size={14} className="animate-spin" /> : <Plus size={14} />}
            Create Task
          </button>
        </div>
      </div>
    </div>
  );
}

export default function TaskBoard() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const { addToast } = useContext(ToastContext);

  const load = async () => {
    try {
      const res = await taskAPI.getAll();
      setTasks(res.data.data || []);
    } catch {
      addToast('Failed to load tasks', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleAdd = async (data) => {
    try {
      const res = await taskAPI.create(data);
      setTasks(prev => [res.data, ...prev]);
      addToast('Task created', 'success');
    } catch {
      addToast('Failed to create task', 'error');
    }
  };

  const handleDelete = async (id) => {
    try {
      await taskAPI.delete(id);
      setTasks(prev => prev.filter(t => t.id !== id));
      addToast('Task deleted', 'warning');
    } catch {
      addToast('Failed to delete', 'error');
    }
  };

  const handleMove = async (id, status) => {
    try {
      const res = await taskAPI.updateStatus(id, status);
      setTasks(prev => prev.map(t => t.id === id ? res.data : t));
      addToast(`Moved to ${status.replace('_', ' ')}`, 'info');
    } catch {
      addToast('Failed to update', 'error');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, height: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: 22, fontWeight: 700 }}>Kanban Board</h2>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', marginTop: 2 }}>
            {tasks.length} tasks · Live database
          </p>
        </div>
        <button onClick={() => setShowModal(true)} style={{
          display: 'flex', alignItems: 'center', gap: 7,
          background: 'linear-gradient(135deg, var(--accent), var(--purple))',
          border: 'none', borderRadius: 9, padding: '9px 18px',
          color: '#fff', cursor: 'pointer', fontSize: 13, fontWeight: 600,
        }}>
          <Plus size={15} /> New Task
        </button>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 200 }}>
          <Loader size={24} color="var(--accent)" className="animate-spin" />
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, flex: 1, overflowX: 'auto' }}>
          {COLUMNS.map(col => {
            const colTasks = tasks.filter(t => t.status === col.id);
            return (
              <div key={col.id} style={{
                background: 'var(--bg-surface)',
                border: `1px solid var(--border)`,
                borderTop: `2px solid ${col.color}`,
                borderRadius: 'var(--radius-lg)',
                display: 'flex',
                flexDirection: 'column',
                maxHeight: 'calc(100vh - 240px)',
                minWidth: 240,
              }}>
                <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: col.color, display: 'inline-block' }} />
                    <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{col.label}</span>
                  </div>
                  <span style={{
                    fontSize: 11, fontFamily: 'var(--font-mono)',
                    background: `${col.color}18`, color: col.color,
                    padding: '2px 8px', borderRadius: 999,
                  }}>{colTasks.length}</span>
                </div>
                <div style={{ flex: 1, overflowY: 'auto', padding: '12px', display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {colTasks.length === 0 ? (
                    <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: 12, padding: '20px 0' }}>
                      No tasks
                    </div>
                  ) : (
                    colTasks.map(task => (
                      <TaskCard key={task.id} task={task} onDelete={handleDelete} onMove={handleMove} />
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showModal && <AddTaskModal onClose={() => setShowModal(false)} onAdd={handleAdd} />}
    </div>
  );
}
