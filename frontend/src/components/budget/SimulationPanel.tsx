import { useState } from 'react';
import { simulateBudget } from '../../api/analytics.api';

export function SimulationPanel() {
    const [amount, setAmount] = useState('');
    const [result, setResult] = useState<any>(null);
    const [loading, setLoading] = useState(false);

    const handleSimulate = async () => {
        if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) return;
        setLoading(true);
        try {
            const res = await simulateBudget(parseFloat(amount));
            setResult(res.data.data);
        } catch {
            // handle error
        } finally {
            setLoading(false);
        }
    };

    const impactColor: Record<string, string> = {
        LOW: 'text-accent-400',
        MEDIUM: 'text-warning-500',
        HIGH: 'text-danger-500'
    };

    return (
        <div className="glass-card p-6 space-y-4">
            <div>
                <h3 className="font-bold text-surface-50">💡 Budget Simulator</h3>
                <p className="text-xs text-surface-200/40 mt-0.5">Find out what happens if you spend a certain amount</p>
            </div>

            <div className="flex gap-3">
                <div className="relative flex-1">
                    <span className="absolute left-3 top-2.5 text-surface-200/40 text-sm">₹</span>
                    <input
                        type="number"
                        value={amount}
                        onChange={e => setAmount(e.target.value)}
                        placeholder="Enter amount"
                        className="glass-input w-full pl-7 pr-4 py-2.5 text-sm"
                        onKeyDown={e => e.key === 'Enter' && handleSimulate()}
                    />
                </div>
                <button
                    onClick={handleSimulate}
                    disabled={loading}
                    className="btn-primary px-5 py-2.5 text-sm"
                >
                    {loading ? '...' : 'Simulate'}
                </button>
            </div>

            {result && (
                <div className={`p-4 rounded-xl border animate-slide-up ${result.canAfford
                        ? 'bg-accent-500/5 border-accent-500/15'
                        : 'bg-danger-500/5 border-danger-500/15'
                    }`}>
                    <p className={`text-sm font-semibold mb-1.5 ${result.canAfford ? 'text-accent-400' : 'text-danger-500'}`}>
                        {result.canAfford ? '✅ You can afford this' : '❌ Exceeds your budget'}
                    </p>
                    <p className="text-xs text-surface-200/50 mb-3">{result.recommendation}</p>
                    <div className="flex gap-4 text-xs text-surface-200/40">
                        <span>Remaining: <strong className="text-surface-200">₹{result.projectedRemaining.toFixed(0)}</strong></span>
                        <span>Daily budget: <strong className="text-surface-200">₹{result.projectedDailyAllocation.toFixed(0)}</strong></span>
                        <span className={`font-semibold ${impactColor[result.impact] || ''}`}>
                            Impact: {result.impact}
                        </span>
                    </div>
                </div>
            )}
        </div>
    );
}
