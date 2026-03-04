import prisma from '../utils/prisma';
import { differenceInCalendarDays, subDays } from 'date-fns';

// Variety is now the highest weighted factor (0.40) to ensure non-repetitive plans
const WEIGHTS = { budget: 0.20, distance: 0.15, diet: 0.15, variety: 0.40, popularity: 0.10 };
const MAX_WALKING_TIME = 15;

// ─── Score and rank menu items for a given slot ───────────────────────────────
export const scoreAndRankItems = async (
    userId: string,
    slot: string,
    dailyBudget: number | undefined,
    topN: number = 10,
    excludeIds: string[] = []
) => {
    // Fetch user profile for dietary preference and preferred block
    const user = await prisma.user.findUnique({
        where: { id: userId },
        include: { profile: true }
    });

    const dietPref = user?.profile?.dietaryPreference || 'NO_PREFERENCE';
    const preferredBlock = user?.profile?.preferredBlock || null;

    // Determine slot budget
    let slotBudget = 999999; // No constraint if no budget provided
    if (dailyBudget) {
        const splits: Record<string, number> = {
            BREAKFAST: 0.25, LUNCH: 0.40, DINNER: 0.35, SNACKS: 0.10
        };
        slotBudget = dailyBudget * (splits[slot] || 0.33);
    }

    // If daily budget is low (e.g. < ₹150), be more generous with slot budgets
    // to ensure we find food. Don't worry about saving if budget is tight.
    if (dailyBudget && dailyBudget < 150) {
        slotBudget = Math.max(slotBudget, dailyBudget * 0.45); // Allow up to 45% for any single meal
    }

    // Ensure a minimum floor for the slot budget so recommendations don't disappear entirely
    const floor = slot === 'BREAKFAST' ? 25 : 45;
    slotBudget = Math.max(slotBudget, floor); 

    console.log(`[Recommendation] Slot: ${slot}, DailyBudget: ${dailyBudget}, Calculated SlotBudget: ${slotBudget}`);

    // Apply recalibration cap if available
    try {
        const cycle = await prisma.budgetCycle.findFirst({
            where: { userId, status: 'ACTIVE' }
        });
        if (cycle) {
            const daysRemaining = Math.max(differenceInCalendarDays(new Date(cycle.cycleEndDate), new Date()), 1);
            const dailyAlloc = cycle.remainingAmount / daysRemaining;
            const maxMealBudget = Math.max(dailyAlloc / 3, 30);
            const remainingPercent = (cycle.remainingAmount / cycle.totalAmount) * 100;

            if (remainingPercent <= 20) {
                // preferCheapAlternatives is true for WARNING and CRITICAL
                slotBudget = Math.min(slotBudget, maxMealBudget);
            }
        }
    } catch { /* proceed without recalibration */ }

    // Map slot to categories
    const slotCategories: Record<string, string[]> = {
        BREAKFAST: ['BREAKFAST'],
        LUNCH: ['LUNCH', 'COMBO'],
        DINNER: ['DINNER'],
        SNACKS: ['SNACKS', 'BEVERAGES']
    };

    const categories = slotCategories[slot] || [slot];

    // Build diet filter
    const dietFilter: any = {};
    if (dietPref === 'VEG') dietFilter.dietTag = 'VEG';
    else if (dietPref === 'VEGAN') dietFilter.dietTag = 'VEGAN';
    // NON_VEG and NO_PREFERENCE: allow all

    // Fetch eligible items
    const items = await prisma.menuItem.findMany({
        where: {
            isAvailable: true,
            category: { in: categories as any },
            price: { lte: slotBudget },
            id: { notIn: excludeIds },
            ...dietFilter
        },
        include: { canteen: true }
    });

    // Fetch meal history (last 10 days)
    const historyWindow = subDays(new Date(), 10);
    const mealHistory = await prisma.mealHistory.findMany({
        where: { userId, consumedAt: { gte: historyWindow } }
    });

    const historyMap = new Map<string, Date>(); // Key: menuItemId, Value: lastConsumedDate
    for (const entry of mealHistory) {
        const key = entry.menuItemId;
        if (!historyMap.has(key) || entry.consumedAt > historyMap.get(key)!) {
            historyMap.set(key, entry.consumedAt);
        }
    }

    // Count recent canteen usage for same-canteen penalty
    const recentCanteenCount = new Map<string, number>();
    for (const entry of mealHistory) {
        const daysAgo = differenceInCalendarDays(new Date(), entry.consumedAt);
        if (daysAgo <= 3) {
            recentCanteenCount.set(entry.canteenId, (recentCanteenCount.get(entry.canteenId) || 0) + 1);
        }
    }

    // Score each item
    const scored = items.map(item => {
        // Budget score: normalized score for how well it fits.
        // If budget is extremely tight, we just want to find any item under budget,
        // so we don't penalize expensive items as much if they are below slotBudget.
        let budgetScore = 1.0;
        if (slotBudget < 999999) {
            budgetScore = Math.min(1 - (item.price / slotBudget) * 0.2, 1.0);
        }

        // Distance score
        let distanceScore = Math.max(1 - (item.canteen.walkingTimeMin / MAX_WALKING_TIME), 0);
        if (preferredBlock && item.canteen.campusBlock === preferredBlock) {
            distanceScore = Math.min(distanceScore + 0.2, 1.0);
        }
        // Same canteen penalty
        const canteenUsage = recentCanteenCount.get(item.canteenId) || 0;
        if (canteenUsage >= 3) {
            distanceScore *= 0.8;
        }

        // Diet score
        let dietScore: number;
        if (dietPref === 'NO_PREFERENCE') dietScore = 0.8;
        else if (
            (dietPref === 'VEG' && item.dietTag === 'VEG') ||
            (dietPref === 'VEGAN' && item.dietTag === 'VEGAN') ||
            (dietPref === 'NON_VEG')
        ) dietScore = 1.0;
        else dietScore = 0.0;

        // Variety score (last 10 days)
        const lastEaten = historyMap.get(item.id);
        let varietyScore: number;
        if (!lastEaten) {
            varietyScore = 1.0;
        } else {
            const daysAgo = differenceInCalendarDays(new Date(), lastEaten);
            // Stronger penalties for items eaten within the last week
            if (daysAgo >= 10) varietyScore = 1.0;
            else if (daysAgo >= 7) varietyScore = 0.8;
            else if (daysAgo >= 5) varietyScore = 0.4;
            else if (daysAgo >= 3) varietyScore = 0.1;
            else varietyScore = 0.0; // Hard exclude if eaten in the last 2 days
        }

        // Popularity score
        const popularityScore = item.tags.includes('popular') ? 0.8 : 0.4;

        // Composite
        const score =
            WEIGHTS.budget * budgetScore +
            WEIGHTS.distance * distanceScore +
            WEIGHTS.diet * dietScore +
            WEIGHTS.variety * varietyScore +
            WEIGHTS.popularity * popularityScore;

        const daysAgoLastEaten = lastEaten
            ? differenceInCalendarDays(new Date(), lastEaten)
            : null;

        return { ...item, score, budgetScore, distanceScore, dietScore, varietyScore, popularityScore, daysAgoLastEaten };
    });

    // Filter out zero-diet items, zero-variety items (eaten yesterday) and sort
    return scored
        .filter(i => i.dietScore > 0 && i.varietyScore > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, topN);
};

