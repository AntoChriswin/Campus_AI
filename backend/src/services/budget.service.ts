import prisma from '../utils/prisma';
import { BudgetCycle } from '@prisma/client';
import {
    differenceInCalendarDays
} from 'date-fns';

// ─── Apply a transaction to the budget cycle ──────────────────────────────────
export const applyTransactionToBudget = async (
    cycle: BudgetCycle,
    amount: number,
    isDebit: boolean
): Promise<BudgetCycle> => {
    let newSpent = cycle.spentAmount;
    let newOverspent = cycle.overspentAmount;

    if (isDebit) {
        newSpent += amount;
        if (newSpent > cycle.totalAmount) {
            newOverspent = newSpent - cycle.totalAmount;
        }
    } else {
        newSpent = Math.max(newSpent - amount, 0);
        newOverspent = Math.max(newSpent - cycle.totalAmount, 0);
    }

    const newRemaining = Math.max(cycle.totalAmount - newSpent, 0);

    return prisma.budgetCycle.update({
        where: { id: cycle.id },
        data: {
            spentAmount: newSpent,
            remainingAmount: newRemaining,
            overspentAmount: newOverspent
        }
    });
};

// ─── Build a rich budget summary object ──────────────────────────────────────
export const buildBudgetSummary = (cycle: any) => {
    const today = new Date();
    const daysRemaining = Math.max(differenceInCalendarDays(new Date(cycle.cycleEndDate), today), 1);
    const totalDays = Math.max(differenceInCalendarDays(new Date(cycle.cycleEndDate), new Date(cycle.cycleStartDate)), 1);
    const daysElapsed = Math.max(differenceInCalendarDays(today, new Date(cycle.cycleStartDate)), 1);

    const dailyAllocation = cycle.remainingAmount / daysRemaining;
    const averageDailySpend = cycle.spentAmount / daysElapsed;
    const idealDailySpend = cycle.totalAmount / totalDays;
    const spentPercent = (cycle.spentAmount / cycle.totalAmount) * 100;
    const remainingPercent = (cycle.remainingAmount / cycle.totalAmount) * 100;

    return {
        ...cycle,
        daysRemaining,
        daysElapsed,
        totalDays,
        dailyAllocation: Math.round(dailyAllocation * 100) / 100,
        averageDailySpend: Math.round(averageDailySpend * 100) / 100,
        idealDailySpend: Math.round(idealDailySpend * 100) / 100,
        spentPercent: Math.round(spentPercent * 10) / 10,
        remainingPercent: Math.round(remainingPercent * 10) / 10,
    };
};
