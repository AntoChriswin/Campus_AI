import { useEffect, useState } from 'react';
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from 'recharts';
import { getSpendingSnapshots } from '../../api/analytics.api';

export function SpendingChart() {
    const [snapshots, setSnapshots] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchSnapshots();
    }, []);

    const fetchSnapshots = async () => {
        try {
            const res = await getSpendingSnapshots();
            const data = res.data.data.snapshots.map((s: any) => ({
                date: new Date(s.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
                spent: s.totalSpent,
                cumulative: s.cumulativeSpent,
                remaining: s.remainingBudget,
            }));
            setSnapshots(data);
        } catch { }
        setLoading(false);
    };

    if (loading) {
        return (
            <div className="glass-card p-6">
                <div className="flex justify-center py-8">
                    <div className="w-6 h-6 border-2 border-primary-500/20 border-t-primary-500 rounded-full animate-spin" />
                </div>
            </div>
        );
    }

    if (snapshots.length === 0) {
        return (
            <div className="glass-card p-6">
                <h3 className="font-bold text-surface-50 mb-2"> Spending Trends</h3>
                <p className="text-center text-surface-200/40 text-sm py-6">
                    Spending data will appear here after a few days of tracking
                </p>
            </div>
        );
    }

    return (
        <div className="glass-card p-6">
            <h3 className="font-bold text-surface-50 mb-4">Spending Trends</h3>
            <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={snapshots}>
                        <defs>
                            <linearGradient id="colorSpent" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                            </linearGradient>
                            <linearGradient id="colorRemaining" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#34d399" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#34d399" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" strokeOpacity={0.3} />
                        <XAxis
                            dataKey="date"
                            stroke="#64748b"
                            fontSize={10}
                            tickLine={false}
                            axisLine={false}
                        />
                        <YAxis
                            stroke="#64748b"
                            fontSize={10}
                            tickLine={false}
                            axisLine={false}
                            tickFormatter={(v: number) => `₹${v}`}
                        />
                        <Tooltip
                            contentStyle={{
                                background: 'rgba(15, 23, 42, 0.9)',
                                border: '1px solid rgba(99, 102, 241, 0.2)',
                                borderRadius: '0.75rem',
                                fontSize: '12px',
                                color: '#e2e8f0'
                            }}
                        />
                        <Area
                            type="monotone"
                            dataKey="cumulative"
                            stroke="#6366f1"
                            fillOpacity={1}
                            fill="url(#colorSpent)"
                            strokeWidth={2}
                            name="Total Spent"
                        />
                        <Area
                            type="monotone"
                            dataKey="remaining"
                            stroke="#34d399"
                            fillOpacity={1}
                            fill="url(#colorRemaining)"
                            strokeWidth={2}
                            name="Remaining"
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}
