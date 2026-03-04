import { BudgetBadge } from './BudgetBadge';

interface Props {
    item: any;
    onOrder?: (item: any) => void;
}

const DIET_ICONS: Record<string, string> = {
    VEG: '🟢',
    NON_VEG: '🔴',
    VEGAN: '🌿',
    EGG: '🟡',
};

export function MenuItemCard({ item, onOrder }: Props) {
    return (
        <div className="group flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/8 hover:bg-white/8 hover:border-white/15 transition-all duration-200">
            <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs">{DIET_ICONS[item.dietTag] || '⚪'}</span>
                    <h4 className="text-sm font-medium text-white/90 truncate">{item.name}</h4>
                    <BudgetBadge badge={item.budgetBadge} />
                </div>
                {item.description && (
                    <p className="text-xs text-white/40 truncate">{item.description}</p>
                )}
                <div className="flex gap-2 mt-1">
                    {item.tags?.slice(0, 3).map((tag: string) => (
                        <span key={tag} className="text-[10px] text-white/30 bg-white/5 px-1.5 py-0.5 rounded">
                            {tag}
                        </span>
                    ))}
                </div>
            </div>
            <div className="flex items-center gap-3 ml-3">
                <span className="text-base font-bold text-white/90">₹{item.price}</span>
                {onOrder && (
                    <button
                        onClick={() => onOrder(item)}
                        className="px-3 py-1.5 text-xs font-semibold bg-purple-500/20 text-purple-300 border border-purple-400/30 rounded-lg hover:bg-purple-500/30 transition-all"
                    >
                        Add
                    </button>
                )}
            </div>
        </div>
    );
}
