import { callLLM } from '../lib/llm';
import { assembleContext } from './memory.service';
import { classifyIntent } from './intent.service';
import { ragService } from './rag.service';
import prisma from '../utils/prisma';

export interface AssistantResponse {
    reply: string;
    intent: string;
    confidenceScore: number;
    sessionId: string;
}

export async function chat(
    userId: string,
    sessionId: string,
    message: string
): Promise<AssistantResponse> {
    // 1. Fetch regular context (profile, budget)
    const context = await assembleContext(userId, sessionId);
    const intent = classifyIntent(message);

    // 2. Fetch RAG context (ChromaDB retrieval)
    const ragContext = await ragService.query(message);

    const budgetSection = context.budget
        ? `- Remaining budget: ₹${context.budget.remainingAmount.toFixed(0)} | Daily: ₹${context.budget.dailyAllocation.toFixed(0)} | Alert: ${context.budget.alertLevel}`
        : '- No active budget set';

    const systemPrompt = `You are CampusAI — a kind and helpful smart campus assistant for ${context.user.name}. Your goal is to help students with canteen food recommendations and campus media details based on their budget and needs.

STUDENT PROFILE:
- Name: ${context.user.name} | Year: ${context.user.year} | Dept: ${context.user.department}
- Interests: ${context.user.interests.join(', ') || 'Not specified'}
- Diet: ${context.user.dietaryPreference} | Preferred block: ${context.user.preferredBlock || 'None'}

CURRENT BUDGET:
${budgetSection}

RETRIEVED CAMPUS CONTEXT (Canteens & Media):
${ragContext}

STRICT RESPONSE RULES:
1. Answer ONLY using the provided context (Budget and Retrieved Campus Context).
2. If the answer is not in the context, kindly say you don't have that information.
3. ABSOLUTELY NO HALLUCINATIONS. Do not make up prices, food items, or campus events.
4. Be friendly, kind, and conversational (keep it under 150 words).
5. Format recommendations clearly using bullet points.
6. If suggesting food, ensure it fits within the student's daily budget.
7. If asked about campus media, refer to specific posts in the retrieved context.`;

    const historyText = context.conversationHistory
        .slice(-6)
        .map(m => `${m.role === 'user' ? 'Student' : 'Assistant'}: ${m.content}`)
        .join('\n\n');

    const prompt = historyText
        ? `${historyText}\n\nStudent: ${message}`
        : `Student: ${message}`;

    const reply = await callLLM(prompt, systemPrompt) || "I'm sorry, I couldn't find relevant information in my campus database to answer that. How else can I help you today?";

    try {
        // Persist both user message and assistant reply
        await prisma.$transaction([
            prisma.conversationMessage.create({
                data: { sessionId, role: 'USER', content: message }
            }),
            prisma.conversationMessage.create({
                data: {
                    sessionId, role: 'ASSISTANT', content: reply,
                    intent: intent as any,
                    confidenceScore: 0.95,
                }
            })
        ]);
    } catch (prismaErr) {
        console.error('[Assistant] Failed to persist conversation:', prismaErr);
        // We still return the reply even if persistence fails, so the user gets an answer
    }

    return { reply, intent, confidenceScore: 0.95, sessionId };
}

export async function getOrCreateSession(userId: string): Promise<string> {
    // Find active session from last 2 hours
    const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
    const existing = await prisma.conversationSession.findFirst({
        where: { userId, isActive: true, lastActiveAt: { gte: twoHoursAgo } },
        orderBy: { lastActiveAt: 'desc' }
    });
    if (existing) return existing.id;

    const session = await prisma.conversationSession.create({ data: { userId, isActive: true } });
    return session.id;
}

export async function getSessionHistory(sessionId: string) {
    return prisma.conversationMessage.findMany({
        where: { sessionId },
        orderBy: { createdAt: 'asc' }
    });
}

export async function triggerRAGReindex() {
    await ragService.reindexAll();
}
