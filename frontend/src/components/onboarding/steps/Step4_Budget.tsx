import { useEffect } from 'react';
import type { OnboardingData } from '../OnboardingWizard';

interface Props {
    data: OnboardingData;
    onChange: (partial: Partial<OnboardingData>) => void;
    onNext: () => void;
    onBack: () => void;
}

export default function Step4_Budget({ data, onChange, onNext, onBack }: Props) {
    const today = new Date().toISOString().split('T')[0];

    // Auto-set start date to today if not set
    useEffect(() => {
        if (!data.startDate) {
            onChange({ startDate: today });
        }
        // Also set a default end date (e.g., 30 days from now) if not set
        if (!data.endDate) {
            const nextMonth = new Date();
            nextMonth.setDate(nextMonth.getDate() + 30);
            onChange({ endDate: nextMonth.toISOString().split('T')[0] });
        }
    }, []);

    return (
        <div className="space-y-6 animate-slide-up">
            <div>
                <h3 className="text-lg font-bold text-surface-50 mb-1">Budget Setup</h3>
                <p className="text-sm text-surface-200/50">Set a spending limit so we can help you save</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-surface-200 mb-1.5">Start Date</label>
                    <input
                        type="date"
                        value={data.startDate || today}
                        min={today}
                        className="glass-input w-full px-4 py-3 text-sm"
                        onChange={e => onChange({ startDate: e.target.value })}
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-surface-200 mb-1.5">End Date</label>
                    <input
                        type="date"
                        value={data.endDate || ''}
                        min={data.startDate || today}
                        className="glass-input w-full px-4 py-3 text-sm"
                        onChange={e => onChange({ endDate: e.target.value })}
                    />
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium text-surface-200 mb-1.5">
                    Budget Amount (₹)
                </label>
                <div className="relative">
                    <span className="absolute left-4 top-3 text-surface-200/40 text-sm font-medium">₹</span>
                    <input
                        type="number"
                        value={data.budgetAmount || ''}
                        onChange={e => onChange({ budgetAmount: e.target.value ? parseFloat(e.target.value) : undefined })}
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
                    <span className="absolute left-4 top-3 text-surface-200/40 text-sm font-medium">₹</span>
                    <input
                        type="number"
                        value={data.savingsGoal || ''}
                        onChange={e => onChange({ savingsGoal: e.target.value ? parseFloat(e.target.value) : undefined })}
                        placeholder="300"
                        className="glass-input w-full pl-8 pr-4 py-3 text-sm"
                    />
                </div>
                <p className="text-xs text-surface-200/30 mt-1">We'll nudge you when you're close to exceeding your limit</p>
            </div>

            <div className="flex gap-3">
                <button type="button" onClick={onBack} className="btn-secondary flex-1 py-3 text-sm">
                    ← Back
                </button>
                <button type="button" onClick={onNext} className="btn-primary flex-1 py-3 text-sm">
                    Continue →
                </button>
            </div>
        </div>
    );
}
