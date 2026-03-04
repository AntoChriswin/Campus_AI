import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import { sendSuccess, sendError } from '../utils/response.utils';
import { buildMealPlan, recalculateEstimatedCosts, syncMealPlanWithActiveBudget } from '../services/mealPlan.service';
import { scoreAndRankItems, buildSlotExplanation } from '../services/recommendation.service';
import { format, startOfDay } from 'date-fns';
import { applyTransactionToBudget } from '../services/budget.service';

const PLAN_INCLUDE = {
    days: {
        orderBy: { dayNumber: 'asc' as const },
        include: {
            slots: {
                include: {
                    menuItem: {
                        include: { canteen: { select: { id: true, name: true, walkingTimeMin: true, campusBlock: true } } }
                    }
                }
            }
        }
    }
};

// ─── GENERATE MEAL PLAN ───────────────────────────────────────────────────────
export const generateMealPlan = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).userId;
        const { duration, totalBudget } = req.body;

        const plan = await buildMealPlan(userId, duration, totalBudget);

        // Auto-name the plan
        const durationLabel = duration === 'DAY' ? 'Day' : duration === 'WEEK' ? 'Week' : 'Month';
        const dateLabel = format(new Date(), 'MMM d');
        await prisma.mealPlan.update({
            where: { id: plan.id },
            data: { name: `${durationLabel} Plan · ${dateLabel}` }
        });

        // Re-fetch with the name
        const fullPlan = await prisma.mealPlan.findUnique({
            where: { id: plan.id },
            include: PLAN_INCLUDE
        });

        return sendSuccess(res, 201, 'Meal plan generated.', fullPlan);
    } catch (err) {
        console.error('[generateMealPlan]', err);
        return sendError(res, 500, 'SERVER_ERROR', 'Failed to generate meal plan.');
    }
};

// ─── GET ALL MEAL PLANS (summary list) ────────────────────────────────────────
export const getAllMealPlans = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).userId;

        const plans = await prisma.mealPlan.findMany({
            where: { userId },
            select: {
                id: true, name: true, duration: true,
                totalBudget: true, estimatedCost: true,
                status: true, createdAt: true,
                _count: { select: { days: true } }
            },
            orderBy: { createdAt: 'desc' }
        });

        return sendSuccess(res, 200, 'Meal plans fetched.', plans);
    } catch (err) {
        console.error('[getAllMealPlans]', err);
        return sendError(res, 500, 'SERVER_ERROR', 'Failed to fetch meal plans.');
    }
};

// ─── GET MEAL PLAN BY ID ──────────────────────────────────────────────────────
export const getMealPlanById = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).userId;
        const id = req.params.id as string;

        const plan = await prisma.mealPlan.findFirst({
            where: { id: id, userId },
            include: PLAN_INCLUDE
        });

        if (!plan) {
            return sendError(res, 404, 'NOT_FOUND', 'Meal plan not found.');
        }

        return sendSuccess(res, 200, 'Meal plan fetched.', plan);
    } catch (err) {
        console.error('[getMealPlanById]', err);
        return sendError(res, 500, 'SERVER_ERROR', 'Failed to fetch meal plan.');
    }
};

// ─── GET ACTIVE MEAL PLAN ─────────────────────────────────────────────────────
export const getActiveMealPlan = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).userId;

        const plan = await prisma.mealPlan.findFirst({
            where: { userId, status: 'ACTIVE' },
            include: PLAN_INCLUDE
        });

        if (!plan) {
            return sendError(res, 404, 'NO_ACTIVE_PLAN', 'No active meal plan found. Generate one first.');
        }

        return sendSuccess(res, 200, 'Active meal plan fetched.', plan);
    } catch (err) {
        console.error('[getActiveMealPlan]', err);
        return sendError(res, 500, 'SERVER_ERROR', 'Failed to fetch meal plan.');
    }
};

// ─── SET PLAN AS ACTIVE ───────────────────────────────────────────────────────
export const setActivePlan = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).userId;
        const id = req.params.id as string;

        // Verify ownership
        const plan = await prisma.mealPlan.findFirst({ where: { id: id, userId } });
        if (!plan) {
            return sendError(res, 404, 'NOT_FOUND', 'Meal plan not found.');
        }

        // Archive all other plans, set this one active
        await prisma.$transaction([
            prisma.mealPlan.updateMany({
                where: { userId, status: 'ACTIVE' },
                data: { status: 'ARCHIVED' }
            }),
            prisma.mealPlan.update({
                where: { id: id },
                data: { status: 'ACTIVE' }
            })
        ]);

        return sendSuccess(res, 200, 'Plan set as active.', null);
    } catch (err) {
        console.error('[setActivePlan]', err);
        return sendError(res, 500, 'SERVER_ERROR', 'Failed to set active plan.');
    }
};

