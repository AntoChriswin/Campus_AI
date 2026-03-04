import { MenuItemCard } from './MenuItemCard';

interface Props {
    items: any[];
    onOrder?: (item: any) => void;
}

export function MenuBrowser({ items, onOrder }: Props) {
    if (!items.length) {
        return <p className="text-white/30 text-sm text-center py-8">No menu items found.</p>;
    }

    return (
        <div className="space-y-2">
            {items.map((item: any) => (
                <MenuItemCard key={item.id} item={item} onOrder={onOrder} />
            ))}
        </div>
    );
}
