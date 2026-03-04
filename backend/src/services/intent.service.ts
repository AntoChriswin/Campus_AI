// ─── Intent Classification ────────────────────────────────────────────────────

const INTENT_KEYWORDS: Record<string, string[]> = {
    FOOD_QUERY: ['eat', 'food', 'meal', 'hungry', 'breakfast', 'lunch', 'dinner', 'canteen', 'menu', 'coffee', 'snack', 'veg', 'non-veg', 'drink', 'restaurant'],
    BUDGET_QUERY: ['budget', 'money', 'balance', 'spend', 'afford', 'rupee', '₹', 'left', 'remaining', 'cost', 'expensive', 'cheap', 'price'],
    EVENT_QUERY: ['event', 'club', 'fest', 'competition', 'workshop', 'seminar', 'lecture', 'happening', 'today', 'tonight', 'weekend', 'schedule', 'activity'],
    TIME_QUERY: ['free time', 'free from', 'i have time', 'what to do', 'bored', 'nothing to do', 'killing time', 'between classes'],
    DISCOVERY_QUERY: ['suggest', 'recommend', 'discover', 'explore', 'something new', 'try', 'different', 'don\'t know'],
};

export function classifyIntent(message: string): string {
    const lower = message.toLowerCase();
    const scores: Record<string, number> = {};

    for (const [intent, keywords] of Object.entries(INTENT_KEYWORDS)) {
        scores[intent] = keywords.filter(kw => lower.includes(kw)).length;
    }

    const top = Object.entries(scores).sort((a, b) => b[1] - a[1])[0];
    return top && top[1] > 0 ? top[0] : 'GENERAL_QUERY';
}
