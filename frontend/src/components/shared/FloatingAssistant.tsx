import { useState, useEffect, useRef } from 'react';
import { useAssistantStore } from '../../store/assistantStore';
import ReactMarkdown from 'react-markdown';
import * as assistantApi from '../../api/assistant.api';

const QUICK_SUGGESTIONS = [
    'What should I eat? 🍱',
    'Upcoming events 📅',
    'My budget status 💰',
    'Suggest something fun 🎯',
];

const INTENT_COLORS: Record<string, string> = {
    FOOD_QUERY: '#22c55e',
    BUDGET_QUERY: '#f59e0b',
    EVENT_QUERY: '#6366f1',
    DISCOVERY_QUERY: '#ec4899',
    TIME_QUERY: '#06b6d4',
    GENERAL_QUERY: '#94a3b8',
};

export function FloatingAssistant() {
    const [isOpen, setIsOpen] = useState(false);
    const { messages, sending, initSession, sendMessage } = useAssistantStore();
    const scrollRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const [reindexing, setReindexing] = useState(false);

    useEffect(() => {
        if (isOpen) {
            initSession();
        }
    }, [isOpen]);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages, sending]);

    const handleSend = async () => {
        const text = inputRef.current?.value?.trim();
        if (!text || sending) return;
        if (inputRef.current) inputRef.current.value = '';
        await sendMessage(text);
    };

    const handleSuggestion = async (suggestion: string) => {
        if (sending) return;
        await sendMessage(suggestion);
    };

    const handleReindex = async () => {
        setReindexing(true);
        try {
            await assistantApi.reindexRAG();
            alert('RAG system re-indexed successfully!');
        } catch (err) {
            console.error('Failed to reindex RAG:', err);
            alert('Failed to reindex RAG system.');
        } finally {
            setReindexing(false);
        }
    };

    return (
        <div className="fixed bottom-6 right-6 z-[9999] flex flex-col items-end">
            {/* Chat Window */}
            {isOpen && (
                <div className="mb-4 w-[380px] h-[550px] max-w-[calc(100vw-48px)] max-h-[calc(100vh-120px)] bg-[#0f172a] rounded-3xl border border-white/10 shadow-2xl flex flex-col overflow-hidden animate-slide-up origin-bottom-right">
                    {/* Header */}
                    <div className="p-4 border-b border-white/5 bg-gradient-to-r from-primary-600/20 to-accent-600/20 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-xl shadow-lg">
                                🤖
                            </div>
                            <div>
                                <h3 className="font-bold text-sm text-white/90">CampusAI Assistant</h3>
                                <div className="flex items-center gap-1.5">
                                    <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                                    <span className="text-[10px] text-white/40 font-medium uppercase tracking-wider">Online & Context-aware</span>
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <button 
                                onClick={handleReindex}
                                disabled={reindexing}
                                className="p-2 rounded-xl hover:bg-white/5 transition-colors text-white/40 hover:text-white"
                                title="Reindex RAG System"
                            >
                                {reindexing ? (
                                    <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                                ) : (
                                    '🔄'
                                )}
                            </button>
                            <button 
                                onClick={() => setIsOpen(false)}
                                className="p-2 rounded-xl hover:bg-white/5 transition-colors text-white/40 hover:text-white"
                            >
                                ✕
                            </button>
                        </div>
                    </div>

                    {/* Messages Area */}
                    <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
                        {messages.length === 0 ? (
                            <div className="h-full flex flex-col items-center justify-center text-center p-6 animate-fade-in">
                                <div className="text-4xl mb-4">🤖</div>
                                <h4 className="text-lg font-bold text-white mb-2">How can I help you?</h4>
                                <p className="text-sm text-white/40 mb-6">
                                    I know about campus food, events, and your budget.
                                </p>
                                <div className="grid grid-cols-1 gap-2 w-full">
                                    {QUICK_SUGGESTIONS.map(q => (
                                        <button 
                                            key={q}
                                            onClick={() => handleSuggestion(q)}
                                            className="p-3 text-xs text-left bg-white/5 border border-white/10 rounded-xl text-white/60 hover:bg-white/10 hover:border-white/20 transition-all"
                                        >
                                            {q}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            messages.map((m, i) => (
                                <div 
                                    key={i} 
                                    className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                                >
                                    <div className={`max-w-[85%] rounded-2xl p-3 text-sm leading-relaxed shadow-sm ${
                                        m.role === 'user' 
                                        ? 'bg-gradient-to-br from-primary-600 to-accent-600 text-white rounded-tr-none' 
                                        : 'bg-white/5 border border-white/10 text-white/90 rounded-tl-none'
                                    }`}>
                                        {m.role === 'assistant' && m.intent && m.intent !== 'GENERAL_QUERY' && (
                                            <div 
                                                className="text-[10px] font-bold uppercase tracking-widest mb-1.5 opacity-60"
                                                style={{ color: INTENT_COLORS[m.intent] }}
                                            >
                                                {m.intent.replace('_', ' ')}
                                            </div>
                                        )}
                                        <div className="prose prose-invert prose-sm max-w-none">
                                            {m.role === 'assistant' ? (
                                                <ReactMarkdown>{m.content}</ReactMarkdown>
                                            ) : m.content}
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                        {sending && (
                            <div className="flex justify-start">
                                <div className="bg-white/5 border border-white/10 rounded-2xl rounded-tl-none p-3 shadow-sm">
                                    <div className="flex gap-1.5 items-center px-1">
                                        <span className="w-1.5 h-1.5 rounded-full bg-white/30 animate-bounce" style={{ animationDelay: '0s' }}></span>
                                        <span className="w-1.5 h-1.5 rounded-full bg-white/30 animate-bounce" style={{ animationDelay: '0.2s' }}></span>
                                        <span className="w-1.5 h-1.5 rounded-full bg-white/30 animate-bounce" style={{ animationDelay: '0.4s' }}></span>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Footer / Input */}
                    <div className="p-4 border-t border-white/5 bg-white/[0.02]">
                        <div className="relative flex items-center gap-2">
                            <input
                                ref={inputRef}
                                type="text"
                                placeholder="Type your message..."
                                className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-primary-500/50 transition-colors"
                                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                                disabled={sending}
                            />
                            <button 
                                onClick={handleSend}
                                disabled={sending || !inputRef.current?.value}
                                className={`p-3 rounded-xl transition-all duration-300 ${
                                    sending 
                                    ? 'bg-white/5 text-white/20' 
                                    : 'bg-primary-600 hover:bg-primary-500 text-white shadow-lg shadow-primary-900/20'
                                }`}
                            >
                                {sending ? (
                                    <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                                ) : (
                                    '→'
                                )}
                            </button>
                        </div>
                        <p className="text-[10px] text-center text-white/20 mt-3 font-medium uppercase tracking-[0.15em]">
                            CampusAI · Multi-source Reasoning
                        </p>
                    </div>
                </div>
            )}

            {/* Floating Toggle Button */}
            <button 
                onClick={() => setIsOpen(!isOpen)}
                className={`w-16 h-16 rounded-full flex items-center justify-center text-2xl shadow-2xl transition-all duration-500 transform hover:scale-110 active:scale-95 group relative ${
                    isOpen 
                    ? 'bg-surface-800 text-white rotate-90 border border-white/10' 
                    : 'bg-gradient-to-br from-primary-500 to-accent-600 text-white shadow-primary-500/20'
                }`}
            >
                {/* Glow Effect */}
                <div className={`absolute inset-0 rounded-full blur-xl transition-opacity duration-500 ${
                    isOpen ? 'opacity-0' : 'opacity-40 bg-primary-500 group-hover:opacity-60'
                }`} />
                
                <span className="relative z-10">{isOpen ? '✕' : '🤖'}</span>
                
                {!isOpen && (
                    <div className="absolute -top-1 -right-1 w-4 h-4 bg-accent-500 border-2 border-[#0f172a] rounded-full animate-pulse shadow-lg" />
                )}
            </button>
        </div>
    );
}
