import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
    id: string;
    name: string;
    email: string;
    isOnboarded: boolean;
    year?: string;
    department?: string;
    profile?: Record<string, any>;
}

interface AuthState {
    user: User | null;
    accessToken: string | null;
    isAuthenticated: boolean;
    setAuth: (user: User, token: string) => void;
    updateUser: (user: Partial<User>) => void;
    clearAuth: () => void;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            user: null,
            accessToken: null,
            isAuthenticated: false,
            setAuth: (user, accessToken) => set({ user, accessToken, isAuthenticated: true }),
            updateUser: (partial) => set(s => ({ user: s.user ? { ...s.user, ...partial } : null })),
            clearAuth: () => set({ user: null, accessToken: null, isAuthenticated: false })
        }),
        {
            name: 'campusai-auth',
            // Only persist user info, NOT the access token (security)
            partialize: (state) => ({ user: state.user, isAuthenticated: state.isAuthenticated })
        }
    )
);
