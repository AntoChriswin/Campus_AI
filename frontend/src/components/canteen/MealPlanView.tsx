import { useState } from 'react';
import { DayPlanCard } from './DayPlanCard';
import { regenerateSlot } from '../../api/mealPlan.api';
import { useMealPlanStore } from '../../store/mealPlanStore';

interface Props {
    plan: any;
}

export function MealPlanView({ plan }: Props) {
    const { fetchActive, accept } = useMealPlanStore();
    const [accepted, setAccepted] = useState(false);
    const [accepting, setAccepting] = useState(false);

    // Check if any slot has AI insight
    const hasAI = plan.days?.some((d: any) =>
        d.slots?.some((s: any) => s.aiInsight)
    );

    const handleRegenerate = async (slotId: string) => {
        try {
            await regenerateSlot({ slotId });
            await fetchActive();
        } catch {
            // silent fail, slot stays the same
        }
    };

    const handleAccept = async () => {
        setAccepting(true);
        try {
            await accept();
            setAccepted(true);
        } catch {
            // silent fail
        } finally {
            setAccepting(false);
        }
    };

    const durationLabel = plan.duration === 'DAY' ? 'Day' : plan.duration === 'WEEK' ? 'Week' : 'Month';
    const savings = plan.totalBudget - plan.estimatedCost;
    const totalMeals = plan.days?.reduce((sum: number, d: any) => sum + (d.slots?.length || 0), 0) || 0;

    return (
        <div className="space-y-4">
            {/* Accepted banner */}
            {accepted && (
                <div className="px-4 py-3 bg-emerald-500/15 border border-emerald-400/25 rounded-2xl flex items-center gap-3 animate-fade-in">
                    <span className="text-2xl">✅</span>
                    <div>
                        <p className="text-sm font-semibold text-emerald-300">Plan Accepted!</p>
                        <p className="text-xs text-emerald-300/60">Your meal history has been updated. This plan is now active.</p>
                    </div>
                </div>
            )}

            {/* Plan header */}
            <div className="bg-gradient-to-r from-purple-500/15 to-blue-500/15 border border-purple-400/20 rounded-2xl p-5">
                <div className="flex justify-between items-center">
                    <div>
                        <h2 className="text-lg font-bold text-white/95">{durationLabel} Meal Plan</h2>
                        <p className="text-xs text-white/40 mt-0.5">
                            {totalMeals} meals • Budget: ₹{plan.totalBudget} • Est: <span className="text-white/70 font-semibold">₹{plan.estimatedCost?.toFixed(0)}</span>
                            {savings > 0 && <span className="text-emerald-400 ml-2">Saves ₹{savings.toFixed(0)}</span>}
                            {savings < 0 && <span className="text-red-400 ml-2">Over by ₹{Math.abs(savings).toFixed(0)}</span>}
                        </p>
                    </div>
                    {!accepted ? (
                        <button
                            onClick={handleAccept}
                            disabled={accepting}
                            className="px-4 py-2 text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 rounded-xl hover:bg-emerald-500/30 disabled:opacity-50 transition-all"
                        >
                            {accepting ? 'Accepting...' : '✅ Accept Plan'}
                        </button>
                    ) : (
                        <span className="px-3 py-1.5 text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-400/20 rounded-xl">
                            ✅ Active
                        </span>
                    )}
                </div>

                {/* AI Powered indicator */}
                {hasAI && (
                    <div className="mt-3 flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-400/20 rounded-lg w-fit">
                        <span className="text-xs">✨</span>
                        <span className="text-[10px] font-bold text-blue-300 uppercase tracking-wider">Powered by Gemini AI</span>
                    </div>
                )}

                {/* Budget usage bar */}
                <div className="mt-3">
                    <div className="w-full bg-white/5 rounded-full h-1.5 overflow-hidden">
                        <div
                            className={`h-full rounded-full transition-all duration-500 ${savings >= 0 ? 'bg-emerald-500/60' : 'bg-red-500/60'}`}
                            style={{ width: `${Math.min((plan.estimatedCost / plan.totalBudget) * 100, 100)}%` }}
                        />
                    </div>
                    <p className="text-[10px] text-white/25 mt-1 text-right">
                        {((plan.estimatedCost / plan.totalBudget) * 100).toFixed(0)}% of budget used
                    </p>
                </div>
            </div>

            {/* Day cards */}
            {plan.days?.map((day: any) => (
                <DayPlanCard key={day.id} day={day} onRegenerateSlot={handleRegenerate} />
            ))}
        </div>
    );
}
