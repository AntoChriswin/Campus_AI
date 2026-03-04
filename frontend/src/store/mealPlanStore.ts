import { create } from 'zustand';
import {
    generateMealPlan, getAllMealPlans, getMealPlanById,
    getActiveMealPlan, setActivePlan as apiSetActive,
    deleteMealPlan as apiDelete, acceptMealPlan, syncMealPlanWithBudget,
    getTodayPlannedMeals as apiGetToday, orderPlannedMeal as apiOrderPlanned
} from '../api/mealPlan.api';

interface MealPlanSummary {
    id: string;
    name: string;
    duration: string;
    totalBudget: number;
    estimatedCost: number;
    status: 'DRAFT' | 'ACTIVE' | 'ARCHIVED';
    createdAt: string;
    _count: { days: number };
}

interface MealPlanState {
    plans: MealPlanSummary[];
    selectedPlan: any | null;
    todayMeals: any[] | null;
    generating: boolean;
    error: string | null;
    loading: boolean;

    fetchAll: () => Promise<void>;
    fetchToday: () => Promise<void>;
    orderMeal: (slotId: string) => Promise<void>;
    fetchById: (id: string) => Promise<void>;
    generate: (duration: string, totalBudget: number) => Promise<void>;
    syncWithBudget: () => Promise<void>;
    setActive: (id: string) => Promise<void>;
    deleteById: (id: string) => Promise<void>;
    accept: () => Promise<void>;
}

export const useMealPlanStore = create<MealPlanState>((set, get) => ({
    plans: [],
    selectedPlan: null,
    todayMeals: null,
    generating: false,
    error: null,
    loading: false,

    fetchAll: async () => {
        set({ loading: true });
        try {
            const res = await getAllMealPlans();
            set({ plans: res.data.data, loading: false });
        } catch {
            set({ loading: false });
        }
    },

    fetchToday: async () => {
        try {
            const res = await apiGetToday();
            set({ todayMeals: res.data.data });
        } catch {
            set({ todayMeals: null });
        }
    },

    orderMeal: async (slotId: string) => {
        try {
            await apiOrderPlanned(slotId);
            // Refresh today's meals to show updated consumption status
            get().fetchToday();
        } catch (err: any) {
            const msg = err?.response?.data?.error?.message || 'Failed to order meal';
            set({ error: msg });
            throw err;
        }
    },

    fetchById: async (id: string) => {
        try {
            const res = await getMealPlanById(id);
            set({ selectedPlan: res.data.data });
        } catch {
            set({ selectedPlan: null });
        }
    },

    generate: async (duration, totalBudget) => {
        set({ generating: true, error: null });
        try {
            const res = await generateMealPlan({ duration, totalBudget });
            const newPlan = res.data.data;
            set({
                selectedPlan: newPlan,
                generating: false,
            });
            // Refresh list
            get().fetchAll();
        } catch (err: any) {
            const msg = err?.response?.data?.error?.message || 'Generation failed';
            set({ generating: false, error: msg });
            throw err;
        }
    },

    syncWithBudget: async () => {
        set({ generating: true, error: null });
        try {
            const res = await syncMealPlanWithBudget();
            const newPlan = res.data.data;
            set({
                selectedPlan: newPlan,
                generating: false,
            });
            // Refresh list
            get().fetchAll();
        } catch (err: any) {
            const msg = err?.response?.data?.error?.message || 'Sync failed';
            set({ generating: false, error: msg });
            throw err;
        }
    },

    setActive: async (id: string) => {
        try {
            await apiSetActive(id);
            // Update plans list locally
            set(s => ({
                plans: s.plans.map(p => ({
                    ...p,
                    status: p.id === id ? 'ACTIVE' as const : (p.status === 'ACTIVE' ? 'ARCHIVED' as const : p.status)
                }))
            }));
            // Refresh today's meals for the Canteen page
            get().fetchToday();
        } catch (err: any) {
            throw err;
        }
    },

    deleteById: async (id: string) => {
        try {
            await apiDelete(id);
            set(s => {
                const isDeletingActive = s.plans.find(p => p.id === id)?.status === 'ACTIVE';
                return {
                    plans: s.plans.filter(p => p.id !== id),
                    selectedPlan: s.selectedPlan?.id === id ? null : s.selectedPlan,
                    // If we deleted the active plan, clear today's meals
                    todayMeals: isDeletingActive ? null : s.todayMeals
                };
            });
        } catch (err: any) {
            throw err;
        }
    },

    accept: async () => {
        try {
            await acceptMealPlan();
        } catch (err: any) {
            throw err;
        }
    },
}));
