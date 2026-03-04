import prisma from '../utils/prisma';
import { addDays, startOfDay } from 'date-fns';
import { scoreAndRankItems, buildSlotExplanation } from './recommendation.service';
import { getAIMealRecommendation, getAIExplanation, isAIEnabled } from './ai.service';

const SLOTS = ['BREAKFAST', 'LUNCH', 'DINNER'] as const;
const SLOT_SPLITS: Record<string, number> = { BREAKFAST: 0.25, LUNCH: 0.40, DINNER: 0.35 };

export const buildMealPlan = async (
    userId: string,
    totalBudget: number,
    startDate: Date = startOfDay(new Date()),
    endDate?: Date
) => {
    // If no endDate provided, default to 7 days
    const finalEndDate = endDate || addDays(startDate, 6);
    const totalDays = Math.max(1, Math.ceil((finalEndDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)));
    const dailyBudget = totalBudget / totalDays;
    const duration = totalDays === 1 ? 'DAY' : totalDays <= 7 ? 'WEEK' : 'MONTH';

    // Fetch user profile for AI context
    const user = await prisma.user.findUnique({
        where: { id: userId },
        include: { profile: true }
    });

    const userProfile = {
        name: user?.name || 'Student',
        dietaryPreference: user?.profile?.dietaryPreference || 'NO_PREFERENCE',
        preferredBlock: user?.profile?.preferredBlock || null,
        interests: user?.profile?.interests || []
    };

    // Get recent meal names for variety (now with proper relation)
    const recentHistory = await prisma.mealHistory.findMany({
        where: { userId },
        orderBy: { consumedAt: 'desc' },
        take: 20,
        include: { menuItem: { select: { name: true } } }
    });
    const recentMealNames = recentHistory.map(h => h.menuItem.name);

    // Create the plan shell
    const plan = await prisma.mealPlan.create({
        data: {
            userId,
            duration,
            startDate,
            endDate: finalEndDate,
            totalBudget,
            estimatedCost: 0,
            status: 'DRAFT'
        }
    });

    let totalEstimatedCost = 0;
    let remainingBudget = totalBudget;
    const aiEnabled = isAIEnabled();

    // Track items picked in this plan generation to avoid repetition within the plan itself
    const recentlyPickedIds: Record<number, string[]> = {}; // Key: dayNumber, Value: [menuItemIds]

    console.log(`[MealPlan] Generating ${duration} plan for user ${userId}, AI: ${aiEnabled ? 'ON' : 'OFF'}`);

    for (let dayNum = 0; dayNum < totalDays; dayNum++) {
        const dayNumber = dayNum + 1;
        recentlyPickedIds[dayNumber] = [];
        const date = addDays(startDate, dayNum);
        let dailyEstimated = 0;
        const remainingDays = totalDays - dayNum;
        const dynamicDailyBudget = remainingBudget / remainingDays;

        const day = await prisma.mealPlanDay.create({
            data: {
                mealPlanId: plan.id,
                date,
                dayNumber: dayNum + 1,
                dailyBudget: dynamicDailyBudget,
                estimatedCost: 0
            }
        });

        let filledSlots = 0;
        for (const slot of SLOTS) {
            // For LUNCH and DINNER, if we haven't filled anything yet today, 
            // ensure we find something even if it slightly breaks the budget split.
            const minMealsNeeded = 2;
            const currentSlotBudgetLimit = (filledSlots < minMealsNeeded && (slot === 'LUNCH' || slot === 'DINNER'))
                ? Math.max(dynamicDailyBudget, 120) // Use full day's or a floor if we are desperate
                : dynamicDailyBudget;

            // Ensure we don't pick an item that was already picked earlier in the same plan (not just history)
            // for the same day or the last 3 days.
            let excludeIds = [
                ...(recentlyPickedIds[dayNumber] || []), // Same day
                ...(recentlyPickedIds[dayNumber - 1] || []), // 1 day ago
                ...(recentlyPickedIds[dayNumber - 2] || []), // 2 days ago
                ...(recentlyPickedIds[dayNumber - 3] || []) // 3 days ago
            ];
            
            let ranked = await scoreAndRankItems(userId, slot, currentSlotBudgetLimit, 8, excludeIds);

            // FALLBACK: If variety is too high and we find no food, slowly reduce exclusions
            if (!ranked.length && excludeIds.length > 0) {
                console.warn(`[MealPlan] No items found with full exclusions. Reducing exclusion window...`);
                // Try excluding only last 2 days
                excludeIds = [
                    ...(recentlyPickedIds[dayNumber] || []),
                    ...(recentlyPickedIds[dayNumber - 1] || []),
                    ...(recentlyPickedIds[dayNumber - 2] || [])
                ];
                ranked = await scoreAndRankItems(userId, slot, currentSlotBudgetLimit, 8, excludeIds);

                if (!ranked.length) {
                    // Try excluding only same day and yesterday
                    excludeIds = [
                        ...(recentlyPickedIds[dayNumber] || []),
                        ...(recentlyPickedIds[dayNumber - 1] || [])
                    ];
                    ranked = await scoreAndRankItems(userId, slot, currentSlotBudgetLimit, 8, excludeIds);
                }

                if (!ranked.length) {
                    // Final fallback: only exclude same day items
                    excludeIds = [...(recentlyPickedIds[dayNumber] || [])];
                    ranked = await scoreAndRankItems(userId, slot, currentSlotBudgetLimit, 8, excludeIds);
                }
            }

            if (!ranked.length) {
                continue;
            }

            const slotBudget = dailyBudget * (SLOT_SPLITS[slot] || 0.33);
            let pick = ranked[0];
            let alternatives = ranked.slice(1, 4);
            let aiInsight: string | null = null;

            // ─── AI Enhancement ──────────────────────────────────
            if (aiEnabled && ranked.length >= 2) {
                try {
                    console.log(`[AI] Requesting recommendation for Day ${dayNum + 1} ${slot}...`);
                    const aiResult = await getAIMealRecommendation(
                        userProfile,
                        slot,
                        slotBudget,
                        ranked.slice(0, 8).map(r => ({
                            id: r.id,
                            name: r.name,
                            price: r.price,
                            category: r.category,
                            dietTag: r.dietTag,
                            tags: r.tags,
                            canteenName: r.canteen.name,
                            walkingTimeMin: r.canteen.walkingTimeMin,
                            score: r.score
                        })),
                        recentMealNames,
                        { dayNumber: dayNum + 1, totalDays, remainingBudget }
                    );

                    if (aiResult && aiResult.rankings.length > 0) {
                        // Apply AI score boosts to rerank
                        const boostedRanked = ranked.map(item => {
                            const aiItem = aiResult.rankings.find(r => r.menuItemId === item.id);
                            return {
                                ...item,
                                score: item.score + (aiItem?.aiScore || 0),
                                aiReason: aiItem?.aiReason || null
                            };
                        }).sort((a, b) => b.score - a.score);

                        pick = boostedRanked[0];
                        alternatives = boostedRanked.slice(1, 4);
                        aiInsight = aiResult.insight || (pick as any).aiReason || null;
                        console.log(`[AI] Day ${dayNum + 1} ${slot}: picked "${pick.name}" (AI insight: ${aiInsight})`);
                    }
                } catch (err) {
                    console.warn(`[AI] Failed for Day ${dayNum + 1} ${slot}:`, (err as Error).message);
                    // AI failed, proceed with algorithmic pick
                }
            }

            // ─── Build explanation ─────────────────────────────────
            let explanation = buildSlotExplanation(pick, slot, dailyBudget, userId);

            // Try AI-enhanced explanation (only for first few days to save API calls)
            if (aiEnabled && dayNum < 3) {
                try {
                    const aiExplanation = await getAIExplanation(
                        pick.name,
                        pick.canteen.name,
                        pick.price,
                        slot,
                        slotBudget,
                        pick.canteen.walkingTimeMin,
                        pick.daysAgoLastEaten,
                        userProfile.dietaryPreference
                    );

                    if (aiExplanation) {
                        explanation = {
                            budgetReason: aiExplanation.budgetReason,
                            distanceReason: aiExplanation.distanceReason,
                            varietyReason: aiExplanation.varietyReason
                        };
                        if (!aiInsight && aiExplanation.aiInsight) {
                            aiInsight = aiExplanation.aiInsight;
                        }
                    }
                } catch {
                    // Use algorithmic explanation
                }
            }

            await prisma.mealPlanSlot.create({
                data: {
                    dayId: day.id,
                    slot,
                    menuItemId: pick.id,
                    budgetReason: explanation.budgetReason,
                    distanceReason: explanation.distanceReason,
                    varietyReason: explanation.varietyReason,
                    aiInsight,
                    overallScore: pick.score,
                    alternatives: alternatives.slice(0, 3).map(i => ({
                        menuItemId: i.id,
                        name: i.name,
                        price: i.price,
                        canteenName: i.canteen.name
                    }))
                }
            });

            filledSlots++;
            dailyEstimated += pick.price;
            recentMealNames.unshift(pick.name);
            recentlyPickedIds[dayNumber].push(pick.id);
        }

        await prisma.mealPlanDay.update({
            where: { id: day.id },
            data: { estimatedCost: dailyEstimated }
        });

        totalEstimatedCost += dailyEstimated;
        remainingBudget -= dailyEstimated;
    }

    // Update plan total estimated cost
    const finalPlan = await prisma.mealPlan.update({
        where: { id: plan.id },
        data: { estimatedCost: totalEstimatedCost },
        include: {
            days: {
                orderBy: { dayNumber: 'asc' },
                include: {
                    slots: {
                        include: {
                            menuItem: { include: { canteen: { select: { id: true, name: true, walkingTimeMin: true, campusBlock: true } } } }
                        }
                    }
                }
            }
        }
    });

    return finalPlan;
};

