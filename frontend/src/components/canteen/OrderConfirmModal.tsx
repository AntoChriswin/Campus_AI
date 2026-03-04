import { useState } from 'react';

interface OrderItem {
    menuItemId: string;
    name: string;
    price: number;
    quantity: number;
}

interface Props {
    items: OrderItem[];
    canteenId: string;
    canteenName: string;
    currentBudget?: number | null;
    onClose: () => void;
    onConfirm: (data: { canteenId: string; items: Array<{ menuItemId: string; quantity: number }>; note?: string }) => void;
    loading?: boolean;
}

export function OrderConfirmModal({ items, canteenId, canteenName, currentBudget, onClose, onConfirm, loading }: Props) {
    const [note, setNote] = useState('');
    const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const isOverBudget = currentBudget !== null && currentBudget !== undefined && total > currentBudget;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
            <div className="relative w-full max-w-md bg-gradient-to-b from-gray-800 to-gray-900 border border-white/10 rounded-2xl p-6 space-y-4">
                <div className="flex justify-between items-center">
                    <h3 className="text-lg font-bold text-white/95">Confirm Order</h3>
                    <button onClick={onClose} className="text-white/40 hover:text-white/60 transition">✕</button>
                </div>
                <p className="text-xs text-white/40">{canteenName}</p>

                <div className="space-y-2 max-h-48 overflow-y-auto">
                    {items.map(item => (
                        <div key={item.menuItemId} className="flex justify-between items-center py-2 border-b border-white/5">
                            <div>
                                <p className="text-sm text-white/80">{item.name}</p>
                                <p className="text-xs text-white/40">x{item.quantity}</p>
                            </div>
                            <span className="text-sm font-semibold text-white/80">₹{(item.price * item.quantity).toFixed(0)}</span>
                        </div>
                    ))}
                </div>

                <div className="flex justify-between items-center pt-2 border-t border-white/10">
                    <span className="text-sm font-bold text-white/90">Total</span>
                    <span className="text-lg font-bold text-white">₹{total.toFixed(0)}</span>
                </div>

                {/* Budget info */}
                {currentBudget !== null && currentBudget !== undefined && (
                    <div className={`px-3 py-2 rounded-xl text-xs ${isOverBudget ? 'bg-red-500/10 border border-red-400/20' : 'bg-emerald-500/10 border border-emerald-400/20'}`}>
                        <div className="flex justify-between items-center">
                            <span className={isOverBudget ? 'text-red-300' : 'text-emerald-300'}>
                                {isOverBudget ? '⚠️ Over budget!' : '💰 Budget available'}
                            </span>
                            <span className={`font-semibold ${isOverBudget ? 'text-red-400' : 'text-emerald-400'}`}>
                                ₹{currentBudget.toFixed(0)}
                            </span>
                        </div>
                        <p className="text-white/30 mt-1">
                            After order: ₹{(currentBudget - total).toFixed(0)} remaining
                        </p>
                    </div>
                )}

                <input
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Add a note (optional)"
                    className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                />

                <button
                    onClick={() => onConfirm({
                        canteenId,
                        items: items.map(i => ({ menuItemId: i.menuItemId, quantity: i.quantity })),
                        note: note || undefined
                    })}
                    disabled={loading}
                    className="w-full py-3 text-sm font-semibold bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl hover:from-purple-500 hover:to-blue-500 disabled:opacity-50 transition-all"
                >
                    {loading ? 'Placing Order...' : `Place Order • ₹${total.toFixed(0)}`}
                </button>
            </div>
        </div>
    );
}
