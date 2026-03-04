const BADGE_CONFIG: Record<string, { label: string; color: string }> = {
    BUDGET_PICK: { label: 'Budget Pick', color: 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' },
    FITS_BUDGET: { label: 'Fits Budget', color: 'bg-blue-500/20 text-blue-300 border border-blue-500/30' },
    SLIGHTLY_OVER: { label: 'Slightly Over', color: 'bg-amber-500/20 text-amber-300 border border-amber-500/30' },
    OVER_BUDGET: { label: 'Over Budget', color: 'bg-red-500/20 text-red-300 border border-red-500/30' }
};

interface Props {
    badge: string | null;
}

export function BudgetBadge({ badge }: Props) {
    if (!badge || !BADGE_CONFIG[badge]) return null;
    const config = BADGE_CONFIG[badge];
    return (
        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${config.color}`}>
            {config.label}
        </span>
    );
}