// ─── DELETE MEAL PLAN ─────────────────────────────────────────────────────────
export const deleteMealPlan = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).userId;
        const id = req.params.id as string;

        const plan = await prisma.mealPlan.findFirst({ where: { id: id, userId } });
        if (!plan) {
            return sendError(res, 404, 'NOT_FOUND', 'Meal plan not found.');
        }

        await prisma.mealPlan.delete({ where: { id: id } });

        return sendSuccess(res, 200, 'Plan deleted.', null);
    } catch (err) {
        console.error('[deleteMealPlan]', err);
        return sendError(res, 500, 'SERVER_ERROR', 'Failed to delete plan.');
    }
};

// ─── ACCEPT MEAL PLAN (commits to MealHistory) ────────────────────────────────
export const acceptMealPlan = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).userId;

        const plan = await prisma.mealPlan.findFirst({
            where: { userId, status: 'ACTIVE' },
            include: { days: { include: { slots: { include: { menuItem: true } } } } }
        });

        if (!plan) {
            return sendError(res, 404, 'NO_ACTIVE_PLAN', 'No active plan to accept.');
        }

        // Write all slots into MealHistory so variety logic accounts for them
        const historyEntries = plan.days.flatMap(day =>
            day.slots.map(slot => ({
                userId,
                menuItemId: slot.menuItemId,
                canteenId: slot.menuItem.canteenId,
                slot: slot.slot,
                consumedAt: day.date
            }))
        );

        await prisma.mealHistory.createMany({ data: historyEntries, skipDuplicates: true });

        return sendSuccess(res, 200, 'Meal plan accepted and history updated.', null);
    } catch (err) {
        console.error('[acceptMealPlan]', err);
        return sendError(res, 500, 'SERVER_ERROR', 'Failed to accept meal plan.');
    }
};

// ─── REGENERATE A SINGLE SLOT ─────────────────────────────────────────────────
export const regenerateSlot = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).userId;
        const { slotId, excludeMenuItemIds } = req.body;

        const existingSlot = await prisma.mealPlanSlot.findFirst({
            where: { id: slotId },
            include: { day: { include: { mealPlan: true } }, menuItem: true }
        });

        if (!existingSlot || existingSlot.day.mealPlan.userId !== userId) {
            return sendError(res, 404, 'NOT_FOUND', 'Slot not found.');
        }

        // Get a new recommendation, excluding current item and any user-specified exclusions
        const exclude = [existingSlot.menuItemId, ...(excludeMenuItemIds || [])];
        const ranked = await scoreAndRankItems(userId, existingSlot.slot, existingSlot.day.dailyBudget, 5, exclude);

        if (!ranked.length) {
            return sendError(res, 404, 'NO_ALTERNATIVES', 'No alternative options found for this slot.');
        }

        const newItem = ranked[0];
        const explanation = buildSlotExplanation(newItem, existingSlot.slot, existingSlot.day.dailyBudget, userId);

        const updatedSlot = await prisma.mealPlanSlot.update({
            where: { id: slotId },
            data: {
                menuItemId: newItem.id,
                budgetReason: explanation.budgetReason,
                distanceReason: explanation.distanceReason,
                varietyReason: explanation.varietyReason,
                overallScore: newItem.score,
                alternatives: ranked.slice(1, 4).map(i => ({
                    menuItemId: i.id,
                    name: i.name,
                    price: i.price,
                    canteenName: i.canteen.name
                }))
            },
            include: { menuItem: { include: { canteen: true } } }
        });

        // Recalculate day and plan estimated costs
        await recalculateEstimatedCosts(existingSlot.day.mealPlan.id);

        const updatedPlan = await prisma.mealPlan.findUnique({
            where: { id: existingSlot.day.mealPlan.id },
            select: { estimatedCost: true, totalBudget: true }
        });

        return sendSuccess(res, 200, 'Slot regenerated.', {
            slot: updatedSlot,
            planEstimatedCost: updatedPlan?.estimatedCost,
            planTotalBudget: updatedPlan?.totalBudget
        });
    } catch (err) {
        console.error('[regenerateSlot]', err);
        return sendError(res, 500, 'SERVER_ERROR', 'Slot regeneration failed.');
    }
};

