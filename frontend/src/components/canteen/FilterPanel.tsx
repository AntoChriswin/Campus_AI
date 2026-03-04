interface Filters {
    q: string;
    dietTag: string;
    maxPrice: string;
    category: string;
}

interface Props {
    filters: Filters;
    onChange: (filters: Filters) => void;
}

const DIET_OPTIONS = [
    { value: '', label: 'All' },
    { value: 'VEG', label: '🥬 Veg' },
    { value: 'NON_VEG', label: '🍗 Non-Veg' },
    { value: 'VEGAN', label: '🌱 Vegan' },
    { value: 'EGG', label: '🥚 Egg' },
];

const CATEGORY_OPTIONS = [
    { value: '', label: 'All' },
    { value: 'BREAKFAST', label: '🌅 Breakfast' },
    { value: 'LUNCH', label: '☀️ Lunch' },
    { value: 'DINNER', label: '🌙 Dinner' },
    { value: 'SNACKS', label: '🍿 Snacks' },
    { value: 'BEVERAGES', label: '☕ Beverages' },
];

export function FilterPanel({ filters, onChange }: Props) {
    const update = (key: keyof Filters, value: string) => {
        onChange({ ...filters, [key]: value });
    };

    return (
        <div className="flex flex-wrap gap-2">
            {DIET_OPTIONS.map(opt => (
                <button
                    key={opt.value}
                    onClick={() => update('dietTag', filters.dietTag === opt.value ? '' : opt.value)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${filters.dietTag === opt.value
                            ? 'bg-purple-500/30 text-purple-200 border border-purple-400/40'
                            : 'bg-white/5 text-white/50 border border-white/10 hover:bg-white/10'
                        }`}
                >
                    {opt.label}
                </button>
            ))}
            <div className="w-px bg-white/10 mx-1" />
            {CATEGORY_OPTIONS.map(opt => (
                <button
                    key={opt.value}
                    onClick={() => update('category', filters.category === opt.value ? '' : opt.value)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${filters.category === opt.value
                            ? 'bg-blue-500/30 text-blue-200 border border-blue-400/40'
                            : 'bg-white/5 text-white/50 border border-white/10 hover:bg-white/10'
                        }`}
                >
                    {opt.label}
                </button>
            ))}
        </div>
    );
}
