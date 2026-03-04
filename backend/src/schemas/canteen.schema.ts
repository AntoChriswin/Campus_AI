import { z } from 'zod';

const orderItemSchema = z.object({
    menuItemId: z.string().min(1),
    quantity: z.number().int().min(1).max(10)
});

export const placeOrderSchema = z.object({
    canteenId: z.string().min(1),
    items: z.array(orderItemSchema).min(1, 'At least one item required').max(10),
    note: z.string().max(200).optional()
});
