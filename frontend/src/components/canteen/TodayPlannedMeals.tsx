import { useState } from 'react';
import { useMealPlanStore } from '../../store/mealPlanStore';

const SLOT_ICONS: Record<string, string> = {
    BREAKFAST: '🌅',
    LUNCH: '☀️',
    DINNER: '🌙'
};

export function TodayPlannedMeals() {
    const { todayMeals, orderMeal } = useMealPlanStore();
    const [loadingSlot, setLoadingSlot] = useState<string | null>(null);

    if (!todayMeals || todayMeals.length === 0) return null;

    const handleOrder = async (slotId: string) => {
        setLoadingSlot(slotId);
        try {
            await orderMeal(slotId);
        } catch {
            // Error already handled in store
        } finally {
            setLoadingSlot(null);
        }
    };

    return (
        <div className="bg-gradient-to-br from-purple-500/10 via-blue-500/5 to-purple-500/10 border border-purple-400/20 rounded-2xl p-5 mb-6 animate-fade-in">
            <div className="flex items-center justify-between mb-4">
                <div>
                    <h2 className="text-sm font-bold text-white/90 flex items-center gap-2">
                        📅 Today's Planned Meals
                    </h2>
                    <p className="text-[10px] text-white/40 mt-0.5">Order instantly from your AI meal plan</p>
                </div>
                <span className="px-2 py-0.5 bg-purple-500/20 text-purple-300 border border-purple-400/30 rounded-lg text-[10px] font-bold uppercase tracking-wider">
                    Active Plan
                </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {['BREAKFAST', 'LUNCH', 'DINNER'].map(slotType => {
                    const slot = todayMeals.find(s => s.slot === slotType);
                    if (!slot) return null;

                    return (
                        <div key={slot.id} className={`relative glass-card p-3 border transition-all duration-300 ${slot.isConsumed ? 'opacity-50 border-white/5' : 'border-white/10 hover:border-purple-400/30'}`}>
                            <div className="flex justify-between items-start mb-2">
                                <span className="text-[10px] font-bold text-white/30 uppercase tracking-widest flex items-center gap-1">
                                    {SLOT_ICONS[slotType]} {slotType}
                                </span>
                                {slot.isConsumed && (
                                    <span className="text-[10px] font-bold text-emerald-400 flex items-center gap-1">
                                        ✅ Ordered
                                    </span>
                                )}
                            </div>

                            <div className="mb-3">
                                <h4 className="text-sm font-semibold text-white/90 truncate">{slot.menuItem.name}</h4>
                                <p className="text-[10px] text-white/40 truncate">{slot.menuItem.canteen.name}</p>
                            </div>

                            <div className="flex items-center justify-between mt-auto">
                                <span className="text-sm font-bold text-white/80">₹{slot.menuItem.price}</span>
                                {!slot.isConsumed && (
                                    <button
                                        onClick={() => handleOrder(slot.id)}
                                        disabled={!!loadingSlot}
                                        className="px-3 py-1.5 bg-purple-500/20 text-purple-300 border border-purple-400/30 rounded-lg text-[10px] font-bold hover:bg-purple-500/30 disabled:opacity-50 transition-all flex items-center gap-2"
                                    >
                                        {loadingSlot === slot.id ? (
                                            <>
                                                <span className="animate-spin w-2.5 h-2.5 border-2 border-purple-300/30 border-t-purple-300 rounded-full" />
                                                Ordering...
                                            </>
                                        ) : 'Order Now'}
                                    </button>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
