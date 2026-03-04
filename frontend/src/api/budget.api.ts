import api from './auth.api';

export const setupBudget = (data: { startDate: string; endDate: string; totalAmount: number; savingsGoal?: number }) =>
    api.post('/budget/setup', data);

export const getActiveBudget = () =>
    api.get('/budget/active');

export const resetBudget = () =>
    api.post('/budget/reset');

export const getRecalibration = () =>
    api.get('/budget/recalibration');