// ─── SYNC MEAL PLAN WITH BUDGET ───────────────────────────────────────────────
export const syncWithBudget = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).userId;
        const updatedPlan = await syncMealPlanWithActiveBudget(userId);

        if (!updatedPlan) {
            return sendError(res, 404, 'NO_ACTIVE_BUDGET', 'No active budget cycle found.');
        }

        // Re-fetch with all slots
        const fullPlan = await prisma.mealPlan.findUnique({
            where: { id: updatedPlan.id },
            include: PLAN_INCLUDE
        });

        return sendSuccess(res, 201, 'Meal plan synced with budget.', fullPlan);
    } catch (err) {
        console.error('[syncWithBudget]', err);
        return sendError(res, 500, 'SERVER_ERROR', 'Failed to sync meal plan with budget.');
    }
};

// ─── GET TODAY'S PLANNED MEALS ──────────────────────────────────────────────
export const getTodayPlannedMeals = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).userId;
        const today = startOfDay(new Date());

        const planDay = await prisma.mealPlanDay.findFirst({
            where: {
                mealPlan: { userId, status: 'ACTIVE' },
                date: today
            },
            include: {
                slots: {
                    include: {
                        menuItem: {
                            include: { canteen: true }
                        }
                    }
                }
            }
        });

        if (!planDay) {
            return sendSuccess(res, 200, 'No planned meals for today.', null);
        }

        return sendSuccess(res, 200, 'Today\'s planned meals fetched.', planDay.slots);
    } catch (err) {
        console.error('[getTodayPlannedMeals]', err);
        return sendError(res, 500, 'SERVER_ERROR', 'Failed to fetch today\'s meals.');
    }
};

// ─── ORDER PLANNED MEAL ──────────────────────────────────────────────────────
export const orderPlannedMeal = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).userId;
        const { slotId } = req.body;

        const slot = await prisma.mealPlanSlot.findUnique({
            where: { id: slotId },
            include: { 
                menuItem: { include: { canteen: true } },
                day: { include: { mealPlan: true } }
            }
        });

        if (!slot || slot.day.mealPlan.userId !== userId) {
            return sendError(res, 404, 'NOT_FOUND', 'Planned meal not found.');
        }

        if (slot.isConsumed) {
            return sendError(res, 400, 'ALREADY_CONSUMED', 'This meal has already been ordered.');
        }

        // 1. Create a transaction for the budget
        const cycle = await prisma.budgetCycle.findFirst({
            where: { userId, status: 'ACTIVE' }
        });

        if (!cycle) {
            return sendError(res, 400, 'NO_ACTIVE_BUDGET', 'No active budget to deduct from.');
        }

        const transaction = await prisma.transaction.create({
            data: {
                userId,
                cycleId: cycle.id,
                amount: slot.menuItem.price,
                isDebit: true,
                type: 'FOOD_AUTO',
                source: 'CANTEEN',
                description: `Planned ${slot.slot.toLowerCase()}: ${slot.menuItem.name} @ ${slot.menuItem.canteen.name}`,
                referenceId: slot.id
            }
        });

        // 2. Apply transaction to budget
        await applyTransactionToBudget(cycle, slot.menuItem.price, true);

        // 3. Create a formal Order record
        await prisma.order.create({
            data: {
                userId,
                canteenId: slot.menuItem.canteenId,
                status: 'CONFIRMED',
                totalAmount: slot.menuItem.price,
                note: `Order from AI Meal Plan (${slot.slot})`,
                budgetDeducted: true,
                items: {
                    create: {
                        menuItemId: slot.menuItemId,
                        quantity: 1,
                        unitPrice: slot.menuItem.price,
                        totalPrice: slot.menuItem.price
                    }
                }
            }
        });

        // 4. Mark slot as consumed
        const updatedSlot = await prisma.mealPlanSlot.update({
            where: { id: slotId },
            data: { 
                isConsumed: true,
                consumedAt: new Date()
            },
            include: { menuItem: { include: { canteen: true } } }
        });

        // 5. Add to meal history
        await prisma.mealHistory.create({
            data: {
                userId,
                menuItemId: slot.menuItemId,
                canteenId: slot.menuItem.canteenId,
                slot: slot.slot,
                consumedAt: new Date()
            }
        });

        return sendSuccess(res, 200, 'Meal ordered successfully.', updatedSlot);
    } catch (err) {
        console.error('[orderPlannedMeal]', err);
        return sendError(res, 500, 'SERVER_ERROR', 'Failed to order planned meal.');
    }
};
