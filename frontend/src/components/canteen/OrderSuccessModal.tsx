interface Props {
    orderTotal: number;
    budgetBefore: number | null;
    budgetAfter: number | null;
    amountDeducted: number;
    onClose: () => void;
}

export function OrderSuccessModal({ orderTotal, budgetBefore, budgetAfter, amountDeducted, onClose }: Props) {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
            <div className="relative w-full max-w-sm bg-gradient-to-b from-gray-800 to-gray-900 border border-white/10 rounded-2xl p-6 text-center space-y-4">
                <div className="text-5xl animate-bounce">✅</div>
                <h3 className="text-lg font-bold text-white/95">Order Placed!</h3>
                <p className="text-sm text-white/50">Your food is being prepared</p>

                <div className="bg-white/5 rounded-xl p-4 space-y-3 text-left">
                    <div className="flex justify-between">
                        <span className="text-xs text-white/40">Order Total</span>
                        <span className="text-sm font-bold text-white/90">₹{orderTotal.toFixed(0)}</span>
                    </div>

                    {budgetBefore !== null && budgetAfter !== null && (
                        <>
                            <div className="border-t border-white/5 pt-2 space-y-1.5">
                                <div className="flex justify-between">
                                    <span className="text-xs text-white/40">Budget Before</span>
                                    <span className="text-xs text-white/60">₹{budgetBefore.toFixed(0)}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-xs text-red-400">Deducted</span>
                                    <span className="text-xs text-red-400">-₹{amountDeducted.toFixed(0)}</span>
                                </div>
                                <div className="flex justify-between pt-1 border-t border-white/5">
                                    <span className="text-xs font-semibold text-white/60">Remaining Budget</span>
                                    <span className="text-sm font-bold text-emerald-400">₹{budgetAfter.toFixed(0)}</span>
                                </div>
                            </div>

                            {/* Budget bar */}
                            <div className="w-full bg-white/5 rounded-full h-1.5 overflow-hidden">
                                <div
                                    className="h-full bg-emerald-500/60 rounded-full transition-all duration-700"
                                    style={{ width: `${Math.max((budgetAfter / (budgetBefore + amountDeducted)) * 100, 2)}%` }}
                                />
                            </div>
                        </>
                    )}

                    {budgetBefore === null && (
                        <p className="text-[10px] text-yellow-300/60">⚠️ No active budget cycle — set one up in Budget Intelligence</p>
                    )}
                </div>

                <button
                    onClick={onClose}
                    className="w-full py-3 text-sm font-semibold bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl hover:from-purple-500 hover:to-blue-500 transition-all"
                >
                    Done
                </button>
            </div>
        </div>
    );
}
