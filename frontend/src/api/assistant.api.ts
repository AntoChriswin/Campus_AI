import api from './auth.api';

export const startSession = () => api.post('/assistant/session');

export const sendMessage = (message: string, sessionId?: string) =>
    api.post('/assistant/chat', { message, sessionId });

export const getHistory = (sessionId: string) =>
    api.get(`/assistant/history/${sessionId}`);

export const reindexRAG = () => api.post('/assistant/reindex-rag');
