import { useState, useEffect } from 'react';
import { setupBudget } from '../../api/budget.api';
import { useNavigate } from 'react-router-dom';

interface Props {
    onSuccess: () => void;
    initialData?: {
        totalAmount?: number;
        savingsGoal?: number;
        endDate?: string;
    };
}

export function BudgetSetupForm({ onSuccess, initialData }: Props) {
    const navigate = useNavigate();
    const todayStr = new Date().toISOString().split('T')[0];
    const [startDate] = useState(todayStr); // Always today
    const [endDate, setEndDate] = useState(() => {
        if (initialData?.endDate) return initialData.endDate;
        const d = new Date();
        d.setDate(d.getDate() + 7); // Default to 7 days
        return d.toISOString().split('T')[0];
    });
    const [totalAmount, setTotalAmount] = useState(initialData?.totalAmount?.toString() || '');
    const [savingsGoal, setSavingsGoal] = useState(initialData?.savingsGoal?.toString() || '');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const maxDateStr = (() => {
        const d = new Date();
        d.setDate(d.getDate() + 30); // Max 31 days including today
        return d.toISOString().split('T')[0];
    })();

    const handleSubmit = async () => {
        const total = parseFloat(totalAmount);
        const savings = savingsGoal ? parseFloat(savingsGoal) : 0;

        if (isNaN(total) || total < 100 || total > 50000) {
            setError('Budget must be between ₹100 and ₹50,000');
            return;
        }

        if (savingsGoal && (isNaN(savings) || savings < 0 || savings >= total)) {
            setError('Savings goal must be a non-negative number less than total budget');
            return;
        }

        const start = new Date(startDate);
        const end = new Date(endDate);
        const diffDays = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;

        if (diffDays < 1 || diffDays > 31) {
            setError('Budget period must be between 1 and 31 days');
            return;
        }

        setLoading(true);
        setError('');
        try {
            await setupBudget({
                startDate,
                endDate,
                totalAmount: total,
                savingsGoal: savingsGoal ? savings : undefined
            });
            onSuccess();
            // Redirect to AI Meal Planner after success
            navigate('/meal-plan'); 
        } catch (err: any) {
            // Check if it's an auth error (401)
            if (err.response?.status === 401) {
                return; // ProtectedRoute will handle redirect to login
            }
            setError(err.response?.data?.message || 'Failed to set up budget.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-5">
            {error && (
                <div className="p-3 rounded-xl bg-danger-500/10 border border-danger-500/20 text-danger-500 text-sm">
                    {error}
                </div>
            )}

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-surface-200 mb-2">Start Date (Today)</label>
                    <input
                        type="date"
                        value={startDate}
                        readOnly
                        disabled
                        className="glass-input w-full px-4 py-3 text-sm opacity-60 cursor-not-allowed"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-surface-200 mb-2">End Date (Max 31 days)</label>
                    <input
                        type="date"
                        value={endDate}
                        min={todayStr}
                        max={maxDateStr}
                        onChange={e => setEndDate(e.target.value)}
                        className="glass-input w-full px-4 py-3 text-sm"
                    />
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium text-surface-200 mb-1.5">Budget Amount (₹)</label>
                <div className="relative">
                    <span className="absolute left-4 top-3 text-surface-200/40 text-sm">₹</span>
                    <input
                        type="number"
                        value={totalAmount}
                        onChange={e => setTotalAmount(e.target.value)}
                        placeholder="1500"
                        className="glass-input w-full pl-8 pr-4 py-3 text-sm"
                    />
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium text-surface-200 mb-1.5">
                    Savings Goal (₹) <span className="text-surface-200/30 font-normal">Optional</span>
                </label>
                <div className="relative">
                    <span className="absolute left-4 top-3 text-surface-200/40 text-sm">₹</span>
                    <input
                        type="number"
                        value={savingsGoal}
                        onChange={e => setSavingsGoal(e.target.value)}
                        placeholder="300"
                        className="glass-input w-full pl-8 pr-4 py-3 text-sm"
                    />
                </div>
            </div>

            <button
                onClick={handleSubmit}
                disabled={loading}
                className="btn-primary w-full py-3 text-sm"
            >
                {loading ? 'Setting up...' : '🚀 Set Up Budget'}
            </button>
        </div>
    );
}
