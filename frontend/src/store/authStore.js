import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      token: null,
      login: (user, token) => set({ user, token }),
      logout: () => set({ user: null, token: null }),
      setUser: (user) => set((s) => ({ ...s, user })),
    }),
    { name: 'auth-storage' }
  )
);

// Selector para isAuthenticated (derivado de token)
export const useIsAuthenticated = () => useAuthStore((state) => !!state.token);
