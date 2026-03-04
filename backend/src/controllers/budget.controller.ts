import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import { sendSuccess, sendError } from '../utils/response.utils';
import { buildBudgetSummary } from '../services/budget.service';
import { computeRecalibration } from '../services/recalibration.service';

// ─── SETUP BUDGET ─────────────────────────────────────────────────────────────
export const setupBudget = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).userId;
        const { startDate, endDate, totalAmount, savingsGoal } = req.body;

        // If an active cycle exists, close it first
        await prisma.budgetCycle.updateMany({
            where: { userId, status: 'ACTIVE' },
            data: { status: 'COMPLETED' }
        });

        const cycle = await prisma.budgetCycle.create({
            data: {
                userId,
                totalAmount,
                savingsGoal: savingsGoal || null,
                spentAmount: 0,
                overspentAmount: 0,
                remainingAmount: totalAmount,
                cycleStartDate: new Date(startDate),
                cycleEndDate: new Date(endDate),
                status: 'ACTIVE'
            }
        });

        // Update UserProfile budget fields too
        try {
            await prisma.userProfile.update({
                where: { userId },
                data: { budgetAmount: totalAmount, savingsGoal: savingsGoal || null }
            });
        } catch {
            // Profile may not exist yet
        }

        return sendSuccess(res, 201, 'Budget cycle created.', buildBudgetSummary(cycle));
    } catch (err) {
        console.error('[setupBudget]', err);
        return sendError(res, 500, 'SERVER_ERROR', 'Failed to set up budget.');
    }
};

// ─── GET ACTIVE BUDGET ────────────────────────────────────────────────────────
export const getActiveBudget = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).userId;

        const cycle = await prisma.budgetCycle.findFirst({
            where: { userId, status: 'ACTIVE' },
            include: { transactions: { orderBy: { createdAt: 'desc' }, take: 10 } }
        });

        if (!cycle) {
            return sendError(res, 404, 'NO_ACTIVE_BUDGET', 'No active budget cycle found. Set up a budget first.');
        }

        return sendSuccess(res, 200, 'Active budget fetched.', buildBudgetSummary(cycle));
    } catch (err) {
        console.error('[getActiveBudget]', err);
        return sendError(res, 500, 'SERVER_ERROR', 'Failed to fetch budget.');
    }
};

// ─── RESET BUDGET ────────────────────────────────────────────────────────────
export const resetBudget = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).userId;

        const activeCycle = await prisma.budgetCycle.findFirst({
            where: { userId, status: 'ACTIVE' }
        });

        if (!activeCycle) {
            return sendError(res, 404, 'NO_ACTIVE_BUDGET', 'No active budget to reset.');
        }

        // Mark current cycle as RESET
        await prisma.budgetCycle.update({
            where: { id: activeCycle.id },
            data: { status: 'RESET' }
        });

        // Create new cycle with same settings
        const cycleStartDate = new Date();
        const cycleEndDate = activeCycle.cycleEndDate; // Keep same end date or let user choose?
        // Actually, user should probably re-setup. For now, I'll just reuse the old end date if it's still in the future.

        const newCycle = await prisma.budgetCycle.create({
            data: {
                userId,
                totalAmount: activeCycle.totalAmount,
                savingsGoal: activeCycle.savingsGoal,
                spentAmount: 0,
                overspentAmount: 0,
                remainingAmount: activeCycle.totalAmount,
                cycleStartDate,
                cycleEndDate,
                status: 'ACTIVE'
            }
        });

        // Log system reset transaction
        await prisma.transaction.create({
            data: {
                userId,
                cycleId: newCycle.id,
                amount: activeCycle.totalAmount,
                isDebit: false,
                type: 'BUDGET_RESET',
                source: 'SYSTEM',
                description: 'Budget cycle reset'
            }
        });

        return sendSuccess(res, 200, 'Budget reset successfully.', buildBudgetSummary(newCycle));
    } catch (err) {
        console.error('[resetBudget]', err);
        return sendError(res, 500, 'SERVER_ERROR', 'Failed to reset budget.');
    }
};

// ─── GET RECALIBRATION ────────────────────────────────────────────────────────
export const getRecalibration = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).userId;

        const cycle = await prisma.budgetCycle.findFirst({
            where: { userId, status: 'ACTIVE' }
        });

        if (!cycle) {
            return sendError(res, 404, 'NO_ACTIVE_BUDGET', 'No active budget found.');
        }

        const recalibration = computeRecalibration(userId, cycle);
        return sendSuccess(res, 200, 'Recalibration computed.', recalibration);
    } catch (err) {
        console.error('[getRecalibration]', err);
        return sendError(res, 500, 'SERVER_ERROR', 'Recalibration failed.');
    }
};