// ─── Recalculate estimated costs after slot regeneration ──────────────────────
export const recalculateEstimatedCosts = async (planId: string) => {
    const plan = await prisma.mealPlan.findUnique({
        where: { id: planId },
        include: {
            days: {
                include: {
                    slots: {
                        include: { menuItem: true }
                    }
                }
            }
        }
    });

    if (!plan) return;

    let totalEstimatedCost = 0;

    for (const day of plan.days) {
        const dailyCost = day.slots.reduce((sum, slot) => sum + slot.menuItem.price, 0);
        await prisma.mealPlanDay.update({
            where: { id: day.id },
            data: { estimatedCost: dailyCost }
        });
        totalEstimatedCost += dailyCost;
    }

    await prisma.mealPlan.update({
        where: { id: planId },
        data: { estimatedCost: totalEstimatedCost }
    });
};

export function daysInCurrentMonth(): number {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
}

export const syncMealPlanWithActiveBudget = async (userId: string) => {
    // 1. Get active budget
    const activeBudget = await prisma.budgetCycle.findFirst({
        where: { userId, status: 'ACTIVE' }
    });

    if (!activeBudget) return null;

    // 2. Deactivate existing active meal plan
    await prisma.mealPlan.updateMany({
        where: { userId, status: 'ACTIVE' },
        data: { status: 'ARCHIVED' }
    });

    // 3. Build new plan from current date to budget end date
    const today = startOfDay(new Date());
    
    // Calculate remaining budget for the plan
    // If we've already spent some today, we should account for it, 
    // but buildMealPlan will just divide remainingAmount by remaining days.
    const plan = await buildMealPlan(
        userId,
        activeBudget.remainingAmount,
        today,
        activeBudget.cycleEndDate
    );

    // 4. Update name and set status to ACTIVE
    const dateLabel = new Date().toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
    return prisma.mealPlan.update({
        where: { id: plan.id },
        data: { 
            name: `Sync Plan · ${dateLabel}`,
            status: 'ACTIVE'
        }
    });
};
