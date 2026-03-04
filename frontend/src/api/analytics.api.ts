import api from './auth.api';

export const getPrediction = () =>
    api.get('/analytics/prediction');

export const simulateBudget = (simulationAmount: number) =>
    api.post('/analytics/simulate', { simulationAmount });

export const getSpendingSnapshots = () =>
    api.get('/analytics/snapshots');
