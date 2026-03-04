import prisma from '../utils/prisma';

interface AssistantContext {
    user: {
        name: string;
        year: string;
        department: string;
        interests: string[];
        dietaryPreference: string;
        preferredBlock: string | null;
        clubName: string | null;
        clubDomain: string | null;
    };
    budget: {
        remainingAmount: number;
        dailyAllocation: number;
        alertLevel: string;
    } | null;
    recentEvents: Array<{ title: string; summary: string; eventDate: string; relevanceTags: string[] }>;
    recentPosts: Array<{ title: string; summary: string; relevanceTags: string[] }>;
    currentTime: string;
    currentDate: string;
    timeOfDay: 'MORNING' | 'AFTERNOON' | 'EVENING' | 'NIGHT';
    conversationHistory: Array<{ role: 'user' | 'assistant'; content: string }>;
}

function getTimeOfDay(hour: number): 'MORNING' | 'AFTERNOON' | 'EVENING' | 'NIGHT' {
    if (hour >= 5 && hour < 12) return 'MORNING';
    if (hour >= 12 && hour < 17) return 'AFTERNOON';
    if (hour >= 17 && hour < 21) return 'EVENING';
    return 'NIGHT';
}

export async function assembleContext(userId: string, sessionId: string): Promise<AssistantContext> {
    const now = new Date();

    const [user, activeBudget, recentContextItems, sessionMessages] = await Promise.all([
        prisma.user.findUnique({
            where: { id: userId },
            include: { profile: true }
        }),
        prisma.budgetCycle.findFirst({
            where: { userId, status: 'ACTIVE' },
            orderBy: { createdAt: 'desc' }
        }),
        prisma.shortTermContextItem.findMany({
            where: { isActive: true, expiresAt: { gte: now } },
            orderBy: { createdAt: 'desc' },
            take: 20
        }),
        prisma.conversationMessage.findMany({
            where: { sessionId },
            orderBy: { createdAt: 'asc' },
            take: 10
        })
    ]);

    return {
        user: {
            name: user?.name || 'Student',
            year: user?.year || '',
            department: user?.department || '',
            interests: user?.profile?.interests || [],
            dietaryPreference: user?.profile?.dietaryPreference || 'NO_PREFERENCE',
            preferredBlock: user?.profile?.preferredBlock || null,
            clubName: user?.profile?.clubName || null,
            clubDomain: user?.profile?.clubDomain || null,
        },
        budget: activeBudget ? (() => {
            const cycleDays = Math.max(1, Math.ceil((activeBudget.cycleEndDate.getTime() - activeBudget.cycleStartDate.getTime()) / 86400000));
            const dailyAllocation = activeBudget.totalAmount / cycleDays;
            const pct = activeBudget.remainingAmount / activeBudget.totalAmount;
            return {
                remainingAmount: activeBudget.remainingAmount,
                dailyAllocation,
                alertLevel: pct < 0.1 ? 'CRITICAL' : pct < 0.2 ? 'WARNING' : 'NORMAL',
            };
        })() : null,

        recentEvents: recentContextItems
            .filter((i: any) => i.type === 'EVENT_POST')
            .map((i: any) => ({ title: i.title, summary: i.summary, eventDate: i.eventDate?.toISOString() || '', relevanceTags: i.relevanceTags })),
        recentPosts: recentContextItems
            .filter((i: any) => i.type === 'MEDIA_POST')
            .map((i: any) => ({ title: i.title, summary: i.summary, relevanceTags: i.relevanceTags })),
        currentTime: `${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}`,
        currentDate: now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' }),
        timeOfDay: getTimeOfDay(now.getHours()),
        conversationHistory: sessionMessages.map((m: any) => ({ role: m.role === 'USER' ? 'user' : 'assistant', content: m.content })),
    };
}
