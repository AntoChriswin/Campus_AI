import { useNavigate } from 'react-router-dom';
import { MenuItemCard } from './MenuItemCard';

interface Props {
    canteen: any;
}

export function CanteenCard({ canteen }: Props) {
    const navigate = useNavigate();

    return (
        <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-5 hover:bg-white/8 hover:border-white/15 transition-all duration-300">
            <div
                className="cursor-pointer"
                onClick={() => navigate(`/canteens/${canteen.id}`)}
            >
                <div className="flex justify-between items-start mb-3">
                    <div>
                        <h3 className="text-lg font-bold text-white/95">{canteen.name}</h3>
                        <p className="text-xs text-white/40 mt-0.5">{canteen.location}</p>
                    </div>
                    <div className="text-right">
                        <span className="text-xs text-purple-300 bg-purple-500/15 border border-purple-400/20 px-2 py-1 rounded-lg font-medium">
                            📍 {canteen.walkingTimeMin} min
                        </span>
                        <p className="text-[10px] text-white/30 mt-1">Block {canteen.campusBlock}</p>
                    </div>
                </div>
                <div className="flex gap-3 text-xs text-white/40 mb-3">
                    <span>🕒 {canteen.opensAt} – {canteen.closesAt}</span>
                    <span>•</span>
                    <span>{canteen.menuItems?.length || 0} items</span>
                </div>
            </div>
            {canteen.menuItems?.length > 0 && (
                <div className="space-y-1.5 mt-2">
                    {canteen.menuItems.slice(0, 3).map((item: any) => (
                        <MenuItemCard key={item.id} item={item} />
                    ))}
                    {canteen.menuItems.length > 3 && (
                        <button
                            onClick={() => navigate(`/canteens/${canteen.id}`)}
                            className="w-full text-center text-xs text-purple-300 py-2 hover:text-purple-200 transition"
                        >
                            View all {canteen.menuItems.length} items →
                        </button>
                    )}
                </div>
            )}
        </div>
    );
}
