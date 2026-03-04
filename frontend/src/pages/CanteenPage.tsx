import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCanteenStore } from '../store/canteenStore';
import { useMealPlanStore } from '../store/mealPlanStore';
import { CanteenList } from '../components/canteen/CanteenList';
import { SearchBar } from '../components/canteen/SearchBar';
import { FilterPanel } from '../components/canteen/FilterPanel';
import { TodayPlannedMeals } from '../components/canteen/TodayPlannedMeals';

export default function CanteenPage() {
    const { canteens, fetchCanteens, loading } = useCanteenStore();
    const { fetchToday } = useMealPlanStore();
    const [filters, setFilters] = useState({ q: '', dietTag: '', maxPrice: '', category: '' });

    useEffect(() => { 
        fetchCanteens(); 
        fetchToday();
    }, []);

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950 px-4 py-6">
            <div className="max-w-2xl mx-auto space-y-5">
                <Link to="/dashboard" className="inline-flex items-center gap-1 text-xs text-purple-300 hover:text-purple-200 transition">
                    ← Back to Dashboard
                </Link>
                <div>
                    <h1 className="text-2xl font-bold text-white/95">🍱 Campus Canteens</h1>
                    <p className="text-sm text-white/40 mt-1">Browse menus, check budgets, and find your next meal</p>
                </div>

                <TodayPlannedMeals />

                <SearchBar value={filters.q} onChange={q => setFilters(f => ({ ...f, q }))} />
                <FilterPanel filters={filters} onChange={setFilters} />
                {loading ? (
                    <div className="text-center text-white/30 py-16">
                        <div className="animate-spin w-8 h-8 border-2 border-purple-400/30 border-t-purple-400 rounded-full mx-auto mb-3" />
                        Loading canteens...
                    </div>
                ) : (
                    <CanteenList canteens={canteens} filters={filters} />
                )}
            </div>
        </div>
    );
}
