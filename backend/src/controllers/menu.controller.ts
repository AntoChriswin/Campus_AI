import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import { sendSuccess, sendError } from '../utils/response.utils';
import { scoreAndRankItems, attachBudgetBadges } from '../services/recommendation.service';

// ─── SEARCH MENU ──────────────────────────────────────────────────────────────
export const searchMenu = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).userId;
        const { q, category, dietTag, maxPrice, canteenId } = req.query;

        const where: any = { isAvailable: true };
        if (q) where.name = { contains: q as string, mode: 'insensitive' };
        if (category) where.category = category;
        if (dietTag) where.dietTag = dietTag;
        if (maxPrice) where.price = { lte: parseFloat(maxPrice as string) };
        if (canteenId) where.canteenId = canteenId;

        const items = await prisma.menuItem.findMany({
            where,
            include: { canteen: { select: { id: true, name: true, campusBlock: true, walkingTimeMin: true } } },
            orderBy: { price: 'asc' }
        });

        // Wrap items in a fake canteen structure for badge attachment
        const canteensMap = new Map<string, any>();
        for (const item of items) {
            if (!canteensMap.has(item.canteenId)) {
                canteensMap.set(item.canteenId, { ...item.canteen, menuItems: [] });
            }
            canteensMap.get(item.canteenId).menuItems.push(item);
        }

        const canteensWithBadges = await attachBudgetBadges(userId, Array.from(canteensMap.values()));
        const flatItems = canteensWithBadges.flatMap((c: any) => c.menuItems);

        return sendSuccess(res, 200, 'Search results.', { items: flatItems, total: flatItems.length });
    } catch (err) {
        console.error('[searchMenu]', err);
        return sendError(res, 500, 'SERVER_ERROR', 'Search failed.');
    }
};

// ─── GET RECOMMENDED ITEMS (contextual, right now) ───────────────────────────
export const getRecommendedItems = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).userId;
        const { slot } = req.query;

        if (!slot || !['BREAKFAST', 'LUNCH', 'DINNER', 'SNACKS'].includes(slot as string)) {
            return sendError(res, 422, 'VALIDATION_ERROR', 'Provide a valid slot: BREAKFAST, LUNCH, DINNER, or SNACKS.');
        }

        const ranked = await scoreAndRankItems(userId, slot as string, undefined, 10);

        return sendSuccess(res, 200, 'Recommendations ready.', ranked);
    } catch (err) {
        console.error('[getRecommendedItems]', err);
        return sendError(res, 500, 'SERVER_ERROR', 'Failed to fetch recommendations.');
    }
};

// ─── GET MENU ITEM BY ID ──────────────────────────────────────────────────────
export const getMenuItemById = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).userId;
        const { id } = req.params;

        const item = await prisma.menuItem.findUnique({
            where: { id: id as string },
            include: { canteen: true }
        });

        if (!item) {
            return sendError(res, 404, 'NOT_FOUND', 'Menu item not found.');
        }

        const canteenData = { ...(item as any).canteen, menuItems: [item] };
        const [canteenWithBadge] = await attachBudgetBadges(userId, [canteenData]);
        const itemWithBadge = canteenWithBadge.menuItems[0];

        return sendSuccess(res, 200, 'Menu item fetched.', itemWithBadge);
    } catch (err) {
        console.error('[getMenuItemById]', err);
        return sendError(res, 500, 'SERVER_ERROR', 'Failed to fetch menu item.');
    }
};
