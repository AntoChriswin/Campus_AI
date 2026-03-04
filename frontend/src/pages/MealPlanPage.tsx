import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useMealPlanStore } from '../store/mealPlanStore';
import { MealPlanView } from '../components/canteen/MealPlanView';
import { PlanCard } from '../components/canteen/PlanCard';
import { MealPlanChat } from '../components/canteen/MealPlanChat';
import { getActiveBudget } from '../api/budget.api';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { isAIEnabled } from '../api/mealPlan.api';

const schema = z.object({
    duration: z.enum(['DAY', 'WEEK', 'MONTH']),
    totalBudget: z.number().min(90).max(50000)
});

type FormData = z.infer<typeof schema>;

export default function MealPlanPage() {
    const { plans, selectedPlan, generating, error, generate, fetchAll, fetchById, syncWithBudget } = useMealPlanStore();
    const [showForm, setShowForm] = useState(false);
    const [showChat, setShowChat] = useState(false);
    const [aiEnabled, setAiEnabled] = useState(false);
    const [userBudget, setUserBudget] = useState<number | null>(null);
    const [syncing, setSyncing] = useState(false);

    const { register, handleSubmit, formState: { errors: formErrors }, setValue } = useForm<FormData>({
        resolver: zodResolver(schema),
        defaultValues: { duration: 'WEEK', totalBudget: 1500 }
    });

    useEffect(() => {
        fetchAll();
        isAIEnabled().then(setAiEnabled).catch(() => setAiEnabled(false));

        getActiveBudget()
            .then(res => {
                const budget = res.data?.data;
                if (budget?.remainingAmount) {
                    setUserBudget(budget.remainingAmount);
                    setValue('totalBudget', Math.round(budget.remainingAmount));
                }
            })
            .catch(() => { });
    }, []);

    // Effect to auto-select the active plan once plans are loaded
    useEffect(() => {
        if (plans.length > 0 && !selectedPlan) {
            const activePlan = plans.find(p => p.status === 'ACTIVE');
            if (activePlan) {
                fetchById(activePlan.id);
            } else {
                // If no active plan, select the most recent one
                fetchById(plans[0].id);
            }
        }
    }, [plans, selectedPlan]);

    const handleSync = async () => {
        setSyncing(true);
        try {
            await syncWithBudget();
        } catch { }
        setSyncing(false);
    };

    const onSubmit = async (data: FormData) => {
        try {
            await generate(data.duration, data.totalBudget);
            setShowForm(false);
        } catch {
            // Error displayed from store
        }
    };

    const handleSelectPlan = (id: string) => {
        fetchById(id);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950 px-4 py-6">
            <div className="max-w-3xl mx-auto space-y-5">
                <Link to="/dashboard" className="inline-flex items-center gap-1 text-xs text-purple-300 hover:text-purple-200 transition">
                    ← Back to Dashboard
                </Link>

                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-white/95">🍽️ Meal Plan</h1>
                        <p className="text-sm text-white/40 mt-1">
                            {aiEnabled ? '✨ AI-powered' : 'Smart'} meal planning for your budget
                        </p>
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}>
                        {aiEnabled && (
                            <button
                                onClick={() => { setShowChat(!showChat); if (!showChat) setShowForm(false); }}
                                className={`px-4 py-2 text-xs font-semibold border rounded-xl transition-all ${showChat
                                    ? 'bg-blue-500/20 text-blue-300 border-blue-400/30'
                                    : 'bg-white/5 text-white/50 border-white/10 hover:bg-white/10'
                                    }`}
                            >
                                {showChat ? '✕ Close Chat' : '💬 Chat with AI'}
                            </button>
                        )}
                        <button
                            onClick={handleSync}
                            disabled={syncing || generating}
                            className="px-4 py-2 text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 rounded-xl hover:bg-emerald-500/30 transition-all flex items-center gap-2"
                        >
                            {syncing ? (
                                <>
                                    <span className="animate-spin w-3 h-3 border-2 border-emerald-300/30 border-t-emerald-300 rounded-full" />
                                    Syncing...
                                </>
                            ) : (
                                <>🔄 Sync with Budget</>
                            )}
                        </button>
                        <button
                            onClick={() => { setShowForm(!showForm); if (!showForm) setShowChat(false); }}
                            className="px-4 py-2 text-xs font-semibold bg-purple-500/20 text-purple-300 border border-purple-400/30 rounded-xl hover:bg-purple-500/30 transition-all"
                        >
                            {showForm ? 'Cancel' : '+ New Plan'}
                        </button>
                    </div>
                </div>

                {aiEnabled && (
                    <div className="flex items-center gap-2 px-3 py-2 bg-emerald-500/10 border border-emerald-400/20 rounded-xl">
                        <span className="text-sm"></span>
                        <p className="text-xs text-emerald-300">Gemini AI is active — your meal plans include personalized AI recommendations</p>
                    </div>
                )}

                {error && (
                    <div className="px-4 py-3 bg-red-500/10 border border-red-400/20 rounded-xl">
                        <p className="text-xs text-red-300">⚠️ {error}</p>
                    </div>
                )}

                {/* ── Plan Cards Grid ── */}
                {plans.length > 0 && (
                    <div>
                        <h3 style={{ fontSize: 13, fontWeight: 600, color: 'rgba(255,255,255,0.5)', marginBottom: 12, textTransform: 'uppercase', letterSpacing: 1 }}>
                            Your Plans ({plans.length})
                        </h3>
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
                            gap: 14,
                        }}>
                            {plans.map(p => (
                                <PlanCard
                                    key={p.id}
                                    plan={p}
                                    isSelected={selectedPlan?.id === p.id}
                                    onSelect={handleSelectPlan}
                                />
                            ))}
                        </div>
                    </div>
                )}

                {/* ── AI Chat Panel ── */}
                {showChat && <MealPlanChat />}

                {/* ── Generation Form ── */}
                {showForm && (
                    <form onSubmit={handleSubmit(onSubmit)} className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-6 space-y-4">
                        <div>
                            <label className="text-xs font-semibold text-white/60 block mb-2">Duration</label>
                            <div className="flex gap-2">
                                {['DAY', 'WEEK', 'MONTH'].map(d => (
                                    <label key={d} className="flex-1">
                                        <input type="radio" value={d} {...register('duration')} className="sr-only peer" />
                                        <div className="text-center py-2.5 rounded-xl text-xs font-medium cursor-pointer border border-white/10 bg-white/5 text-white/50 peer-checked:bg-purple-500/20 peer-checked:text-purple-300 peer-checked:border-purple-400/40 transition-all">
                                            {d === 'DAY' ? '📅 Day' : d === 'WEEK' ? '📆 Week' : '🗓️ Month'}
                                        </div>
                                    </label>
                                ))}
                            </div>
                        </div>

                        <div>
                            <label className="text-xs font-semibold text-white/60 block mb-2">
                                Total Budget (₹)
                                {userBudget !== null && (
                                    <span className="text-emerald-400 font-normal ml-2">
                                        — auto-set from your active budget: ₹{Math.round(userBudget)}
                                    </span>
                                )}
                            </label>
                            <input
                                type="number"
                                {...register('totalBudget', { valueAsNumber: true })}
                                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/50 placeholder-white/30"
                                placeholder="e.g. 1500"
                            />
                            {formErrors.totalBudget && <p className="text-xs text-red-400 mt-1">{formErrors.totalBudget.message}</p>}
                            {userBudget !== null && (
                                <p className="text-[10px] text-white/30 mt-1">You can change this to any amount. Your remaining budget is ₹{Math.round(userBudget)}.</p>
                            )}
                        </div>

                        <button
                            type="submit"
                            disabled={generating}
                            className="w-full py-3 text-sm font-semibold bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl hover:from-purple-500 hover:to-blue-500 disabled:opacity-50 transition-all"
                        >
                            {generating ? (
                                <span className="flex items-center justify-center gap-2">
                                    <span className="animate-spin w-4 h-4 border-2 border-white/30 border-t-white rounded-full" />
                                    {aiEnabled ? 'AI is generating your plan...' : 'Generating plan...'}
                                </span>
                            ) : (
                                aiEnabled ? '✨ Generate AI Meal Plan' : 'Generate Meal Plan'
                            )}
                        </button>
                    </form>
                )}

                {/* ── Selected Plan Detail ── */}
                {selectedPlan ? (
                    <MealPlanView plan={selectedPlan} />
                ) : plans.length === 0 && !showForm && !generating && (
                    <div className="text-center py-20">
                        <p className="text-4xl mb-4">🍽️</p>
                        <p className="text-white/40 text-sm">No meal plans yet</p>
                        <p className="text-white/25 text-xs mt-1">
                            {aiEnabled
                                ? 'Create one to get AI-powered personalized meal recommendations'
                                : 'Create one to get optimized meal recommendations'}
                        </p>
                        <button
                            onClick={() => setShowForm(true)}
                            className="mt-4 px-6 py-2 text-xs font-semibold bg-purple-500/20 text-purple-300 border border-purple-400/30 rounded-xl hover:bg-purple-500/30 transition-all"
                        >
                            Get Started
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
