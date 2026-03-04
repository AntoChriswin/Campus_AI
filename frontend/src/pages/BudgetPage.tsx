import { useEffect, useState } from 'react';
import { BudgetSummaryCard } from '../components/budget/BudgetSummaryCard';
import { PredictionBanner } from '../components/budget/PredictionBanner';
import { TransactionList } from '../components/budget/TransactionList';
import { AddExpenseModal } from '../components/budget/AddExpenseModal';
import { SimulationPanel } from '../components/budget/SimulationPanel';
import { SpendingChart } from '../components/budget/SpendingChart';
import { BudgetSetupForm } from '../components/budget/BudgetSetupForm';
import { useBudgetStore } from '../store/budgetStore';
import { resetBudget } from '../api/budget.api';
import { Link } from 'react-router-dom';

export default function BudgetPage() {
    const { activeBudget, prediction, loading, fetchActiveBudget, fetchPrediction } = useBudgetStore();
    const [showAddExpense, setShowAddExpense] = useState(false);
    const [showSetup, setShowSetup] = useState(false);

    useEffect(() => {
        fetchActiveBudget();
        fetchPrediction();
    }, []);

    const handleReset = async () => {
        if (!confirm('Reset your budget cycle? This will start a fresh cycle with the same settings.')) return;
        try {
            await resetBudget();
            fetchActiveBudget();
            fetchPrediction();
        } catch {
            alert('Failed to reset budget.');
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="w-10 h-10 border-2 border-primary-500/20 border-t-primary-500 rounded-full animate-spin" />
            </div>
        );
    }

    if (!activeBudget || showSetup) {
        return (
            <div className="min-h-screen py-8 px-4">
                <div className="max-w-lg mx-auto animate-fade-in">
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <button onClick={() => setShowSetup(false)} className="text-xs text-primary-400 hover:text-primary-300 transition-colors">
                                ← Back
                            </button>
                            <h1 className="text-2xl font-bold gradient-text mt-1">Budget Setup</h1>
                        </div>
                    </div>
                    <div className="glass-card p-8 text-center">
                        <div className="text-4xl mb-4">💰</div>
                        <h2 className="text-xl font-bold text-surface-50 mb-2">Set Up Your Budget</h2>
                        <p className="text-surface-200/50 text-sm mb-6">
                            Define your spending limit and let CampusAI guide your decisions.
                        </p>
                        <BudgetSetupForm 
                            onSuccess={() => { setShowSetup(false); fetchActiveBudget(); fetchPrediction(); }} 
                            initialData={activeBudget ? {
                                totalAmount: activeBudget.totalAmount,
                                savingsGoal: activeBudget.savingsGoal,
                                endDate: new Date(activeBudget.cycleEndDate).toISOString().split('T')[0]
                            } : undefined}
                        />
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen py-8 px-4">
            <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => setShowSetup(true)}
                            className="px-4 py-2 text-xs font-semibold bg-white/5 text-white/50 border border-white/10 rounded-xl hover:bg-white/10 transition-all"
                        >
                            ⚙️ Edit Settings
                        </button>
                        <h1 className="text-2xl font-bold gradient-text mt-1">Budget Intelligence</h1>
                    </div>
                </div>

                {/* Prediction alert banner */}
                {prediction && <PredictionBanner prediction={prediction} />}

                {/* Main summary card */}
                <BudgetSummaryCard
                    budget={activeBudget}
                    onAddExpense={() => setShowAddExpense(true)}
                    onReset={handleReset}
                />

                {/* Spending chart */}
                <SpendingChart />

                {/* Simulation panel */}
                <SimulationPanel />

                {/* Transaction list */}
                <TransactionList />

                {/* Modals */}
                {showAddExpense && (
                    <AddExpenseModal onClose={() => {
                        setShowAddExpense(false);
                        fetchActiveBudget();
                        fetchPrediction();
                    }} />
                )}
            </div>
        </div>
    );
}
