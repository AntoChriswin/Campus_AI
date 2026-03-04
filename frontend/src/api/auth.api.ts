import axios from 'axios';
import { useAuthStore } from '../store/authStore';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    withCredentials: true  // Required to send cookies
});

// Attach access token from store to every request
api.interceptors.request.use(config => {
    const { accessToken } = useAuthStore.getState();
    if (accessToken) {
        config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
});

// Auto-refresh on 401
api.interceptors.response.use(
    res => res,
    async error => {
        const original = error.config;
        if (error.response?.status === 401 && !original._retry) {
            original._retry = true;
            try {
                const { data } = await axios.post(
                    `${import.meta.env.VITE_API_BASE_URL}/auth/refresh`,
                    {},
                    { withCredentials: true }
                );
                const { setAuth, user } = useAuthStore.getState();
                setAuth(user!, data.data.accessToken);
                original.headers.Authorization = `Bearer ${data.data.accessToken}`;
                return api(original);
            } catch {
                useAuthStore.getState().clearAuth();
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

export const registerUser = (data: { name: string; email: string; password: string }) =>
    api.post('/auth/register', data);

export const loginUser = (data: { email: string; password: string }) =>
    api.post('/auth/login', data);

export const logoutUser = () =>
    api.post('/auth/logout');

export const getMe = () =>
    api.get('/auth/me');

export default api;
