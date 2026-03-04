import { z } from 'zod';

export const menuSearchSchema = z.object({
    q: z.string().optional(),
    category: z.enum(['BREAKFAST', 'LUNCH', 'DINNER', 'SNACKS', 'BEVERAGES', 'COMBO']).optional(),
    dietTag: z.enum(['VEG', 'NON_VEG', 'VEGAN', 'EGG']).optional(),
    maxPrice: z.string().optional(),
    canteenId: z.string().optional()
});
