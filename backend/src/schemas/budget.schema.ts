import { z } from 'zod';

export const budgetSetupSchema = z.object({
    startDate: z.string().transform((str) => {
        const d = new Date(str);
        d.setHours(0, 0, 0, 0);
        return d;
    }),
    endDate: z.string().transform((str) => {
        const d = new Date(str);
        d.setHours(23, 59, 59, 999);
        return d;
    }),
    totalAmount: z
        .number()
        .positive('Budget amount must be positive')
        .min(100, 'Minimum budget is ₹100')
        .max(50000, 'Maximum budget is ₹50,000'),
    savingsGoal: z
        .number()
        .nonnegative()
        .optional()
}).refine(data => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    // Use a 24-hour buffer to account for timezone differences
    const buffer = 24 * 60 * 60 * 1000;
    return data.startDate.getTime() >= (today.getTime() - buffer);
}, { message: 'Start date must be today or in the future', path: ['startDate'] })
.refine(data => {
    const diffTime = data.endDate.getTime() - data.startDate.getTime();
    // Use Math.floor to get the number of full days, or Math.round
    // Since we set startDate to 00:00 and endDate to 23:59, a 1-day period is actually ~24 hours.
    // A 31-day period is 31 * 24 hours + 23:59:59.999.
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return diffDays >= 1 && diffDays <= 31;
}, { message: 'Budget period must be between 1 and 31 days', path: ['endDate'] })
.refine(data => {
    if (data.savingsGoal && data.savingsGoal >= data.totalAmount) {
        return false;
    }
    return true;
}, { message: 'Savings goal must be less than total budget', path: ['savingsGoal'] });

export const simulationSchema = z.object({
    simulationAmount: z
        .number()
        .positive('Simulation amount must be positive')
        .max(50000, 'Simulation amount too large')
});
