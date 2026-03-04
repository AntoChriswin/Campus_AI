import { useState } from 'react';
import { useMediaStore } from '../../store/mediaStore';

export function PostComposer() {
    const { createPost, error } = useMediaStore();
    const [submitting, setSubmitting] = useState(false);
    const [expanded, setExpanded] = useState(false);
    const [formData, setFormData] = useState({
        type: 'INTEREST' as const,
        title: '',
        content: '',
        imageUrl: '',
        tags: [] as string[]
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.content.trim()) return;
        setSubmitting(true);
        try {
            await createPost(formData);
            setFormData({ type: 'INTEREST', title: '', content: '', imageUrl: '', tags: [] });
            setExpanded(false);
        } catch {
            // Error handled in store
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="glass-card p-5 space-y-4 mb-6 relative overflow-hidden transition-all duration-300">
            {/* Background Accent */}
            <div className="absolute -top-12 -right-12 w-24 h-24 bg-primary-500/10 blur-3xl rounded-full" />
            <div className="absolute -bottom-12 -left-12 w-24 h-24 bg-accent-500/10 blur-3xl rounded-full" />

            <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500/20 to-accent-500/20 border border-surface-700/50 flex items-center justify-center text-primary-300 font-bold">
                    📝
                </div>
                <div className="flex-1">
                    <h3 className="text-sm font-bold text-surface-50">Create a Campus Post</h3>
                    <p className="text-[10px] text-surface-200/40 uppercase tracking-widest">Connect with other students in your club domain</p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 relative">
                {expanded && (
                    <div className="grid grid-cols-2 gap-3 animate-slide-up">
                        <select 
                            value={formData.type}
                            onChange={e => setFormData(p => ({ ...p, type: e.target.value as any }))}
                            className="glass-input px-3 py-2 text-xs appearance-none"
                        >
                            <option value="INTEREST">💡 Interest</option>
                            <option value="EDUCATION">📚 Education</option>
                            <option value="EVENT">📅 Event</option>
                            <option value="POSTER">🎨 Poster</option>
                        </select>
                        <input 
                            type="text"
                            value={formData.title}
                            onChange={e => setFormData(p => ({ ...p, title: e.target.value }))}
                            placeholder="Optional Title"
                            className="glass-input px-3 py-2 text-xs"
                        />
                    </div>
                )}

                <textarea 
                    value={formData.content}
                    onChange={e => {
                        setFormData(p => ({ ...p, content: e.target.value }));
                        if (!expanded && e.target.value.length > 0) setExpanded(true);
                    }}
                    onFocus={() => setExpanded(true)}
                    placeholder="What's happening in your college today?"
                    rows={expanded ? 4 : 2}
                    className="glass-input w-full px-4 py-3 text-sm resize-none transition-all duration-300"
                />

                {expanded && (
                    <div className="space-y-4 animate-slide-up">
                        <input 
                            type="text"
                            value={formData.imageUrl}
                            onChange={e => setFormData(p => ({ ...p, imageUrl: e.target.value }))}
                            placeholder="Image URL (optional)"
                            className="glass-input w-full px-4 py-2 text-xs"
                        />
                        
                        {error && (
                            <p className="text-[10px] text-danger-500 bg-danger-500/10 p-2 rounded-lg border border-danger-500/20">
                                {error}
                            </p>
                        )}

                        <div className="flex items-center justify-between">
                            <button 
                                type="button" 
                                onClick={() => setExpanded(false)}
                                className="text-xs text-surface-200/50 hover:text-surface-50 transition-colors"
                            >
                                Cancel
                            </button>
                            <button 
                                type="submit"
                                disabled={submitting || !formData.content.trim()}
                                className="btn-primary px-8 py-2.5 text-xs disabled:opacity-50"
                            >
                                {submitting ? (
                                    <span className="flex items-center gap-2">
                                        <span className="w-3 h-3 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                                        Posting...
                                    </span>
                                ) : 'Share with Campus ✨'}
                            </button>
                        </div>
                    </div>
                )}
            </form>
        </div>
    );
}
