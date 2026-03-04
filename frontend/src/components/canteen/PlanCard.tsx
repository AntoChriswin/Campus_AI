import { useMealPlanStore } from '../../store/mealPlanStore';

interface Props {
    plan: {
        id: string;
        name: string;
        duration: string;
        totalBudget: number;
        estimatedCost: number;
        status: 'DRAFT' | 'ACTIVE' | 'ARCHIVED';
        createdAt: string;
        _count: { days: number };
    };
    isSelected: boolean;
    onSelect: (id: string) => void;
}

const statusColors: Record<string, { bg: string; text: string; label: string }> = {
    ACTIVE: { bg: 'rgba(34,197,94,0.15)', text: '#22c55e', label: '✅ Active' },
    DRAFT: { bg: 'rgba(168,85,247,0.15)', text: '#a855f7', label: '📝 Draft' },
    ARCHIVED: { bg: 'rgba(100,116,139,0.15)', text: '#94a3b8', label: '📦 Archived' },
};

const durationIcons: Record<string, string> = { DAY: '📅', WEEK: '🗓️', MONTH: '📆' };

export function PlanCard({ plan, isSelected, onSelect }: Props) {
    const { setActive, deleteById } = useMealPlanStore();
    const s = statusColors[plan.status] || statusColors.DRAFT;
    const savings = plan.totalBudget - plan.estimatedCost;

    return (
        <div
            onClick={() => onSelect(plan.id)}
            style={{
                background: isSelected
                    ? 'linear-gradient(135deg, rgba(168,85,247,0.12), rgba(99,102,241,0.12))'
                    : 'rgba(30,30,50,0.6)',
                border: isSelected ? '2px solid rgba(168,85,247,0.5)' : '1px solid rgba(255,255,255,0.06)',
                borderRadius: 16,
                padding: '18px 20px',
                cursor: 'pointer',
                transition: 'all 0.2s',
                minWidth: 220,
                position: 'relative',
            }}
        >
            {/* Status Badge */}
            <div style={{
                display: 'inline-flex', alignItems: 'center', gap: 4,
                background: s.bg, color: s.text,
                padding: '3px 10px', borderRadius: 20,
                fontSize: 12, fontWeight: 600,
                marginBottom: 10,
            }}>
                {s.label}
            </div>

            {/* Title */}
            <h4 style={{ margin: '0 0 6px', fontSize: 15, fontWeight: 600, color: '#f1f5f9' }}>
                {durationIcons[plan.duration] || '📋'} {plan.name}
            </h4>

            {/* Budget Info */}
            <div style={{ fontSize: 13, color: '#94a3b8', lineHeight: 1.6 }}>
                <div>Budget: ₹{plan.totalBudget} · Est: ₹{plan.estimatedCost}</div>
                {savings > 0 && (
                    <div style={{ color: '#22c55e', fontWeight: 600 }}>
                        Saves ₹{savings.toFixed(0)}
                    </div>
                )}
                <div style={{ fontSize: 11, color: '#64748b', marginTop: 4 }}>
                    {new Date(plan.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    {' · '}{plan._count.days} day{plan._count.days !== 1 ? 's' : ''}
                </div>
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', gap: 8, marginTop: 12 }} onClick={e => e.stopPropagation()}>
                {plan.status !== 'ACTIVE' && (
                    <button
                        onClick={() => setActive(plan.id)}
                        style={{
                            padding: '5px 12px', fontSize: 12, fontWeight: 600,
                            background: 'rgba(34,197,94,0.15)', color: '#22c55e',
                            border: '1px solid rgba(34,197,94,0.3)', borderRadius: 8,
                            cursor: 'pointer',
                        }}
                    >
                        Set Active
                    </button>
                )}
                <button
                    onClick={() => {
                        if (confirm('Delete this plan?')) deleteById(plan.id);
                    }}
                    style={{
                        padding: '5px 12px', fontSize: 12, fontWeight: 600,
                        background: 'rgba(239,68,68,0.1)', color: '#ef4444',
                        border: '1px solid rgba(239,68,68,0.2)', borderRadius: 8,
                        cursor: 'pointer',
                    }}
                >
                    Delete
                </button>
            </div>
        </div>
    );
}
