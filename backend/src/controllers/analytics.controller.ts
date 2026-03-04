import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import { sendSuccess, sendError } from '../utils/response.utils';
import { computePrediction } from '../services/prediction.service';
import { runBudgetSimulation } from '../services/prediction.service';

// ─── GET PREDICTION ───────────────────────────────────────────────────────────
export const getPrediction = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).userId;

        const cycle = await prisma.budgetCycle.findFirst({
            where: { userId, status: 'ACTIVE' }
        });

        if (!cycle) {
            return sendError(res, 404, 'NO_ACTIVE_BUDGET', 'No active budget to analyze.');
        }

        const prediction = computePrediction(cycle);
        return sendSuccess(res, 200, 'Prediction computed.', prediction);
    } catch (err) {
        console.error('[getPrediction]', err);
        return sendError(res, 500, 'SERVER_ERROR', 'Failed to compute prediction.');
    }
};

// ─── RUN SIMULATION ───────────────────────────────────────────────────────────
export const runSimulation = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).userId;
        const { simulationAmount } = req.body;

        const cycle = await prisma.budgetCycle.findFirst({
            where: { userId, status: 'ACTIVE' }
        });

        if (!cycle) {
            return sendError(res, 404, 'NO_ACTIVE_BUDGET', 'No active budget found.');
        }

        const result = runBudgetSimulation(cycle, simulationAmount);
        return sendSuccess(res, 200, 'Simulation complete.', result);
    } catch (err) {
        console.error('[runSimulation]', err);
        return sendError(res, 500, 'SERVER_ERROR', 'Simulation failed.');
    }
};

// ─── GET SPENDING SNAPSHOTS ───────────────────────────────────────────────────
export const getSpendingSnapshots = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).userId;

        const cycle = await prisma.budgetCycle.findFirst({
            where: { userId, status: 'ACTIVE' }
        });

        if (!cycle) {
            return sendError(res, 404, 'NO_ACTIVE_BUDGET', 'No active budget found.');
        }

        const snapshots = await prisma.spendingSnapshot.findMany({
            where: { userId, cycleId: cycle.id },
            orderBy: { date: 'asc' }
        });

        return sendSuccess(res, 200, 'Snapshots fetched.', { snapshots, cycle });
    } catch (err) {
        console.error('[getSpendingSnapshots]', err);
        return sendError(res, 500, 'SERVER_ERROR', 'Failed to fetch snapshots.');
    }
};
