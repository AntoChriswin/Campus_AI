import { create } from 'zustand';
import { getAllCanteens } from '../api/canteen.api';
import { searchMenuItems } from '../api/menu.api';

interface CanteenState {
    canteens: any[];
    searchResults: any[];
    loading: boolean;
    searchLoading: boolean;
    fetchCanteens: (block?: string) => Promise<void>;
    searchMenu: (params: any) => Promise<void>;
}

export const useCanteenStore = create<CanteenState>((set) => ({
    canteens: [],
    searchResults: [],
    loading: false,
    searchLoading: false,

    fetchCanteens: async (block) => {
        set({ loading: true });
        try {
            const res = await getAllCanteens(block);
            set({ canteens: res.data.data });
        } catch { set({ canteens: [] }); }
        finally { set({ loading: false }); }
    },

    searchMenu: async (params) => {
        set({ searchLoading: true });
        try {
            const res = await searchMenuItems(params);
            set({ searchResults: res.data.data.items });
        } catch { set({ searchResults: [] }); }
        finally { set({ searchLoading: false }); }
    }
}));
