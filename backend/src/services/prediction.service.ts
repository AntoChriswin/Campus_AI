import { BudgetCycle } from '@prisma/client';
import { differenceInCalendarDays, addDays, format } from 'date-fns';

export const computePrediction = (cycle: BudgetCycle) => {
    const today = new Date();
    const daysElapsed = Math.max(differenceInCalendarDays(today, new Date(cycle.cycleStartDate)), 1);
    const daysRemaining = Math.max(differenceInCalendarDays(new Date(cycle.cycleEndDate), today), 1);
    const totalDays = differenceInCalendarDays(new Date(cycle.cycleEndDate), new Date(cycle.cycleStartDate));

    const averageDailySpend = cycle.spentAmount / daysElapsed;
    const idealDailySpend = cycle.totalAmount / totalDays;
    const velocityRatio = idealDailySpend > 0 ? averageDailySpend / idealDailySpend : 0;
    const remainingPercent = (cycle.remainingAmount / cycle.totalAmount) * 100;

    // Velocity status
    let velocityStatus: string;
    if (velocityRatio < 0.8) velocityStatus = 'UNDER_BUDGET';
    else if (velocityRatio <= 1.2) velocityStatus = 'ON_TRACK';
    else if (velocityRatio <= 1.5) velocityStatus = 'SLIGHTLY_OVER';
    else velocityStatus = 'OVERSPENDING';

    // Exhaustion date
    let daysUntilExhaustion: number | null = null;
    let projectedExhaustionDate: string | null = null;
    if (averageDailySpend > 0) {
        daysUntilExhaustion = cycle.remainingAmount / averageDailySpend;
        projectedExhaustionDate = format(addDays(today, daysUntilExhaustion), 'MMM dd, yyyy');
    }

    // Alert level
    let alertLevel: string;
    if (cycle.overspentAmount > 0) alertLevel = 'CRITICAL';
    else if (remainingPercent <= 10) alertLevel = 'CRITICAL';
    else if (remainingPercent <= 20) alertLevel = 'WARNING';
    else if (daysUntilExhaustion !== null && daysUntilExhaustion < daysRemaining) alertLevel = 'INFO';
    else alertLevel = 'SAFE';

    // Human-readable message
    let message: string;
    if (cycle.overspentAmount > 0) {
        message = `You have overspent by ₹${cycle.overspentAmount.toFixed(0)}. Try to limit further expenses.`;
    } else if (!averageDailySpend || cycle.spentAmount === 0) {
        message = "You haven't spent anything yet this cycle.";
    } else if (daysUntilExhaustion !== null && daysUntilExhaustion <= 0) {
        message = "Your budget is already exhausted.";
    } else if (daysUntilExhaustion !== null && daysUntilExhaustion <= 1) {
        message = "At current spending rate, your budget will run out tomorrow.";
    } else if (daysUntilExhaustion !== null && daysUntilExhaustion <= 4) {
        message = `At current spending rate, your budget will run out in ${Math.floor(daysUntilExhaustion)} days.`;
    } else if (projectedExhaustionDate) {
        message = `At current spending rate, your budget will last until ${projectedExhaustionDate}.`;
    } else {
        message = "You are on track to stay within your budget.";
    }

    return {
        alertLevel, velocityStatus, message,
        averageDailySpend: Math.round(averageDailySpend * 100) / 100,
        idealDailySpend: Math.round(idealDailySpend * 100) / 100,
        velocityRatio: Math.round(velocityRatio * 100) / 100,
        projectedExhaustionDate,
        daysUntilExhaustion: daysUntilExhaustion !== null ? Math.round(daysUntilExhaustion * 10) / 10 : null,
        remainingPercent: Math.round(remainingPercent * 10) / 10
    };
};

export const runBudgetSimulation = (cycle: BudgetCycle, simulationAmount: number) => {
    const today = new Date();
    const daysElapsed = Math.max(differenceInCalendarDays(today, new Date(cycle.cycleStartDate)), 1);
    const daysRemaining = Math.max(differenceInCalendarDays(new Date(cycle.cycleEndDate), today), 1);

    const projectedRemaining = cycle.remainingAmount - simulationAmount;
    const canAfford = projectedRemaining >= 0;
    const projectedDailyAllocation = canAfford ? projectedRemaining / daysRemaining : 0;

    const averageDailySpend = cycle.spentAmount / daysElapsed;
    let projectedExhaustionDate: string | null = null;
    if (averageDailySpend > 0 && canAfford) {
        const days = projectedRemaining / averageDailySpend;
        projectedExhaustionDate = format(addDays(today, days), 'MMM dd, yyyy');
    }

    const impactPercent = cycle.remainingAmount > 0
        ? (simulationAmount / cycle.remainingAmount) * 100
        : 100;

    let impact: 'LOW' | 'MEDIUM' | 'HIGH';
    if (impactPercent < 10) impact = 'LOW';
    else if (impactPercent < 30) impact = 'MEDIUM';
    else impact = 'HIGH';

    let recommendation: string;
    if (!canAfford) {
        const overage = Math.abs(projectedRemaining);
        recommendation = `You cannot afford this. It would exceed your remaining budget by ₹${overage.toFixed(0)}.`;
    } else if (impact === 'HIGH') {
        recommendation = `This would use ${impactPercent.toFixed(0)}% of your remaining budget. Consider a cheaper alternative.`;
    } else if (projectedDailyAllocation < 100) {
        recommendation = `After this expense, you'd have only ₹${projectedDailyAllocation.toFixed(0)}/day left. Stick to budget meals.`;
    } else {
        recommendation = `This expense fits your budget. You'll have ₹${projectedDailyAllocation.toFixed(0)}/day remaining.`;
    }

    return {
        simulationAmount,
        currentRemaining: cycle.remainingAmount,
        projectedRemaining: Math.round(projectedRemaining * 100) / 100,
        projectedDailyAllocation: Math.round(projectedDailyAllocation * 100) / 100,
        projectedExhaustionDate,
        canAfford,
        impact,
        impactPercent: Math.round(impactPercent * 10) / 10,
        recommendation
    };
};