// ─── Attach budget badges to canteen menu items ───────────────────────────────
export const attachBudgetBadges = async (userId: string, canteens: any[]) => {
    let dailyAllocation: number | null = null;

    try {
        const cycle = await prisma.budgetCycle.findFirst({
            where: { userId, status: 'ACTIVE' }
        });
        if (cycle) {
            const today = new Date();
            const daysRemaining = Math.max(differenceInCalendarDays(new Date(cycle.cycleEndDate), today), 1);
            dailyAllocation = cycle.remainingAmount / daysRemaining;
        }
    } catch { /* proceed without budget data */ }

    const slotBudgets: Record<string, number> = dailyAllocation
        ? {
            BREAKFAST: dailyAllocation * 0.25,
            LUNCH: dailyAllocation * 0.40,
            DINNER: dailyAllocation * 0.35,
            SNACKS: dailyAllocation * 0.10,
            BEVERAGES: dailyAllocation * 0.10,
            COMBO: dailyAllocation * 0.40
        }
        : {};

    return canteens.map(canteen => ({
        ...canteen,
        menuItems: canteen.menuItems.map((item: any) => {
            if (!dailyAllocation) return { ...item, budgetBadge: null };

            const budget = slotBudgets[item.category] || dailyAllocation * 0.33;
            let budgetBadge: string;
            if (item.price <= budget * 0.6) budgetBadge = 'BUDGET_PICK';
            else if (item.price <= budget) budgetBadge = 'FITS_BUDGET';
            else if (item.price <= budget * 1.2) budgetBadge = 'SLIGHTLY_OVER';
            else budgetBadge = 'OVER_BUDGET';

            return { ...item, budgetBadge };
        })
    }));
};

// ─── Build slot explanation strings ──────────────────────────────────────────
export const buildSlotExplanation = (
    item: any,
    slot: string,
    dailyBudget: number,
    _userId: string
) => {
    const splits: Record<string, number> = { BREAKFAST: 0.25, LUNCH: 0.40, DINNER: 0.35 };
    const slotBudget = dailyBudget * (splits[slot] || 0.33);
    const saving = slotBudget - item.price;
    const walkingTime = item.canteen.walkingTimeMin;

    // Budget reason
    let budgetReason: string;
    if (Math.abs(item.price - slotBudget) < 1) {
        budgetReason = `Perfectly fits your ₹${slotBudget.toFixed(0)} ${slot.toLowerCase()} budget.`;
    } else if (item.price <= slotBudget * 0.7) {
        budgetReason = `Budget-friendly at ₹${item.price} — saves ₹${saving.toFixed(0)} vs your ${slot.toLowerCase()} limit.`;
    } else {
        budgetReason = `Fits within your ₹${slotBudget.toFixed(0)} ${slot.toLowerCase()} budget at ₹${item.price}.`;
    }

    // Distance reason
    let distanceReason: string;
    if (walkingTime <= 2) distanceReason = `${item.canteen.name} is right next to you — less than 2 min away.`;
    else if (walkingTime <= 5) distanceReason = `${item.canteen.name} is a quick ${walkingTime} min walk.`;
    else if (walkingTime <= 10) distanceReason = `${item.canteen.name} is ${walkingTime} min away — worth the walk.`;
    else distanceReason = `${item.canteen.name} is ${walkingTime} min away. Start a bit early.`;

    // Variety reason
    let varietyReason: string;
    const d = item.daysAgoLastEaten;
    if (d === null) varietyReason = "You've never tried this — a fresh pick for your plan.";
    else if (d >= 7) varietyReason = `It's been over a week since you had this. A welcome return.`;
    else if (d >= 4) varietyReason = `You had this ${d} days ago — enough time for a repeat.`;
    else varietyReason = `This is a change from what you've been eating recently.`;

    return { budgetReason, distanceReason, varietyReason };
};
