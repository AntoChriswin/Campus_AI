import { Request, Response } from 'express';
import { sendSuccess, sendError } from '../utils/response.utils';
import { chat, getOrCreateSession, getSessionHistory, triggerRAGReindex } from '../services/assistant.service';

// ─── Chat ──────────────────────────────────────────────────────────────
export const sendMessage = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).userId;
        const { message, sessionId } = req.body;

        if (!message?.trim()) return sendError(res, 400, 'INVALID_INPUT', 'Message is required.');

        const resolvedSessionId = sessionId || await getOrCreateSession(userId);
        const result = await chat(userId, resolvedSessionId, message.trim());

        return sendSuccess(res, 200, 'Message processed.', result);
    } catch (err) {
        console.error('[sendMessage] Error:', err);
        return sendError(res, 500, 'ASSISTANT_ERROR', 'The assistant is currently unavailable.');
    }
};

// ─── Start/Get Session ─────────────────────────────────────────────────
export const startSession = async (req: Request, res: Response) => {
    const userId = (req as any).userId;
    const sessionId = await getOrCreateSession(userId);
    return sendSuccess(res, 200, 'Session ready.', { sessionId });
};

// ─── Get History ────────────────────────────────────────────────────────
export const getHistory = async (req: Request, res: Response) => {
    const sessionId = req.params.sessionId as string;
    const messages = await getSessionHistory(sessionId);
    return sendSuccess(res, 200, 'History fetched.', messages);
};

// ─── Reindex RAG ───────────────────────────────────────────────────────
export const reindexRAG = async (req: Request, res: Response) => {
    try {
        await triggerRAGReindex();
        return sendSuccess(res, 200, 'RAG re-indexing triggered.', null);
    } catch (err) {
        console.error('[reindexRAG]', err);
        return sendError(res, 500, 'SERVER_ERROR', 'Failed to trigger RAG re-indexing.');
    }
};
