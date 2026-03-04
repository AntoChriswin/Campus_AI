interface Props {
    alternatives: Array<{ menuItemId: string; name: string; price: number; canteenName: string }>;
    isOpen: boolean;
    onClose: () => void;
    onSelect: (menuItemId: string) => void;
}

export function AlternativesDrawer({ alternatives, isOpen, onClose, onSelect }: Props) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-end justify-center">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
            <div className="relative w-full max-w-lg bg-gradient-to-t from-gray-900 to-gray-800 border-t border-white/10 rounded-t-2xl p-6 space-y-4 animate-slide-up">
                <div className="flex justify-between items-center">
                    <h3 className="text-sm font-bold text-white/90">Alternative Options</h3>
                    <button onClick={onClose} className="text-white/40 hover:text-white/60 transition">✕</button>
                </div>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                    {alternatives.map(alt => (
                        <button
                            key={alt.menuItemId}
                            onClick={() => { onSelect(alt.menuItemId); onClose(); }}
                            className="w-full flex justify-between items-center p-3 rounded-xl bg-white/5 border border-white/8 hover:bg-white/10 transition-all text-left"
                        >
                            <div>
                                <p className="text-sm font-medium text-white/85">{alt.name}</p>
                                <p className="text-xs text-white/40">{alt.canteenName}</p>
                            </div>
                            <span className="text-sm font-bold text-white/80">₹{alt.price}</span>
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}
