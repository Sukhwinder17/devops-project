import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Dashboard from './pages/Dashboard.jsx';
import TaskBoard from './pages/TaskBoard.jsx';
import SystemHealth from './pages/SystemHealth.jsx';
import Sidebar from './components/Sidebar.jsx';
import Topbar from './components/Topbar.jsx';
import Toast from './components/Toast.jsx';

export const ToastContext = React.createContext(null);
export const AppContext = React.createContext(null);

function App() {
  const [toasts, setToasts] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const addToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4000);
  };

  return (
    <ToastContext.Provider value={{ addToast }}>
      <AppContext.Provider value={{ sidebarOpen, setSidebarOpen }}>
        <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
          <Sidebar />
          <div style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            transition: 'margin-left 0.3s ease',
          }}>
            <Topbar />
            <main style={{
              flex: 1,
              overflowY: 'auto',
              padding: '24px',
              background: 'var(--bg-base)',
            }}>
              <Routes>
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/tasks" element={<TaskBoard />} />
                <Route path="/health" element={<SystemHealth />} />
              </Routes>
            </main>
          </div>
        </div>
        {/* Toast Notifications */}
        <div style={{
          position: 'fixed', bottom: 24, right: 24,
          display: 'flex', flexDirection: 'column', gap: 10, zIndex: 9999,
        }}>
          {toasts.map((t) => (
            <Toast key={t.id} message={t.message} type={t.type} />
          ))}
        </div>
      </AppContext.Provider>
    </ToastContext.Provider>
  );
}

export default App;
