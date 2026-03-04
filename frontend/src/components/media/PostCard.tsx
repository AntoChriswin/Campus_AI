import { useState } from 'react';
import { useMediaStore } from '../../store/mediaStore';

interface Props {
    post: any;
    onProfileClick: (userId: string) => void;
}

const TYPE_LABELS: Record<string, string> = {
    INTEREST: 'Interest',
    EDUCATION: 'Education',
    EVENT: 'Event',
    POSTER: 'Poster'
};

export function PostCard({ post, onProfileClick }: Props) {
    const { react, comment } = useMediaStore();
    const [showComments, setShowComments] = useState(false);
    const [commentText, setCommentText] = useState('');
    const [commenting, setCommenting] = useState(false);

    const isLiked = post.reactions.length > 0;

    const handleComment = async () => {
        if (!commentText.trim()) return;
        setCommenting(true);
        try {
            await comment(post.id, commentText);
            setCommentText('');
        } finally {
            setCommenting(false);
        }
    };

    return (
        <div className="glass-card p-4 space-y-4 animate-slide-up">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div 
                    className="flex items-center gap-3 cursor-pointer"
                    onClick={() => onProfileClick(post.author.id)}
                >
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500/20 to-accent-500/20 border border-surface-700/50 flex items-center justify-center text-primary-300 font-bold">
                        {post.author.name[0].toUpperCase()}
                    </div>
                    <div>
                        <h4 className="text-sm font-semibold text-surface-50">{post.author.name}</h4>
                        <p className="text-[10px] text-surface-200/40 uppercase tracking-widest">
                            {post.author.profile?.clubName} · {post.author.profile?.clubDomain}
                        </p>
                    </div>
                </div>
                <span className="px-2 py-0.5 rounded-lg bg-surface-800/50 border border-surface-700/50 text-[10px] font-bold text-surface-200/60 uppercase tracking-wider">
                    {TYPE_LABELS[post.type] || post.type}
                </span>
            </div>

            {/* Content */}
            <div className="space-y-3">
                {post.title && <h3 className="text-base font-bold text-white/90">{post.title}</h3>}
                <p className="text-sm text-surface-100/80 leading-relaxed whitespace-pre-wrap">{post.content}</p>
                {post.imageUrl && (
                    <img 
                        src={post.imageUrl} 
                        alt="Post visual" 
                        className="w-full rounded-2xl border border-surface-700/30 object-cover max-h-[400px]"
                    />
                )}
                {post.tags?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                        {post.tags.map((t: string) => (
                            <span key={t} className="text-[10px] font-medium text-primary-400 bg-primary-500/10 px-2 py-0.5 rounded-full">
                                #{t}
                            </span>
                        ))}
                    </div>
                )}
            </div>

            {/* Engagement Bar */}
            <div className="flex items-center gap-6 pt-2 border-t border-surface-700/20">
                <button 
                    onClick={() => react(post.id)}
                    className={`flex items-center gap-2 text-xs font-medium transition-colors ${isLiked ? 'text-accent-400' : 'text-surface-200/50 hover:text-surface-50'}`}
                >
                    <span className="text-lg">{isLiked ? '❤️' : '🤍'}</span>
                    {post.reactionCount || 0}
                </button>
                <button 
                    onClick={() => setShowComments(!showComments)}
                    className="flex items-center gap-2 text-xs font-medium text-surface-200/50 hover:text-surface-50 transition-colors"
                >
                    <span className="text-lg">💬</span>
                    {post.commentCount || 0}
                </button>
                <span className="ml-auto text-[10px] text-surface-200/30">
                    {new Date(post.createdAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}
                </span>
            </div>

            {/* Comments Section */}
            {showComments && (
                <div className="space-y-4 pt-4 border-t border-surface-700/10 animate-fade-in">
                    <div className="flex gap-2">
                        <input 
                            type="text"
                            value={commentText}
                            onChange={e => setCommentText(e.target.value)}
                            placeholder="Add a comment..."
                            className="glass-input flex-1 px-3 py-2 text-xs"
                            onKeyPress={e => e.key === 'Enter' && handleComment()}
                        />
                        <button 
                            onClick={handleComment}
                            disabled={commenting || !commentText.trim()}
                            className="btn-primary px-4 text-xs disabled:opacity-50"
                        >
                            {commenting ? '...' : 'Post'}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
