import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import { sendSuccess } from '../utils/response.utils';
import { addDays } from 'date-fns';

// POST /api/context/context-items
// Used by Feature 05 sync and for manual admin injection
export const createContextItem = async (req: Request, res: Response) => {
    const { type, title, summary, fullContent, sourceId, relevanceTags, eventDate } = req.body;

    const item = await prisma.shortTermContextItem.create({
        data: {
            type,
            title,
            summary: summary.slice(0, 200),
            fullContent,
            sourceId,
            relevanceTags: relevanceTags || [],
            eventDate: eventDate ? new Date(eventDate) : null,
            expiresAt: addDays(new Date(), 10),
            isActive: true,
        }
    });
    return sendSuccess(res, 201, 'Context item created.', item);
};

// GET /api/context/active
export const getActiveContext = async (_req: Request, res: Response) => {
    const items = await prisma.shortTermContextItem.findMany({
        where: { isActive: true, expiresAt: { gte: new Date() } },
        orderBy: { createdAt: 'desc' }, take: 50
    });
    return sendSuccess(res, 200, 'Active context items.', items);
};
