import { create } from 'zustand';
import { getActiveBudget } from '../api/budget.api';
import { getPrediction } from '../api/analytics.api';

interface BudgetState {
    activeBudget: any | null;
    prediction: any | null;
    transactions: any[];
    recalibration: any | null;
    loading: boolean;
    fetchActiveBudget: () => Promise<void>;
    fetchPrediction: () => Promise<void>;
    setActiveBudget: (budget: any) => void;
    addTransaction: (tx: any) => void;
}

export const useBudgetStore = create<BudgetState>((set, get) => ({
    activeBudget: null,
    prediction: null,
    transactions: [],
    recalibration: null,
    loading: false,

    fetchActiveBudget: async () => {
        set({ loading: true });
        try {
            const res = await getActiveBudget();
            set({ activeBudget: res.data.data });
        } catch {
            set({ activeBudget: null });
        } finally {
            set({ loading: false });
        }
    },

    fetchPrediction: async () => {
        try {
            const res = await getPrediction();
            set({ prediction: res.data.data });
        } catch {
            set({ prediction: null });
        }
    },

    setActiveBudget: (budget) => set({ activeBudget: budget }),

    addTransaction: (tx) => {
        set(state => ({
            transactions: [tx, ...state.transactions]
        }));
        // Re-fetch budget and prediction after any transaction
        get().fetchActiveBudget();
        get().fetchPrediction();
    }
}));
