import { ExplainCard } from './ExplainCard';

const SLOT_LABELS: Record<string, { icon: string; label: string }> = {
    BREAKFAST: { icon: '🌅', label: 'Breakfast' },
    LUNCH: { icon: '☀️', label: 'Lunch' },
    DINNER: { icon: '🌙', label: 'Dinner' },
};

interface Props {
    day: any;
    onRegenerateSlot?: (slotId: string) => void;
}

export function DayPlanCard({ day, onRegenerateSlot }: Props) {
    return (
        <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-5 space-y-4">
            <div className="flex justify-between items-center">
                <h3 className="text-sm font-bold text-white/90">
                    Day {day.dayNumber} — {new Date(day.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                </h3>
                <span className="text-xs text-white/40">Est. ₹{day.estimatedCost?.toFixed(0)}</span>
            </div>

            <div className="space-y-3">
                {day.slots?.map((slot: any) => {
                    const slotInfo = SLOT_LABELS[slot.slot] || { icon: '🍽️', label: slot.slot };
                    const hasAI = !!slot.aiInsight;
                    return (
                        <div key={slot.id} className="space-y-2">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <span className="text-sm">{slotInfo.icon}</span>
                                    <span className="text-xs font-semibold text-white/70 uppercase tracking-wider">{slotInfo.label}</span>
                                    {hasAI && (
                                        <span className="px-2 py-0.5 text-[9px] font-bold bg-gradient-to-r from-blue-500/25 to-purple-500/25 text-blue-300 border border-blue-400/30 rounded-full uppercase tracking-wider">
                                            🤖 AI
                                        </span>
                                    )}
                                </div>
                                {onRegenerateSlot && (
                                    <button
                                        onClick={() => onRegenerateSlot(slot.id)}
                                        className="text-[10px] text-purple-300 border border-purple-400/20 rounded-md px-2 py-0.5 hover:bg-purple-500/15 transition"
                                    >
                                        🔄 Regenerate
                                    </button>
                                )}
                            </div>

                            <div className="bg-white/5 rounded-xl p-3 border border-white/8">
                                <div className="flex justify-between items-center mb-1">
                                    <h4 className="text-sm font-medium text-white/90">{slot.menuItem?.name}</h4>
                                    <span className="text-sm font-bold text-white/80">₹{slot.menuItem?.price}</span>
                                </div>
                                <p className="text-[10px] text-white/40">
                                    {slot.menuItem?.canteen?.name} • {slot.menuItem?.canteen?.walkingTimeMin} min walk
                                </p>
                            </div>

                            <ExplainCard
                                budgetReason={slot.budgetReason}
                                distanceReason={slot.distanceReason}
                                varietyReason={slot.varietyReason}
                                aiInsight={slot.aiInsight}
                                alternatives={
                                    Array.isArray(slot.alternatives) ? slot.alternatives : []
                                }
                            />
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
