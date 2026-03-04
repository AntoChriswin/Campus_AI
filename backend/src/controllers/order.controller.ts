import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import { sendSuccess, sendError } from '../utils/response.utils';
import { applyTransactionToBudget } from '../services/budget.service';

// ─── PLACE ORDER ──────────────────────────────────────────────────────────────
export const placeOrder = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).userId;
        const { canteenId, items, note } = req.body;

        // Validate all items exist and are available
        const menuItems = await prisma.menuItem.findMany({
            where: {
                id: { in: items.map((i: any) => i.menuItemId) },
                canteenId,
                isAvailable: true
            }
        });

        if (menuItems.length !== items.length) {
            return sendError(res, 422, 'INVALID_ITEMS', 'One or more items are unavailable or do not belong to this canteen.');
        }

        // Compute totals
        const orderItems = items.map((item: any) => {
            const menuItem = menuItems.find(m => m.id === item.menuItemId)!;
            const totalPrice = menuItem.price * item.quantity;
            return {
                menuItemId: item.menuItemId,
                quantity: item.quantity,
                unitPrice: menuItem.price,
                totalPrice
            };
        });

        const totalAmount = orderItems.reduce((sum: number, i: any) => sum + i.totalPrice, 0);

        // Create the order
        const order = await prisma.order.create({
            data: {
                userId,
                canteenId,
                totalAmount,
                note: note || null,
                status: 'CONFIRMED',
                items: { create: orderItems }
            },
            include: { items: { include: { menuItem: true } } }
        });

        // Budget deduction
        let budgetBefore: number | null = null;
        let budgetAfter: number | null = null;
        let budgetDeducted = false;

        try {
            const cycle = await prisma.budgetCycle.findFirst({
                where: { userId, status: 'ACTIVE' }
            });

            if (cycle) {
                budgetBefore = cycle.remainingAmount;

                await prisma.transaction.create({
                    data: {
                        userId,
                        cycleId: cycle.id,
                        amount: totalAmount,
                        isDebit: true,
                        type: 'FOOD_AUTO',
                        source: 'CANTEEN',
                        description: `Order at canteen`,
                        referenceId: order.id
                    }
                });

                const updatedCycle = await applyTransactionToBudget(cycle, totalAmount, true);
                budgetAfter = updatedCycle.remainingAmount;
                budgetDeducted = true;

                await prisma.order.update({
                    where: { id: order.id },
                    data: { budgetDeducted: true }
                });
            }
        } catch {
            console.warn(`[placeOrder] Budget deduction failed for order ${order.id}`);
        }

        // Log meal in history for each item ordered
        const slot = determineCurrentSlot();
        await prisma.mealHistory.createMany({
            data: orderItems.map((item: any) => ({
                userId,
                menuItemId: item.menuItemId,
                canteenId,
                slot,
                consumedAt: new Date()
            })),
            skipDuplicates: true
        });

        return sendSuccess(res, 201, 'Order placed successfully.', {
            order,
            budgetBefore,
            budgetAfter,
            budgetDeducted,
            amountDeducted: budgetDeducted ? totalAmount : 0
        });
    } catch (err) {
        console.error('[placeOrder]', err);
        return sendError(res, 500, 'SERVER_ERROR', 'Failed to place order.');
    }
};

// ─── GET ORDER HISTORY ────────────────────────────────────────────────────────
export const getOrderHistory = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).userId;
        const { page = '1', limit = '10' } = req.query;
        const pageNum = Math.max(parseInt(page as string), 1);
        const limitNum = Math.min(parseInt(limit as string), 20);

        const [orders, total] = await Promise.all([
            prisma.order.findMany({
                where: { userId },
                include: { items: { include: { menuItem: { select: { name: true, price: true } } } } },
                orderBy: { createdAt: 'desc' },
                skip: (pageNum - 1) * limitNum,
                take: limitNum
            }),
            prisma.order.count({ where: { userId } })
        ]);

        return sendSuccess(res, 200, 'Order history.', {
            orders,
            pagination: { page: pageNum, limit: limitNum, total, pages: Math.ceil(total / limitNum) }
        });
    } catch (err) {
        console.error('[getOrderHistory]', err);
        return sendError(res, 500, 'SERVER_ERROR', 'Failed to fetch order history.');
    }
};

// ─── CANCEL ORDER ────────────────────────────────────────────────────────────
export const cancelOrder = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).userId;
        const { id } = req.params;
        const orderId = id as string;

        const order = await prisma.order.findFirst({ where: { id: orderId, userId } });

        if (!order) return sendError(res, 404, 'NOT_FOUND', 'Order not found.');
        if (order.status === 'CANCELLED') return sendError(res, 409, 'ALREADY_CANCELLED', 'Order already cancelled.');
        if (order.status === 'READY') return sendError(res, 409, 'ORDER_READY', 'Cannot cancel a ready order.');

        await prisma.order.update({ where: { id: orderId }, data: { status: 'CANCELLED' } });

        return sendSuccess(res, 200, 'Order cancelled.', null);
    } catch (err) {
        console.error('[cancelOrder]', err);
        return sendError(res, 500, 'SERVER_ERROR', 'Cancellation failed.');
    }
};

// ─── Helper ───────────────────────────────────────────────────────────────────
function determineCurrentSlot(): 'BREAKFAST' | 'LUNCH' | 'DINNER' {
    const hour = new Date().getHours();
    if (hour < 11) return 'BREAKFAST';
    if (hour < 16) return 'LUNCH';
    return 'DINNER';
}
