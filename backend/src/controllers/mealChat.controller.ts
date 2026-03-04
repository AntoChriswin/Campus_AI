import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import { sendSuccess, sendError } from '../utils/response.utils';
import { chatWithMealPlanner, MealChatMessage, MealChatContext } from '../services/ai.service';

// ─── CHAT WITH MEAL PLANNER AI ────────────────────────────────────────────────
export const mealPlanChat = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).userId;
        const { message, history } = req.body as { message: string; history: MealChatMessage[] };

        if (!message || typeof message !== 'string') {
            return sendError(res, 400, 'INVALID_INPUT', 'Message is required.');
        }

        // Build context: user profile, budget, all menu items
        const [user, profile, activeBudget, menuItems] = await Promise.all([
            prisma.user.findUnique({ where: { id: userId }, select: { name: true } }),
            prisma.userProfile.findUnique({ where: { userId }, select: { dietaryPreference: true, interests: true, preferredBlock: true } }),
            prisma.budgetCycle.findFirst({ where: { userId, status: 'ACTIVE' }, select: { remainingAmount: true } }),
            prisma.menuItem.findMany({
                where: { isAvailable: true },
                select: {
                    id: true, name: true, price: true, category: true,
                    dietTag: true, tags: true,
                    canteen: { select: { name: true, walkingTimeMin: true } }
                },
                take: 50
            })
        ]);

        const context: MealChatContext = {
            userName: user?.name || 'Student',
            dietaryPreference: profile?.dietaryPreference || 'NO_PREFERENCE',
            interests: profile?.interests || [],
            preferredBlock: profile?.preferredBlock || null,
            remainingBudget: activeBudget?.remainingAmount || null,
            menuItems: menuItems.map(m => ({
                id: m.id,
                name: m.name,
                price: m.price,
                category: m.category,
                dietTag: m.dietTag,
                tags: m.tags,
                canteenName: m.canteen.name,
                walkingTimeMin: m.canteen.walkingTimeMin
            }))
        };

        const result = await chatWithMealPlanner(message, history || [], context);

        return sendSuccess(res, 200, 'Chat response.', result);
    } catch (err) {
        console.error('[mealPlanChat]', err);
        return sendError(res, 500, 'SERVER_ERROR', 'Chat failed.');
    }
};
