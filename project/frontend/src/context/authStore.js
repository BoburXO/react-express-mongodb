import { create } from 'zustand';
import api from '../utils/api';

const useAuthStore = create((set, get) => ({
  user: null,
  token: localStorage.getItem('token') || null,
  loading: false,
  error: null,

  setToken: (token) => {
    localStorage.setItem('token', token);
    set({ token });
  },

  clearAuth: () => {
    localStorage.removeItem('token');
    set({ user: null, token: null });
  },

  register: async (data) => {
    set({ loading: true, error: null });
    try {
      const res = await api.post('/auth/register', data);
      get().setToken(res.data.token);
      set({ user: res.data.user, loading: false });
      return { success: true };
    } catch (err) {
      const message = err.response?.data?.message || 'Xatolik yuz berdi';
      set({ error: message, loading: false });
      return { success: false, message };
    }
  },

  login: async (data) => {
    set({ loading: true, error: null });
    try {
      const res = await api.post('/auth/login', data);
      get().setToken(res.data.token);
      set({ user: res.data.user, loading: false });
      return { success: true };
    } catch (err) {
      const message = err.response?.data?.message || 'Xatolik yuz berdi';
      set({ error: message, loading: false });
      return { success: false, message };
    }
  },

  fetchMe: async () => {
    if (!get().token) return;
    try {
      const res = await api.get('/auth/me');
      set({ user: res.data.user });
    } catch {
      get().clearAuth();
    }
  },

  logout: () => {
    get().clearAuth();
  },
}));

export default useAuthStore;
