import React from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import AuthPage from './pages/AuthPage.jsx';
import Dashboard from './pages/Dashboard.jsx';
import { useAuth } from './store/auth.js';

function App() {
  const { token, user, login, logout } = useAuth();
  if (!token) {
    return <AuthPage onAuth={login} />;
  }
  return (
    <div className="min-h-screen bg-gray-100">
      <div className="flex flex-col items-center py-6">
        <h1 className="text-3xl font-bold text-blue-700 mb-2">FixList MVP</h1>
        <p className="text-gray-600 mb-4">Welcome, {user?.name}!</p>
        <button className="bg-red-500 text-white px-4 py-2 rounded mb-4" onClick={logout}>
          Logout
        </button>
        <Dashboard />
      </div>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
