import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import { sendSuccess, sendError } from '../utils/response.utils';
import { applyTransactionToBudget } from '../services/budget.service';
import { syncMealPlanWithActiveBudget } from '../services/mealPlan.service';

// ─── ADD MANUAL EXPENSE ───────────────────────────────────────────────────────
export const addManualExpense = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).userId;
        const { amount, description, note } = req.body;

        const cycle = await prisma.budgetCycle.findFirst({
            where: { userId, status: 'ACTIVE' }
        });

        if (!cycle) {
            return sendError(res, 404, 'NO_ACTIVE_BUDGET', 'Set up a budget before logging expenses.');
        }

        // Allow over-spending but track it accurately
        const transaction = await prisma.transaction.create({
            data: {
                userId,
                cycleId: cycle.id,
                amount,
                isDebit: true,
                type: 'MANUAL_EXPENSE',
                source: 'MANUAL',
                description,
                note: note || null
            }
        });

        // Update budget cycle totals
        const updatedCycle = await applyTransactionToBudget(cycle, amount, true);

        // AUTO-REPLAN: If user has an active meal plan, re-sync it now
        const activeMealPlan = await prisma.mealPlan.findFirst({
            where: { userId, status: 'ACTIVE' }
        });
        if (activeMealPlan) {
            await syncMealPlanWithActiveBudget(userId);
        }

        return sendSuccess(res, 201, 'Expense logged.', {
            transaction,
            updatedBudget: {
                spentAmount: updatedCycle.spentAmount,
                remainingAmount: updatedCycle.remainingAmount
            }
        });
    } catch (err) {
        console.error('[addManualExpense]', err);
        return sendError(res, 500, 'SERVER_ERROR', 'Failed to log expense.');
    }
};

// ─── AUTO DEDUCTION (called internally by Feature 03 and Feature 04) ──────────
export const addAutoDeduction = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).userId;
        const { amount, description, source, referenceId } = req.body;

        const cycle = await prisma.budgetCycle.findFirst({
            where: { userId, status: 'ACTIVE' }
        });

        if (!cycle) {
            // If no budget is set up, silently skip deduction but return success
            return sendSuccess(res, 200, 'No active budget. Expense not tracked.', null);
        }

        const type = source === 'CANTEEN' ? 'FOOD_AUTO' : 'EVENT_AUTO';

        const transaction = await prisma.transaction.create({
            data: {
                userId,
                cycleId: cycle.id,
                amount,
                isDebit: true,
                type,
                source,
                description,
                referenceId: referenceId || null
            }
        });

        const updatedCycle = await applyTransactionToBudget(cycle, amount, true);

        // AUTO-REPLAN: If user has an active meal plan, re-sync it now
        const activeMealPlan = await prisma.mealPlan.findFirst({
            where: { userId, status: 'ACTIVE' }
        });
        if (activeMealPlan) {
            await syncMealPlanWithActiveBudget(userId);
        }

        return sendSuccess(res, 201, 'Auto-deduction applied.', {
            transaction,
            updatedBudget: {
                spentAmount: updatedCycle.spentAmount,
                remainingAmount: updatedCycle.remainingAmount
            }
        });
    } catch (err) {
        console.error('[addAutoDeduction]', err);
        return sendError(res, 500, 'SERVER_ERROR', 'Auto-deduction failed.');
    }
};

// ─── GET TRANSACTION HISTORY ──────────────────────────────────────────────────
export const getTransactionHistory = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).userId;
        const { page = '1', limit = '20', source, type } = req.query;

        const pageNum = Math.max(parseInt(page as string), 1);
        const limitNum = Math.min(parseInt(limit as string), 50);
        const skip = (pageNum - 1) * limitNum;

        const where: Record<string, any> = { userId };
        if (source) where.source = source as string;
        if (type) where.type = type as string;

        const [transactions, total] = await Promise.all([
            prisma.transaction.findMany({
                where,
                orderBy: { createdAt: 'desc' },
                skip,
                take: limitNum
            }),
            prisma.transaction.count({ where })
        ]);

        return sendSuccess(res, 200, 'Transactions fetched.', {
            transactions,
            pagination: { page: pageNum, limit: limitNum, total, pages: Math.ceil(total / limitNum) }
        });
    } catch (err) {
        console.error('[getTransactionHistory]', err);
        return sendError(res, 500, 'SERVER_ERROR', 'Failed to fetch transactions.');
    }
};

// ─── DELETE TRANSACTION ───────────────────────────────────────────────────────
// Only MANUAL_EXPENSE transactions can be deleted
export const deleteTransaction = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).userId;
        const id = req.params.id as string;

        const transaction = await prisma.transaction.findFirst({
            where: { id, userId }
        });

        if (!transaction) {
            return sendError(res, 404, 'NOT_FOUND', 'Transaction not found.');
        }

        if (transaction.type !== 'MANUAL_EXPENSE') {
            return sendError(res, 403, 'FORBIDDEN', 'Only manually logged expenses can be deleted.');
        }

        await prisma.transaction.delete({ where: { id } });

        // Reverse the budget deduction
        const cycle = await prisma.budgetCycle.findUnique({ where: { id: transaction.cycleId } });
        if (cycle && cycle.status === 'ACTIVE') {
            await applyTransactionToBudget(cycle, transaction.amount, false); // false = credit back
            
            // AUTO-REPLAN: Re-sync meal plan
            const activeMealPlan = await prisma.mealPlan.findFirst({
                where: { userId, status: 'ACTIVE' }
            });
            if (activeMealPlan) {
                await syncMealPlanWithActiveBudget(userId);
            }
        }

        return sendSuccess(res, 200, 'Transaction deleted.', null);
    } catch (err) {
        console.error('[deleteTransaction]', err);
        return sendError(res, 500, 'SERVER_ERROR', 'Failed to delete transaction.');
    }
};
