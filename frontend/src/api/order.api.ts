import api from './auth.api';
export const placeOrder = (data: any) => api.post('/orders', data);
export const getOrderHistory = (params?: any) => api.get('/orders/history', { params });
export const cancelOrder = (id: string) => api.patch(`/orders/${id}/cancel`);
