import { callLLM, callLLMForJSON, isLLMEnabled } from '../lib/llm';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface AIMealSuggestion {
    menuItemId: string;
    aiReason: string;
    aiScore: number;
}

export interface AIExplanation {
    budgetReason: string;
    distanceReason: string;
    varietyReason: string;
    aiInsight: string;
}

export interface MealChatMessage {
    role: 'user' | 'assistant';
    content: string;
}

export interface MealChatContext {
    userName: string;
    dietaryPreference: string;
    interests: string[];
    preferredBlock: string | null;
    remainingBudget: number | null;
    menuItems: Array<{
        id: string; name: string; price: number;
        category: string; dietTag: string; tags: string[];
        canteenName: string; walkingTimeMin: number;
    }>;
}

// ─── Meal Recommendation ──────────────────────────────────────────────────────

export async function getAIMealRecommendation(
    userProfile: {
        name: string;
        dietaryPreference: string;
        preferredBlock: string | null;
        interests: string[];
    },
    slot: string,
    slotBudget: number,
    candidates: Array<{
        id: string; name: string; price: number;
        category: string; dietTag: string; tags: string[];
        canteenName: string; walkingTimeMin: number; score: number;
    }>,
    recentMeals: string[],
    dayContext: { dayNumber: number; totalDays: number; remainingBudget: number }
): Promise<{ rankings: AIMealSuggestion[]; insight: string } | null> {
    if (!isLLMEnabled() || candidates.length === 0) return null;

    const prompt = `You are CampusAI's food recommendation engine. A college student needs a ${slot.toLowerCase()} recommendation.

STUDENT PROFILE:
- Name: ${userProfile.name}
- Diet: ${userProfile.dietaryPreference}
- Preferred campus block: ${userProfile.preferredBlock || 'No preference'}
- Interests: ${userProfile.interests.join(', ') || 'General'}

CONTEXT:
- Meal slot: ${slot}
- Budget for this meal: ₹${slotBudget.toFixed(0)}
- Day ${dayContext.dayNumber} of ${dayContext.totalDays} day plan
- Remaining total budget: ₹${dayContext.remainingBudget.toFixed(0)}
- Recent meals (avoid repetition): ${recentMeals.slice(0, 10).join(', ') || 'None yet'}

AVAILABLE OPTIONS:
${candidates.slice(0, 8).map((c, i) => `${i + 1}. "${c.name}" - ₹${c.price} at ${c.canteenName} (${c.walkingTimeMin}min walk) [${c.dietTag}] tags: ${c.tags.join(', ')}`).join('\n')}

TASK: Rank the top 3 options by ID and give a short, friendly, personalized reason for your top pick.

Respond ONLY in this exact JSON format, nothing else:
{"rankings":[{"id":"<menuItemId>","reason":"<1 sentence>","boost":0.1}],"insight":"<1 friendly tip for the student about this meal choice>"}

Keep reasons under 15 words. Keep insight under 25 words. The "boost" should be between 0.0 and 0.15.`;

    const parsed = await callLLMForJSON<{
        rankings: Array<{ id: string; reason: string; boost: number }>;
        insight: string;
    }>(prompt);

    if (!parsed) return null;

    const rankings: AIMealSuggestion[] = (parsed.rankings || []).map((r) => ({
        menuItemId: r.id,
        aiReason: r.reason || '',
        aiScore: Math.min(Math.max(parseFloat(String(r.boost)) || 0, 0), 0.15)
    }));

    return { rankings, insight: parsed.insight || '' };
}

// ─── AI Explanation ───────────────────────────────────────────────────────────

