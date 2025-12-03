import { create } from 'zustand';
import { User } from '../types';
import { apiClient } from '../lib/api';

interface AuthState {
  user: User | null;
  loading: boolean;
  setUser: (user: User | null) => void;
  signOut: () => Promise<void>;
  checkSession: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: true,
  setUser: (user) => set({ user }),
  signOut: async () => {
    apiClient.setToken(null);
    set({ user: null });
  },
  checkSession: async () => {
    try {
      const { user } = await apiClient.getCurrentUser();
      if (user) {
        set({ user: user as User, loading: false });
      } else {
        set({ user: null, loading: false });
      }
    } catch (error) {
      console.error('Error checking session:', error);
      set({ user: null, loading: false });
    }
  },
}));

