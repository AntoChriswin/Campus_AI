import { z } from 'zod';

export const manualExpenseSchema = z.object({
    amount: z
        .number()
        .positive('Amount must be positive')
        .max(10000, 'Single expense cannot exceed ₹10,000'),
    description: z
        .string()
        .min(2, 'Description is required')
        .max(150, 'Description too long'),
    note: z.string().max(300).optional()
});

export const autoDeductSchema = z.object({
    amount: z.number().positive(),
    description: z.string().min(2).max(150),
    source: z.enum(['CANTEEN', 'EVENT']),
    referenceId: z.string().optional()
});
