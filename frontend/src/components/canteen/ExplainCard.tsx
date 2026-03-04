import { useState } from 'react';

interface Props {
    budgetReason: string;
    distanceReason: string;
    varietyReason: string;
    aiInsight?: string | null;
    alternatives: Array<{ menuItemId: string; name: string; price: number; canteenName: string }>;
    onSwap?: (menuItemId: string) => void;
}

export function ExplainCard({ budgetReason, distanceReason, varietyReason, aiInsight, alternatives, onSwap }: Props) {
    const [showAlts, setShowAlts] = useState(false);

    return (
        <div className="bg-purple-500/10 border border-purple-400/20 rounded-xl p-4 space-y-2 text-sm">
            <p className="font-semibold text-purple-300 text-xs uppercase tracking-wide">Why this recommendation?</p>
            <div className="space-y-1 text-white/60">
                <p>💰 {budgetReason}</p>
                <p>📍 {distanceReason}</p>
                <p>🔄 {varietyReason}</p>
            </div>

            {aiInsight && (
                <div className="mt-2 px-3 py-2 bg-gradient-to-r from-blue-500/15 to-purple-500/15 border border-blue-400/25 rounded-lg">
                    <div className="flex items-center gap-1.5 mb-1">
                        <span className="text-xs">🤖</span>
                        <span className="text-[10px] font-bold text-blue-300 uppercase tracking-wider">AI Insight</span>
                    </div>
                    <p className="text-xs text-blue-200/80 leading-relaxed">{aiInsight}</p>
                </div>
            )}

            {alternatives.length > 0 && (
                <div>
                    <button
                        onClick={() => setShowAlts(!showAlts)}
                        className="text-purple-300 text-xs font-medium hover:text-purple-200 transition"
                    >
                        {showAlts ? 'Hide alternatives' : `See ${alternatives.length} alternatives`}
                    </button>
                    {showAlts && (
                        <div className="mt-2 space-y-1">
                            {alternatives.map(alt => (
                                <div key={alt.menuItemId} className="flex justify-between items-center bg-white/5 rounded-lg px-3 py-2 border border-white/8">
                                    <div>
                                        <p className="text-xs font-medium text-white/80">{alt.name}</p>
                                        <p className="text-[10px] text-white/40">{alt.canteenName}</p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs font-bold text-white/70">₹{alt.price}</span>
                                        {onSwap && (
                                            <button
                                                onClick={() => onSwap(alt.menuItemId)}
                                                className="text-xs text-purple-300 border border-purple-400/30 rounded px-2 py-1 hover:bg-purple-500/20 transition"
                                            >
                                                Swap
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
