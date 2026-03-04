import { useEffect, useState } from 'react';
import { getTransactionHistory, deleteTransaction } from '../../api/transaction.api';
import { useBudgetStore } from '../../store/budgetStore';

const TYPE_LABELS: Record<string, { label: string; icon: string; color: string }> = {
    FOOD_AUTO: { label: 'Food', icon: '🍽️', color: 'text-orange-400' },
    EVENT_AUTO: { label: 'Event', icon: '🎫', color: 'text-purple-400' },
    MANUAL_EXPENSE: { label: 'Manual', icon: '✏️', color: 'text-blue-400' },
    BUDGET_RESET: { label: 'Reset', icon: '🔄', color: 'text-green-400' },
    REFUND: { label: 'Refund', icon: '💸', color: 'text-green-400' },
};

export function TransactionList() {
    const [transactions, setTransactions] = useState<any[]>([]);
    const [pagination, setPagination] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [filter, setFilter] = useState<'ALL' | 'FOOD_ONLY'>('ALL');
    const fetchActiveBudget = useBudgetStore(s => s.fetchActiveBudget);
    const fetchPrediction = useBudgetStore(s => s.fetchPrediction);

    useEffect(() => {
        fetchTransactions();
    }, [page, filter]);

    const fetchTransactions = async () => {
        setLoading(true);
        try {
            const params: any = { page, limit: 10 };
            if (filter === 'FOOD_ONLY') params.type = 'FOOD_AUTO';
            const res = await getTransactionHistory(params);
            setTransactions(res.data.data.transactions);
            setPagination(res.data.data.pagination);
        } catch { }
        setLoading(false);
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Delete this expense?')) return;
        try {
            await deleteTransaction(id);
            fetchTransactions();
            fetchActiveBudget();
            fetchPrediction();
        } catch { }
    };

    const formatDate = (dateStr: string) => {
        const d = new Date(dateStr);
        return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
    };

    return (
        <div className="glass-card p-6">
            <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-surface-50">💳 Transactions</h3>
                <div className="flex gap-2">
                    <button
                        onClick={() => { setFilter('ALL'); setPage(1); }}
                        className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${filter === 'ALL'
                                ? 'bg-primary-600/20 text-primary-300 border border-primary-500/30'
                                : 'text-surface-200/40 hover:text-surface-200 hover:bg-surface-800/30'
                            }`}
                    >
                        All
                    </button>
                    <button
                        onClick={() => { setFilter('FOOD_ONLY'); setPage(1); }}
                        className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${filter === 'FOOD_ONLY'
                                ? 'bg-primary-600/20 text-primary-300 border border-primary-500/30'
                                : 'text-surface-200/40 hover:text-surface-200 hover:bg-surface-800/30'
                            }`}
                    >
                        Food Only
                    </button>
                </div>
            </div>

            {loading ? (
                <div className="flex justify-center py-8">
                    <div className="w-6 h-6 border-2 border-primary-500/20 border-t-primary-500 rounded-full animate-spin" />
                </div>
            ) : transactions.length === 0 ? (
                <p className="text-center text-surface-200/40 text-sm py-8">No transactions yet</p>
            ) : (
                <div className="space-y-2">
                    {transactions.map(tx => {
                        const config = TYPE_LABELS[tx.type] || TYPE_LABELS.MANUAL_EXPENSE;
                        return (
                            <div
                                key={tx.id}
                                className="flex items-center justify-between p-3 rounded-xl bg-surface-800/20 hover:bg-surface-800/30 transition-colors group"
                            >
                                <div className="flex items-center gap-3">
                                    <span className="text-lg">{config.icon}</span>
                                    <div>
                                        <p className="text-sm font-medium text-surface-200">{tx.description}</p>
                                        <p className="text-[10px] text-surface-200/30">
                                            {formatDate(tx.createdAt)} · <span className={config.color}>{config.label}</span>
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className={`text-sm font-bold ${tx.isDebit ? 'text-danger-500' : 'text-accent-400'}`}>
                                        {tx.isDebit ? '-' : '+'}₹{tx.amount.toFixed(0)}
                                    </span>
                                    {tx.type === 'MANUAL_EXPENSE' && (
                                        <button
                                            onClick={() => handleDelete(tx.id)}
                                            className="opacity-0 group-hover:opacity-100 text-surface-200/30 hover:text-danger-500 transition-all text-xs"
                                        >
                                            ✕
                                        </button>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Pagination */}
            {pagination && pagination.pages > 1 && (
                <div className="flex justify-center gap-2 mt-4">
                    {Array.from({ length: pagination.pages }, (_, i) => (
                        <button
                            key={i}
                            onClick={() => setPage(i + 1)}
                            className={`w-8 h-8 rounded-lg text-xs font-semibold transition-all ${page === i + 1
                                    ? 'bg-primary-600/20 text-primary-300 border border-primary-500/30'
                                    : 'text-surface-200/40 hover:text-surface-200 hover:bg-surface-800/30'
                                }`}
                        >
                            {i + 1}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