export async function getAIExplanation(
    itemName: string,
    canteenName: string,
    price: number,
    slot: string,
    slotBudget: number,
    walkingTime: number,
    daysAgoLastEaten: number | null,
    userDiet: string
): Promise<AIExplanation | null> {
    if (!isLLMEnabled()) return null;

    const prompt = `You are CampusAI. Write 3 ultra-short personalized reasons why "${itemName}" from ${canteenName} is recommended for ${slot.toLowerCase()}.

Facts:
- Price: ₹${price}, Budget: ₹${slotBudget.toFixed(0)}
- Walking: ${walkingTime} min
- Last eaten: ${daysAgoLastEaten === null ? 'Never tried' : `${daysAgoLastEaten} days ago`}
- Student diet: ${userDiet}

Respond ONLY in this JSON format:
{"budget":"<max 12 words>","distance":"<max 12 words>","variety":"<max 12 words>","insight":"<max 15 words, a friendly food tip>"}`;

    const parsed = await callLLMForJSON<{
        budget: string; distance: string; variety: string; insight: string;
    }>(prompt);

    if (!parsed) return null;
    return {
        budgetReason: parsed.budget || `Fits within your ₹${slotBudget.toFixed(0)} ${slot.toLowerCase()} budget at ₹${price}.`,
        distanceReason: parsed.distance || `${canteenName} is ${walkingTime} min away.`,
        varietyReason: parsed.variety || 'A fresh pick for your plan.',
        aiInsight: parsed.insight || ''
    };
}

// ─── Meal Plan Chat ───────────────────────────────────────────────────────────

export async function chatWithMealPlanner(
    message: string,
    history: MealChatMessage[],
    context: MealChatContext
): Promise<{ reply: string; shouldGeneratePlan?: boolean; planParams?: { duration: string; totalBudget: number; constraints: string } }> {
    if (!isLLMEnabled()) {
        return { reply: 'AI is not available right now. Please set OPENAI_API_KEY.' };
    }

    const menuSummary = context.menuItems.slice(0, 30).map(m =>
        `• ${m.name} — ₹${m.price} at ${m.canteenName} [${m.dietTag}] (${m.walkingTimeMin}min walk)`
    ).join('\n');

    const systemPrompt = `You are CampusAI's meal planning assistant — friendly and campus-aware.

STUDENT: ${context.userName} | Diet: ${context.dietaryPreference} | Budget: ${context.remainingBudget ? `₹${context.remainingBudget}` : 'Not set'}
Preferred block: ${context.preferredBlock || 'None'} | Interests: ${context.interests.join(', ') || 'General'}

AVAILABLE CAMPUS MENU:
${menuSummary || 'No menu items available'}

RULES:
1. Be friendly, concise (under 150 words), suggest only items from the menu above.
2. If the student asks to CREATE/GENERATE a meal plan, end your reply with:
   [GENERATE_PLAN:{"duration":"DAY|WEEK|MONTH","budget":NUMBER,"constraints":"their requirements"}]
3. Otherwise respond normally without the JSON tag.`;

    const historyText = history
        .filter(m => m.content?.trim())
        .map(m => `${m.role === 'user' ? 'Student' : 'Assistant'}: ${m.content}`)
        .join('\n\n');

    const finalPrompt = historyText
        ? `Conversation so far:\n${historyText}\n\nStudent: ${message}`
        : `Student: ${message}`;

    const text = await callLLM(finalPrompt, systemPrompt);
    if (!text) return { reply: "Sorry, I couldn't process that. Please try again!" };

    const planMatch = text.match(/\[GENERATE_PLAN:\s*(\{[^}]+\})\s*\]/);
    const reply = text.replace(/\[GENERATE_PLAN:\s*\{[^}]+\}\s*\]/, '').trim();

    if (planMatch) {
        try {
            const params = JSON.parse(planMatch[1]);
            return {
                reply,
                shouldGeneratePlan: true,
                planParams: {
                    duration: params.duration || 'DAY',
                    totalBudget: params.budget || context.remainingBudget || 500,
                    constraints: params.constraints || ''
                }
            };
        } catch { /* fall through to plain reply */ }
    }

    return { reply };
}

// ─── AI Availability ──────────────────────────────────────────────────────────
export { isLLMEnabled as isAIEnabled };
