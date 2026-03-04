import api from './auth.api';

export const generateMealPlan = (data: { duration: string; totalBudget: number }) =>
    api.post('/meal-plans/generate', data);

export const syncMealPlanWithBudget = () =>
    api.post('/meal-plans/sync-budget');

export const getTodayPlannedMeals = () =>
    api.get('/meal-plans/today');

export const orderPlannedMeal = (slotId: string) =>
    api.post('/meal-plans/order-planned', { slotId });

export const getAllMealPlans = () => api.get('/meal-plans');

export const getMealPlanById = (id: string) => api.get(`/meal-plans/${id}`);

export const getActiveMealPlan = () => api.get('/meal-plans/active');

export const setActivePlan = (id: string) => api.post(`/meal-plans/${id}/activate`);

export const deleteMealPlan = (id: string) => api.delete(`/meal-plans/${id}`);

export const acceptMealPlan = () => api.post('/meal-plans/accept');

export const regenerateSlot = (data: { slotId: string; excludeMenuItemIds?: string[] }) =>
    api.post('/meal-plans/regenerate-slot', data);

export const isAIEnabled = async (): Promise<boolean> => {
    try {
        const res = await api.get('/meal-plans/ai-status');
        return res.data?.data?.aiEnabled || false;
    } catch {
        return false;
    }
};
