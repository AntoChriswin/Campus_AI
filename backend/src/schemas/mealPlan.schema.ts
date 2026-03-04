import { z } from 'zod';

export const generatePlanSchema = z.object({
    duration: z.enum(['DAY', 'WEEK', 'MONTH']),
    totalBudget: z
        .number()
        .positive('Budget must be positive')
        .min(90, 'Minimum ₹90 required for a day plan (₹30 per meal)')
        .max(50000)
});

export const regenerateSlotSchema = z.object({
    slotId: z.string().min(1),
    excludeMenuItemIds: z.array(z.string()).optional()
});
