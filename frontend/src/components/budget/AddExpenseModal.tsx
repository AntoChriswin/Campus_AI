import { useState } from 'react';
import { addManualExpense } from '../../api/transaction.api';
import { useBudgetStore } from '../../store/budgetStore';

interface Props {
    onClose: () => void;
}

export function AddExpenseModal({ onClose }: Props) {
    const [amount, setAmount] = useState('');
    const [description, setDescription] = useState('');
    const [note, setNote] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const addTransaction = useBudgetStore(s => s.addTransaction);

    const handleSubmit = async () => {
        if (!amount || !description.trim()) {
            setError('Amount and description are required.');
            return;
        }
        setLoading(true);
        setError('');
        try {
            const res = await addManualExpense({
                amount: parseFloat(amount),
                description: description.trim(),
                note: note.trim() || undefined,
            });
            addTransaction(res.data.data.transaction);
            onClose();
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to log expense.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

            {/* Modal */}
            <div
                className="glass-card p-6 w-full max-w-md relative z-10 animate-slide-up"
                onClick={e => e.stopPropagation()}
            >
                <div className="flex justify-between items-center mb-5">
                    <h3 className="font-bold text-surface-50 text-lg">Log Expense</h3>
                    <button onClick={onClose} className="text-surface-200/40 hover:text-surface-200 transition-colors text-xl">
                        ✕
                    </button>
                </div>

                {error && (
                    <div className="mb-4 p-3 rounded-xl bg-danger-500/10 border border-danger-500/20 text-danger-500 text-sm">
                        {error}
                    </div>
                )}

                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-surface-200 mb-1.5">Amount (₹)</label>
                        <div className="relative">
                            <span className="absolute left-4 top-3 text-surface-200/40 text-sm">₹</span>
                            <input
                                type="number"
                                value={amount}
                                onChange={e => setAmount(e.target.value)}
                                placeholder="200"
                                className="glass-input w-full pl-8 pr-4 py-3 text-sm"
                                autoFocus
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-surface-200 mb-1.5">Description</label>
                        <input
                            type="text"
                            value={description}
                            onChange={e => setDescription(e.target.value)}
                            placeholder="Lunch at Central Canteen"
                            className="glass-input w-full px-4 py-3 text-sm"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-surface-200 mb-1.5">
                            Note <span className="text-surface-200/30 font-normal">Optional</span>
                        </label>
                        <textarea
                            value={note}
                            onChange={e => setNote(e.target.value)}
                            placeholder="Any additional notes..."
                            rows={2}
                            className="glass-input w-full px-4 py-3 text-sm resize-none"
                        />
                    </div>
                </div>

                <div className="flex gap-3 mt-6">
                    <button onClick={onClose} className="btn-secondary flex-1 py-2.5 text-sm">
                        Cancel
                    </button>
                    <button
                        onClick={handleSubmit}
                        disabled={loading}
                        className="btn-primary flex-1 py-2.5 text-sm"
                    >
                        {loading ? 'Logging...' : '+ Log Expense'}
                    </button>
                </div>
            </div>
        </div>
    );
}
