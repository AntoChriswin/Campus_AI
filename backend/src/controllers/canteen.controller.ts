import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import { sendSuccess, sendError } from '../utils/response.utils';
import { attachBudgetBadges } from '../services/recommendation.service';

// ─── GET ALL CANTEENS ─────────────────────────────────────────────────────────
export const getAllCanteens = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).userId;
        const { block } = req.query;

        const where: any = { isActive: true };
        if (block) where.campusBlock = block as string;

        const canteens = await prisma.canteen.findMany({
            where,
            include: {
                menuItems: {
                    where: { isAvailable: true },
                    orderBy: { price: 'asc' }
                }
            },
            orderBy: { walkingTimeMin: 'asc' }
        });

        // Attach budget compatibility badges to each menu item
        const canteensWithBadges = await attachBudgetBadges(userId, canteens);

        return sendSuccess(res, 200, 'Canteens fetched.', canteensWithBadges);
    } catch (err) {
        console.error('[getAllCanteens]', err);
        return sendError(res, 500, 'SERVER_ERROR', 'Failed to fetch canteens.');
    }
};

// ─── GET CANTEEN BY ID ────────────────────────────────────────────────────────
export const getCanteenById = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).userId;
        const { id } = req.params;

        const canteen = await prisma.canteen.findUnique({
            where: { id: id as string },
            include: {
                menuItems: {
                    where: { isAvailable: true },
                    orderBy: [{ category: 'asc' }, { price: 'asc' }]
                }
            }
        });

        if (!canteen) {
            return sendError(res, 404, 'NOT_FOUND', 'Canteen not found.');
        }

        const [canteenWithBadges] = await attachBudgetBadges(userId, [canteen]);

        return sendSuccess(res, 200, 'Canteen fetched.', canteenWithBadges);
    } catch (err) {
        console.error('[getCanteenById]', err);
        return sendError(res, 500, 'SERVER_ERROR', 'Failed to fetch canteen.');
    }
};
