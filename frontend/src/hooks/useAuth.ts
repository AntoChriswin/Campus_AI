import { useEffect, useState } from 'react';
import { useAuthStore } from '../store/authStore';
import { getMe } from '../api/auth.api';

/**
 * Custom hook that handles auth state initialization on app load.
 * Attempts to refresh the access token using the HTTP-only cookie
 * and hydrates the auth store with the current user.
 */
export function useAuth() {
    const { isAuthenticated, user, setAuth, clearAuth } = useAuthStore();
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const initAuth = async () => {
            // If we have a persisted user but no access token (page refresh),
            // try to get a new access token via the refresh endpoint
            if (isAuthenticated && user) {
                try {
                    const res = await getMe();
                    setAuth(res.data.data, useAuthStore.getState().accessToken || '');
                } catch {
                    // Refresh failed — clear auth state
                    clearAuth();
                }
            }
            setLoading(false);
        };

        initAuth();
    }, []);

    return { isAuthenticated, user, loading };
}
