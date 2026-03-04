import { create } from 'zustand';
import * as assistantApi from '../api/assistant.api';

interface ChatMessage {
    role: 'user' | 'assistant';
    content: string;
    intent?: string;
    createdAt: string;
}

interface AssistantStore {
    sessionId: string | null;
    messages: ChatMessage[];
    sending: boolean;
    initSession: () => Promise<void>;
    sendMessage: (message: string) => Promise<void>;
    clearSession: () => void;
}

export const useAssistantStore = create<AssistantStore>((set, get) => ({
    sessionId: null,
    messages: [],
    sending: false,

    initSession: async () => {
        const res = await assistantApi.startSession();
        const sessionId = res.data.data.sessionId;
        set({ sessionId });
        // Load history
        const history = await assistantApi.getHistory(sessionId);
        const msgs = history.data.data.map((m: any) => ({
            role: m.role === 'USER' ? 'user' : 'assistant',
            content: m.content,
            intent: m.intent,
            createdAt: m.createdAt,
        }));
        set({ messages: msgs });
    },

    sendMessage: async (message: string) => {
        const { sessionId } = get();
        const userMsg: ChatMessage = { role: 'user', content: message, createdAt: new Date().toISOString() };
        set(state => ({ messages: [...state.messages, userMsg], sending: true }));

        try {
            const res = await assistantApi.sendMessage(message, sessionId || undefined);
            const data = res.data.data;
            if (!get().sessionId) set({ sessionId: data.sessionId });

            const assistantMsg: ChatMessage = {
                role: 'assistant',
                content: data.reply,
                intent: data.intent,
                createdAt: new Date().toISOString(),
            };
            set(state => ({ messages: [...state.messages, assistantMsg] }));
        } catch {
            const errMsg: ChatMessage = {
                role: 'assistant',
                content: '⚠️ Sorry, I ran into an issue. Please try again.',
                createdAt: new Date().toISOString(),
            };
            set(state => ({ messages: [...state.messages, errMsg] }));
        } finally {
            set({ sending: false });
        }
    },

    clearSession: () => set({ sessionId: null, messages: [] }),
}));
