import api from './auth.api';

export const getProfile = () => api.get('/profile');

export const completeOnboarding = (data: any) => api.post('/profile/onboarding', data);

export const updateProfile = (data: any) => api.put('/profile', data);
