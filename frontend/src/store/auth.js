import { create } from 'zustand';
import { authAPI } from '../services/api';

export const useAuth = create((set, get) => ({
  token: localStorage.getItem('token') || '',
  user: JSON.parse(localStorage.getItem('user') || 'null'),
  error: null,
  loading: false,
  isAuthenticated: !!localStorage.getItem('token'),

  login: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const { token, user } = await authAPI.login(email, password);
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      set({ token, user, error: null, isAuthenticated: true });
      return { success: true };
    } catch (error) {
      set({ error: error.message || 'Login failed', isAuthenticated: false });
      return { success: false, error: error.message };
    } finally {
      set({ loading: false });
    }
  },

  register: async (userData) => {
    set({ loading: true, error: null });
    try {
      const { token, user } = await authAPI.register(userData);
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      set({ token, user, error: null, isAuthenticated: true });
      return { success: true };
    } catch (error) {
      set({ error: error.message || 'Registration failed' });
      return { success: false, error: error.message };
    } finally {
      set({ loading: false });
    }
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    set({ token: '', user: null, error: null, isAuthenticated: false });
  },

  checkAuth: async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      set({ isAuthenticated: false });
      return false;
    }

    try {
      const user = await authAPI.getMe();
      set({ user, token, isAuthenticated: true });
      return true;
    } catch (error) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      set({ token: '', user: null, isAuthenticated: false });
      return false;
    }
  },
}));
