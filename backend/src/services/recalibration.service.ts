import { BudgetCycle } from '@prisma/client';
import { differenceInCalendarDays } from 'date-fns';
import { computePrediction } from './prediction.service';

export const computeRecalibration = (userId: string, cycle: BudgetCycle) => {
    const today = new Date();
    const daysRemaining = Math.max(differenceInCalendarDays(new Date(cycle.cycleEndDate), today), 1);
    const dailyAllocation = cycle.remainingAmount / daysRemaining;
    const maxMealBudget = Math.max(dailyAllocation / 3, 30);

    const prediction = computePrediction(cycle);

    const preferCheapAlternatives = ['WARNING', 'CRITICAL'].includes(prediction.alertLevel);
    const avoidPaidEvents = prediction.alertLevel === 'CRITICAL';

    let suggestion: string;
    switch (prediction.alertLevel) {
        case 'SAFE':
            suggestion = 'Your budget is healthy. Enjoy your usual picks!';
            break;
        case 'INFO':
            suggestion = 'You\'re spending slightly faster than planned. Consider one budget meal today.';
            break;
        case 'WARNING':
            suggestion = `Budget running low. Prioritize meals under ₹${maxMealBudget.toFixed(0)} and skip optional purchases.`;
            break;
        case 'CRITICAL':
            suggestion = 'Critical budget alert. Stick only to the cheapest available meals and avoid all paid events.';
            break;
        default:
            suggestion = 'Keep tracking your spending!';
    }

    return {
        userId,
        triggeredAt: new Date().toISOString(),
        remainingAmount: cycle.remainingAmount,
        dailyAllocation: Math.round(dailyAllocation * 100) / 100,
        alertLevel: prediction.alertLevel,
        velocityStatus: prediction.velocityStatus,
        maxMealBudget: Math.round(maxMealBudget * 100) / 100,
        preferCheapAlternatives,
        avoidPaidEvents,
        suggestion
    };
};
