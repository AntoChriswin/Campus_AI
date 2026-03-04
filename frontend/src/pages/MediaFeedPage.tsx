import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMediaStore } from '../store/mediaStore';
import { PostCard } from '../components/media/PostCard';
import { PostComposer } from '../components/media/PostComposer';
import { LoadingSpinner } from '../components/shared/LoadingSpinner';

export default function MediaFeedPage() {
    const { feed, fetchFeed, loading, error } = useMediaStore();
    const navigate = useNavigate();

    useEffect(() => {
        fetchFeed();
    }, []);

    const handleProfileClick = (userId: string) => {
        navigate(`/media/profile/${userId}`);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950 px-4 py-6">
            <div className="max-w-2xl mx-auto space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-4">
                        <button 
                            onClick={() => navigate('/dashboard')}
                            className="p-2 rounded-xl bg-surface-800/30 border border-surface-700/30 text-surface-200/50 hover:text-primary-400 transition-all duration-300 group"
                            title="Back to Dashboard"
                        >
                            <span className="text-lg group-hover:-translate-x-0.5 transition-transform block">←</span>
                        </button>
                        <div>
                            <h1 className="text-2xl font-bold text-white/95">📣 Campus Media</h1>
                            <p className="text-sm text-white/40 mt-1">Connect with students across your club network</p>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <button 
                            onClick={() => fetchFeed()}
                            className="p-2 rounded-xl bg-surface-800/30 border border-surface-700/30 text-surface-200/50 hover:text-primary-400 transition-all duration-300"
                            title="Refresh Feed"
                        >
                            🔄
                        </button>
                    </div>
                </div>

                {/* Create Post */}
                <PostComposer />

                {/* Error State */}
                {error && (
                    <div className="p-4 rounded-2xl bg-danger-500/10 border border-danger-500/20 text-center animate-shake">
                        <p className="text-sm text-danger-500 font-medium">⚠️ {error}</p>
                        <button 
                            onClick={() => fetchFeed()}
                            className="text-xs text-danger-500/60 hover:text-danger-500 mt-2 underline"
                        >
                            Try again
                        </button>
                    </div>
                )}

                {/* Feed List */}
                {loading && feed.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-24 animate-fade-in">
                        <LoadingSpinner size="lg" />
                        <p className="text-sm text-surface-200/30 mt-4 font-medium">Gathering latest campus news...</p>
                    </div>
                ) : feed.length === 0 ? (
                    <div className="text-center py-24 glass-card p-12 border-dashed border-2 border-surface-700/30">
                        <span className="text-4xl mb-4 block">👋</span>
                        <h3 className="text-lg font-bold text-surface-100">Welcome to Campus Media</h3>
                        <p className="text-sm text-surface-200/40 mt-2 max-w-xs mx-auto">
                            It looks quiet here. Start by following some students or create your first post!
                        </p>
                    </div>
                ) : (
                    <div className="space-y-6 pb-24">
                        {feed.map(post => (
                            <PostCard 
                                key={post.id} 
                                post={post} 
                                onProfileClick={handleProfileClick}
                            />
                        ))}
                        
                        <div className="text-center py-8">
                            <p className="text-xs text-surface-200/20 font-medium uppercase tracking-[0.2em]">
                                ✨ You're all caught up ✨
                            </p>
                        </div>
                    </div>
                )}
            </div>

            {/* Bottom Navigation Shortcut (Optional, could be global) */}
            <div className="fixed bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 p-2 rounded-2xl bg-surface-950/80 backdrop-blur-xl border border-white/10 shadow-2xl z-50 animate-slide-up">
                <button 
                    onClick={() => navigate('/dashboard')}
                    className="p-3 rounded-xl hover:bg-white/5 transition-all text-sm group"
                >
                    🏠 <span className="hidden group-hover:inline ml-1 text-[10px] font-bold text-white/50">HOME</span>
                </button>
                <div className="w-px h-6 bg-white/10" />
                <button 
                    onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                    className="p-3 rounded-xl hover:bg-white/5 transition-all text-sm group"
                >
                    🔝 <span className="hidden group-hover:inline ml-1 text-[10px] font-bold text-white/50">TOP</span>
                </button>
            </div>
        </div>
    );
}
