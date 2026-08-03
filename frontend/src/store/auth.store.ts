import { create } from 'zustand';
import type { UserProfile } from '@/types/auth.types';

interface AuthState {
  user: UserProfile | null;
  isSessionExpired: boolean;
  setUser: (user: UserProfile | null) => void;
  markSessionExpired: () => void;
  clearSessionExpired: () => void;
  reset: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isSessionExpired: false,
  setUser: (user) => set({ user, isSessionExpired: false }),
  markSessionExpired: () => set({ user: null, isSessionExpired: true }),
  clearSessionExpired: () => set({ isSessionExpired: false }),
  reset: () => set({ user: null, isSessionExpired: false }),
}));
