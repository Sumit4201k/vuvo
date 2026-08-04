import { create } from 'zustand';

const savedToken = localStorage.getItem('accessToken');
const savedUser = localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')) : null;

export const useAuthStore = create((set) => ({
  user: savedUser,
  token: savedToken,
  isAuthenticated: !!savedToken,

  setAuth: (user, token) => {
    if (token) {
      localStorage.setItem('accessToken', token);
    }
    if (user) {
      localStorage.setItem('user', JSON.stringify(user));
    }
    set({ user, token: token || localStorage.getItem('accessToken'), isAuthenticated: true });
  },

  logout: () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('user');
    set({ user: null, token: null, isAuthenticated: false });
  },

  updateUser: (updatedUser) => {
    const newUser = { ...JSON.parse(localStorage.getItem('user') || '{}'), ...updatedUser };
    localStorage.setItem('user', JSON.stringify(newUser));
    set({ user: newUser });
  }
}));
