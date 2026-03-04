import { CanteenCard } from './CanteenCard';

interface Props {
    canteens: any[];
    filters: { q: string; dietTag: string; maxPrice: string; category: string };
}

export function CanteenList({ canteens, filters }: Props) {
    const filtered = canteens.map(canteen => {
        let items = canteen.menuItems || [];
        if (filters.q) {
            const q = filters.q.toLowerCase();
            items = items.filter((item: any) =>
                item.name.toLowerCase().includes(q) || canteen.name.toLowerCase().includes(q)
            );
        }
        if (filters.dietTag) {
            items = items.filter((item: any) => item.dietTag === filters.dietTag);
        }
        if (filters.maxPrice) {
            items = items.filter((item: any) => item.price <= parseFloat(filters.maxPrice));
        }
        if (filters.category) {
            items = items.filter((item: any) => item.category === filters.category);
        }
        return { ...canteen, menuItems: items };
    }).filter(c => c.menuItems.length > 0 || (!filters.q && !filters.dietTag && !filters.maxPrice && !filters.category));

    if (!filtered.length) {
        return (
            <div className="text-center py-16">
                <p className="text-white/30 text-sm">No canteens match your filters</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {filtered.map((canteen: any) => (
                <CanteenCard key={canteen.id} canteen={canteen} />
            ))}
        </div>
    );
}
