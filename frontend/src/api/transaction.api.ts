import api from './auth.api';

export const addManualExpense = (data: { amount: number; description: string; note?: string }) =>
    api.post('/transactions/manual', data);

export const getTransactionHistory = (params?: { page?: number; limit?: number; source?: string }) =>
    api.get('/transactions/history', { params });

export const deleteTransaction = (id: string) =>
    api.delete(`/transactions/${id}`);
