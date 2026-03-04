import { BudgetProgressBar } from './BudgetProgressBar';

interface Props {
    budget: any;
    onAddExpense: () => void;
    onReset: () => void;
}

export function BudgetSummaryCard({ budget, onAddExpense, onReset }: Props) {
    return (
        <div className="glass-card p-6 space-y-5 animate-pulse-glow">
            <div className="flex justify-between items-start">
                <div>
                    <p className="text-xs text-surface-200/40 uppercase tracking-wider font-semibold">
                        Custom Budget Period
                    </p>
                    <div className="flex items-center gap-2 mt-1 text-[10px] text-surface-200/30 font-medium">
                        <span className="px-2 py-0.5 rounded-lg bg-surface-800/50 border border-surface-700/20">
                            {new Date(budget.cycleStartDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                        </span>
                        <span>→</span>
                        <span className="px-2 py-0.5 rounded-lg bg-surface-800/50 border border-surface-700/20">
                            {new Date(budget.cycleEndDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                        </span>
                    </div>
                    <p className="text-4xl font-extrabold gradient-text mt-2">
                        ₹{budget.remainingAmount.toFixed(0)}
                    </p>
                    <p className="text-sm text-surface-200/40 mt-0.5">
                        remaining of ₹{budget.totalAmount.toFixed(0)}
                    </p>
                </div>
                <div className="text-right">
                    <div className="glass-card px-3 py-2">
                        <p className="text-xs text-surface-200/40">{budget.daysRemaining} days left</p>
                        <p className="text-lg font-bold text-primary-400">₹{budget.dailyAllocation.toFixed(0)}<span className="text-xs text-surface-200/40">/day</span></p>
                    </div>
                </div>
            </div>

            <BudgetProgressBar
                spent={budget.spentAmount}
                total={budget.totalAmount}
                percent={budget.spentPercent}
            />

            <div className="grid grid-cols-2 gap-3">
                <div className="bg-surface-800/30 rounded-xl p-3 border border-surface-700/10 text-center">
                    <p className="text-surface-200/40 text-[10px] uppercase tracking-wider font-semibold">Total Spent</p>
                    <p className="font-bold text-surface-50 mt-0.5">₹{budget.spentAmount.toFixed(0)}</p>
                </div>
                <div className="bg-surface-800/30 rounded-xl p-3 border border-surface-700/10 text-center">
                    <p className="text-danger-400 text-[10px] uppercase tracking-wider font-semibold">Overspent</p>
                    <p className="font-bold text-danger-400 mt-0.5">₹{budget.overspentAmount.toFixed(0)}</p>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-center">
                <div className="bg-surface-800/30 rounded-xl p-3 border border-surface-700/10">
                    <p className="text-surface-200/40 text-[10px] uppercase tracking-wider font-semibold">Daily Avg</p>
                    <p className="font-bold text-surface-50 mt-0.5">₹{budget.averageDailySpend.toFixed(0)}</p>
                </div>
                <div className="bg-surface-800/30 rounded-xl p-3 border border-surface-700/10">
                    <p className="text-surface-200/40 text-[10px] uppercase tracking-wider font-semibold">Ideal/Day</p>
                    <p className="font-bold text-surface-50 mt-0.5">₹{budget.idealDailySpend.toFixed(0)}</p>
                </div>
            </div>

            <div className="flex gap-3">
                <button
                    onClick={onAddExpense}
                    className="btn-primary flex-1 py-2.5 text-sm"
                >
                    + Log Expense
                </button>
                <button
                    onClick={onReset}
                    className="btn-secondary px-4 text-sm"
                >
                    Reset
                </button>
            </div>
        </div>
    );
}
