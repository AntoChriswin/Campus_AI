import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAssistantStore } from '../store/assistantStore';
import ReactMarkdown from 'react-markdown';

const QUICK_SUGGESTIONS = [
    'What should I eat for lunch? 🍱',
    'Show me upcoming events 📅',
    'How is my budget looking? 💰',
    'Suggest something fun to do 🎯',
];

const INTENT_COLORS: Record<string, string> = {
    FOOD_QUERY: '#22c55e',
    BUDGET_QUERY: '#f59e0b',
    EVENT_QUERY: '#6366f1',
    DISCOVERY_QUERY: '#ec4899',
    TIME_QUERY: '#06b6d4',
    GENERAL_QUERY: '#94a3b8',
};

export default function AssistantPage() {
    const { messages, sending, sessionId, initSession, sendMessage } = useAssistantStore();
    const scrollRef = useRef<HTMLDivElement>(null);
    const [input, setInput] = [useRef(''), (v: string) => { input.current = v; }];

    useEffect(() => { initSession(); }, []);
    useEffect(() => {
        scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
    }, [messages]);

    const send = async (msg?: string) => {
        const text = msg || (document.getElementById('assistant-input') as HTMLInputElement)?.value?.trim();
        if (!text) return;
        (document.getElementById('assistant-input') as HTMLInputElement).value = '';
        await sendMessage(text);
    };

    const s = {
        page: { minHeight: '100vh', background: '#0f172a', color: '#e2e8f0', display: 'flex', flexDirection: 'column' as const },
        header: { padding: '20px 24px 16px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', gap: 12 } as const,
        avatar: { width: 42, height: 42, borderRadius: '50%', background: 'linear-gradient(135deg, #7c3aed, #6366f1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 } as const,
        messages: { flex: 1, overflow: 'auto', padding: '20px 24px', display: 'flex', flexDirection: 'column' as const, gap: 16, maxWidth: 800, margin: '0 auto', width: '100%' },
        userBubble: { alignSelf: 'flex-end' as const, maxWidth: '75%', background: 'linear-gradient(135deg, #7c3aed, #6366f1)', borderRadius: '18px 18px 4px 18px', padding: '12px 16px', fontSize: 14, lineHeight: 1.6 } as const,
        assistantBubble: { alignSelf: 'flex-start' as const, maxWidth: '80%', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '18px 18px 18px 4px', padding: '14px 18px', fontSize: 14, lineHeight: 1.7 } as const,
        input: { flex: 1, padding: '12px 16px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 14, color: '#e2e8f0', fontSize: 14, outline: 'none' } as const,
        sendBtn: { padding: '12px 20px', background: 'linear-gradient(135deg, #7c3aed, #6366f1)', color: 'white', border: 'none', borderRadius: 14, fontSize: 14, fontWeight: 600, cursor: 'pointer' } as const,
    };

    return (
        <div style={s.page}>
            {/* Header */}
            <div style={s.header}>
                <Link to="/dashboard" style={{ color: '#94a3b8', textDecoration: 'none', fontSize: 13 }}>←</Link>
                <div style={s.avatar}></div>
                <div>
                    <div style={{ fontWeight: 700, fontSize: 16 }}>CampusAI Assistant</div>
                    <div style={{ fontSize: 11, color: '#4ade80' }}>● Powered by OpenAI · Context-aware</div>
                </div>
            </div>

            {/* Messages */}
            <div ref={scrollRef} style={s.messages}>
                {messages.length === 0 && (
                    <div style={{ alignSelf: 'center' as const, textAlign: 'center' as const, padding: '40px 0' }}>
                        <div style={{ fontSize: 48, marginBottom: 16 }}></div>
                        <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>Hi! I'm CampusAI</div>
                        <p style={{ color: '#94a3b8', fontSize: 14, maxWidth: 360 }}>
                            Your campus-aware AI assistant. Ask me about food, events, budgets, or just say hi!
                        </p>
                        <div style={{ display: 'flex', flexWrap: 'wrap' as const, gap: 8, justifyContent: 'center', marginTop: 24 }}>
                            {QUICK_SUGGESTIONS.map(q => (
                                <button key={q} style={{ padding: '8px 14px', background: 'rgba(168,85,247,0.1)', border: '1px solid rgba(168,85,247,0.2)', borderRadius: 20, color: '#d8b4fe', cursor: 'pointer', fontSize: 13 }}
                                    onClick={() => sendMessage(q)}
                                >{q}</button>
                            ))}
                        </div>
                    </div>
                )}

                {messages.map((m, i) => (
                    <div key={i} style={m.role === 'user' ? s.userBubble : s.assistantBubble}>
                        {m.role === 'assistant' && m.intent && m.intent !== 'GENERAL_QUERY' && (
                            <div style={{ fontSize: 10, color: INTENT_COLORS[m.intent] || '#94a3b8', fontWeight: 600, marginBottom: 6, textTransform: 'uppercase' }}>
                                {m.intent.replace('_', ' ')}
                            </div>
                        )}
                        <div style={{ color: m.role === 'user' ? 'white' : '#e2e8f0' }}>
                            {m.role === 'assistant' ? (
                                <ReactMarkdown>{m.content}</ReactMarkdown>
                            ) : m.content}
                        </div>
                    </div>
                ))}

                {sending && (
                    <div style={s.assistantBubble}>
                        <div style={{ display: 'flex', gap: 4, alignItems: 'center', color: '#94a3b8' }}>
                            <span className="animate-pulse">●</span>
                            <span className="animate-pulse" style={{ animationDelay: '0.2s' }}>●</span>
                            <span className="animate-pulse" style={{ animationDelay: '0.4s' }}>●</span>
                        </div>
                    </div>
                )}
            </div>

            {/* Quick Suggestions when chatting */}
            {messages.length > 0 && !sending && (
                <div style={{ display: 'flex', gap: 8, padding: '0 24px 10px', flexWrap: 'wrap' as const, maxWidth: 800, margin: '0 auto', width: '100%', boxSizing: 'border-box' as const }}>
                    {QUICK_SUGGESTIONS.slice(0, 3).map(q => (
                        <button key={q} style={{ padding: '6px 12px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 16, color: '#94a3b8', cursor: 'pointer', fontSize: 12 }}
                            onClick={() => sendMessage(q)}>{q}</button>
                    ))}
                </div>
            )}

            {/* Input */}
            <div style={{ padding: '12px 24px 20px', borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', gap: 10, maxWidth: 800, margin: '0 auto', width: '100%', boxSizing: 'border-box' as const }}>
                <input
                    id="assistant-input"
                    style={s.input}
                    placeholder="Ask anything about campus..."
                    disabled={sending}
                    onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()}
                />
                <button style={s.sendBtn} onClick={() => send()} disabled={sending}>
                    {sending ? '...' : '→'}
                </button>
            </div>
        </div>
    );
}
