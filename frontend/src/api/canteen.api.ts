import api from './auth.api';
export const getAllCanteens = (block?: string) => api.get('/canteens', { params: block ? { block } : {} });
export const getCanteenById = (id: string) => api.get(`/canteens/${id}`);
