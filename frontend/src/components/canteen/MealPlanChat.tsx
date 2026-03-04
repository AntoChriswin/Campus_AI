import { useState, useRef, useEffect } from 'react';
import api from '../../api/auth.api';
import { useMealPlanStore } from '../../store/mealPlanStore';

interface ChatMsg {
    role: 'user' | 'assistant';
    content: string;
    generatingPlan?: boolean;
}

export function MealPlanChat() {
    const [messages, setMessages] = useState<ChatMsg[]>([
        { role: 'assistant', content: "Hi! I'm your AI meal planning assistant 🍽️\n\nI can help you:\n• Suggest meals based on your preferences\n• Create custom plans (\"plan me a high-protein week\")\n• Answer nutrition questions about campus food\n\nWhat would you like?" }
    ]);
    const [input, setInput] = useState('');
    const [sending, setSending] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);
    const { generate, fetchAll } = useMealPlanStore();

    useEffect(() => {
        scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
    }, [messages]);

    const sendMessage = async () => {
        if (!input.trim() || sending) return;
        const userMsg = input.trim();
        setInput('');
        setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
        setSending(true);

        try {
            const history = messages.map(m => ({ role: m.role, content: m.content }));
            const res = await api.post('/meal-plans/chat', { message: userMsg, history });
            const data = res.data?.data;

            setMessages(prev => [...prev, {
                role: 'assistant',
                content: data.reply,
                generatingPlan: data.shouldGeneratePlan
            }]);

            // If AI wants to generate a plan, trigger it
            if (data.shouldGeneratePlan && data.planParams) {
                setMessages(prev => [...prev, {
                    role: 'assistant',
                    content: '⏳ Generating your custom plan...'
                }]);

                try {
                    await generate(data.planParams.duration, data.planParams.totalBudget);
                    await fetchAll();
                    setMessages(prev => {
                        const updated = [...prev];
                        updated[updated.length - 1] = {
                            role: 'assistant',
                            content: '✅ Your plan has been generated! Check the plan cards above to view it.'
                        };
                        return updated;
                    });
                } catch {
                    setMessages(prev => {
                        const updated = [...prev];
                        updated[updated.length - 1] = {
                            role: 'assistant',
                            content: '⚠️ Plan generation failed. You can try generating manually using the form.'
                        };
                        return updated;
                    });
                }
            }
        } catch {
            setMessages(prev => [...prev, { role: 'assistant', content: '⚠️ Something went wrong. Please try again.' }]);
        } finally {
            setSending(false);
        }
    };

    return (
        <div style={{
            background: 'rgba(30,30,50,0.5)',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: 20,
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            height: 480,
        }}>
            {/* Header */}
            <div style={{
                padding: '14px 18px',
                background: 'linear-gradient(135deg, rgba(168,85,247,0.1), rgba(59,130,246,0.1))',
                borderBottom: '1px solid rgba(255,255,255,0.06)',
                display: 'flex', alignItems: 'center', gap: 8,
            }}>
                <span style={{ fontSize: 18 }}>🤖</span>
                <div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: '#e2e8f0' }}>AI Meal Assistant</div>
                    <div style={{ fontSize: 10, color: '#94a3b8' }}>Powered by Gemini AI</div>
                </div>
            </div>

            {/* Messages */}
            <div ref={scrollRef} style={{
                flex: 1, overflow: 'auto', padding: '14px 16px',
                display: 'flex', flexDirection: 'column', gap: 10,
            }}>
                {messages.map((m, i) => (
                    <div key={i} style={{
                        alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                        maxWidth: '80%',
                    }}>
                        <div style={{
                            padding: '10px 14px',
                            borderRadius: m.role === 'user' ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                            background: m.role === 'user'
                                ? 'linear-gradient(135deg, #7c3aed, #6366f1)'
                                : 'rgba(255,255,255,0.06)',
                            color: '#e2e8f0',
                            fontSize: 13,
                            lineHeight: 1.6,
                            whiteSpace: 'pre-wrap',
                        }}>
                            {m.content}
                        </div>
                    </div>
                ))}
                {sending && (
                    <div style={{ alignSelf: 'flex-start', maxWidth: '80%' }}>
                        <div style={{
                            padding: '10px 14px',
                            borderRadius: '16px 16px 16px 4px',
                            background: 'rgba(255,255,255,0.06)',
                            color: '#94a3b8',
                            fontSize: 13,
                            display: 'flex', alignItems: 'center', gap: 6,
                        }}>
                            <span className="animate-pulse">●</span>
                            <span className="animate-pulse" style={{ animationDelay: '0.2s' }}>●</span>
                            <span className="animate-pulse" style={{ animationDelay: '0.4s' }}>●</span>
                        </div>
                    </div>
                )}
            </div>

            {/* Input */}
            <div style={{
                padding: '12px 14px',
                borderTop: '1px solid rgba(255,255,255,0.06)',
                display: 'flex', gap: 8,
            }}>
                <input
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
                    placeholder="Ask about meals, nutrition, or create a plan..."
                    disabled={sending}
                    style={{
                        flex: 1, padding: '10px 14px',
                        background: 'rgba(255,255,255,0.05)',
                        border: '1px solid rgba(255,255,255,0.1)',
                        borderRadius: 12,
                        color: '#e2e8f0', fontSize: 13,
                        outline: 'none',
                    }}
                />
                <button
                    onClick={sendMessage}
                    disabled={sending || !input.trim()}
                    style={{
                        padding: '10px 16px',
                        background: sending ? 'rgba(168,85,247,0.2)' : 'linear-gradient(135deg, #7c3aed, #6366f1)',
                        color: 'white',
                        border: 'none',
                        borderRadius: 12,
                        fontSize: 13, fontWeight: 600,
                        cursor: sending ? 'wait' : 'pointer',
                        opacity: !input.trim() ? 0.5 : 1,
                    }}
                >
                    Send
                </button>
            </div>
        </div>
    );
}
