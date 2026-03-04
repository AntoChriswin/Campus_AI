import api from './auth.api';
export const searchMenuItems = (params: any) => api.get('/menu/search', { params });
export const getRecommendedItems = (slot: string) => api.get('/menu/recommended', { params: { slot } });
export const getMenuItemById = (id: string) => api.get(`/menu/${id}`);
