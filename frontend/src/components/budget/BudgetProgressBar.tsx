interface Props {
    spent: number;
    total: number;
    percent: number;
}

export function BudgetProgressBar({ spent, total: _total, percent }: Props) {
    const clampedPercent = Math.min(percent, 100);

    const getColor = () => {
        if (percent >= 90) return 'from-red-500 to-red-600';
        if (percent >= 70) return 'from-amber-500 to-orange-500';
        return 'from-primary-500 to-accent-500';
    };

    return (
        <div>
            <div className="w-full h-3 bg-surface-800/50 rounded-full overflow-hidden">
                <div
                    className={`h-full rounded-full bg-gradient-to-r ${getColor()} transition-all duration-700 ease-out`}
                    style={{ width: `${clampedPercent}%` }}
                />
            </div>
            <div className="flex justify-between mt-1.5">
                <span className="text-xs text-surface-200/40">₹{spent.toFixed(0)} spent</span>
                <span className="text-xs text-surface-200/40">{percent.toFixed(1)}%</span>
            </div>
        </div>
    );
}
