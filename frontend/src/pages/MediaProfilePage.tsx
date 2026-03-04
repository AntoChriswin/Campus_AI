import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getMediaProfile, toggleFollow } from '../api/media.api';
import { LoadingSpinner } from '../components/shared/LoadingSpinner';
import { PostCard } from '../components/media/PostCard';

interface UserProfile {
    id: string;
    name: string;
    department: string | null;
    year: string | null;
    profile: {
        clubName: string | null;
        clubDomain: string | null;
        bio: string | null;
        interests: string[];
        dietaryPreference: string;
        preferredBlock: string | null;
    } | null;
    _count: {
        posts: number;
        followedBy: number;
        following: number;
    };
    isFollowing: boolean;
    posts: any[];
}

export default function MediaProfilePage() {
    const { userId } = useParams<{ userId: string }>();
    const navigate = useNavigate();
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [following, setFollowing] = useState(false);
    const [followLoading, setFollowLoading] = useState(false);

    useEffect(() => {
        if (userId) {
            fetchProfile();
        }
    }, [userId]);

    const fetchProfile = async () => {
        setLoading(true);
        try {
            const res = await getMediaProfile(userId!);
            const data = res.data.data;
            setProfile(data);
            setFollowing(data.isFollowing);
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to load profile.');
        } finally {
            setLoading(false);
        }
    };

    const handleFollow = async () => {
        if (!userId || followLoading) return;
        setFollowLoading(true);
        try {
            const res = await toggleFollow(userId);
            setFollowing(res.data.data.isFollowing);
            // Refresh count
            fetchProfile();
        } catch (err) {
            console.error('Failed to toggle follow', err);
        } finally {
            setFollowLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-950">
                <LoadingSpinner size="lg" />
            </div>
        );
    }

    if (error || !profile) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-gray-950 p-6 text-center">
                <p className="text-danger-500 mb-4">{error || 'User not found'}</p>
                <button onClick={() => navigate(-1)} className="btn-secondary">Go Back</button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950 px-4 py-8">
            <div className="max-w-2xl mx-auto space-y-8 animate-fade-in">
                {/* Header */}
                <div className="flex items-center gap-4">
                    <button 
                        onClick={() => navigate(-1)}
                        className="p-2 rounded-xl bg-surface-800/30 border border-surface-700/30 text-surface-200/50 hover:text-primary-400 transition-all duration-300 group"
                    >
                        <span className="text-lg group-hover:-translate-x-0.5 transition-transform block">←</span>
                    </button>
                    <h1 className="text-xl font-bold text-white/90">User Profile</h1>
                </div>

                {/* Profile Card */}
                <div className="glass-card p-8 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary-500 via-accent-500 to-primary-500 opacity-50" />
                    
                    <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
                        {/* Avatar */}
                        <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-primary-500/20 to-accent-500/20 border border-surface-700/50 flex items-center justify-center text-4xl text-primary-300 font-bold shadow-2xl">
                            {profile.name[0].toUpperCase()}
                        </div>

                        {/* Info */}
                        <div className="flex-1 text-center md:text-left space-y-2">
                            <h2 className="text-3xl font-bold text-white">{profile.name}</h2>
                            <p className="text-primary-400 font-medium">
                                {profile.department} · {profile.year?.replace('_', ' ')}
                            </p>
                            {profile.profile?.clubName && (
                                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-800/50 border border-surface-700/50 text-xs font-bold text-accent-400 uppercase tracking-wider mt-2">
                                    🏆 {profile.profile.clubName} · {profile.profile.clubDomain}
                                </div>
                            )}
                            {profile.profile?.bio && (
                                <p className="text-surface-200/70 text-sm leading-relaxed mt-4 max-w-md">
                                    {profile.profile.bio}
                                </p>
                            )}
                        </div>

                        {/* Actions */}
                        <div className="flex flex-col gap-3 min-w-[140px]">
                            <button 
                                onClick={handleFollow}
                                disabled={followLoading}
                                className={`w-full py-2.5 rounded-xl font-bold text-sm transition-all duration-300 ${
                                    following 
                                    ? 'bg-surface-800 border border-surface-700 text-surface-200 hover:bg-surface-700' 
                                    : 'bg-primary-600 hover:bg-primary-500 text-white shadow-lg shadow-primary-900/20'
                                }`}
                            >
                                {followLoading ? '...' : following ? 'Following' : 'Follow'}
                            </button>
                            <button 
                                onClick={() => navigate(`/media/messages/${profile.id}`)}
                                className="w-full py-2.5 rounded-xl bg-surface-800/50 border border-surface-700/50 text-surface-200 font-bold text-sm hover:bg-surface-800 transition-all"
                            >
                                Message
                            </button>
                        </div>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-3 gap-4 mt-10 pt-8 border-t border-surface-700/30">
                        <div className="text-center">
                            <p className="text-2xl font-bold text-white">{profile._count.posts}</p>
                            <p className="text-[10px] text-surface-200/40 uppercase tracking-widest font-bold mt-1">Posts</p>
                        </div>
                        <div className="text-center border-x border-surface-700/30">
                            <p className="text-2xl font-bold text-white">{profile._count.followedBy}</p>
                            <p className="text-[10px] text-surface-200/40 uppercase tracking-widest font-bold mt-1">Followers</p>
                        </div>
                        <div className="text-center">
                            <p className="text-2xl font-bold text-white">{profile._count.following}</p>
                            <p className="text-[10px] text-surface-200/40 uppercase tracking-widest font-bold mt-1">Following</p>
                        </div>
                    </div>
                </div>

                {/* Additional Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Interests */}
                    <div className="glass-card p-6 space-y-4">
                        <h3 className="text-sm font-bold text-surface-100 uppercase tracking-wider flex items-center gap-2">
                            ✨ Interests
                        </h3>
                        <div className="flex flex-wrap gap-2">
                            {profile.profile?.interests.map(interest => (
                                <span key={interest} className="px-3 py-1.5 rounded-xl bg-primary-500/10 border border-primary-500/20 text-xs font-medium text-primary-400">
                                    {interest}
                                </span>
                            )) || <p className="text-xs text-surface-200/30 italic">No interests listed</p>}
                        </div>
                    </div>

                    {/* Campus Info */}
                    <div className="glass-card p-6 space-y-4">
                        <h3 className="text-sm font-bold text-surface-100 uppercase tracking-wider flex items-center gap-2">
                            📍 Campus Life
                        </h3>
                        <div className="space-y-3">
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-surface-200/50">Preferred Block</span>
                                <span className="text-surface-100 font-medium">{profile.profile?.preferredBlock || 'Not set'}</span>
                            </div>
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-surface-200/50">Dietary Preference</span>
                                <span className="text-surface-100 font-medium">{profile.profile?.dietaryPreference || 'No preference'}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* User's Posts */}
                <div className="space-y-6 pb-24">
                    <div className="flex items-center justify-between px-2">
                        <h3 className="text-lg font-bold text-white/90">Posts</h3>
                        <span className="text-xs text-surface-200/40 uppercase tracking-widest">{profile.posts.length} Total</span>
                    </div>

                    {profile.posts.length > 0 ? (
                        profile.posts.map(post => (
                            <PostCard 
                                key={post.id} 
                                post={{ 
                                    ...post, 
                                    author: { 
                                        id: profile.id, 
                                        name: profile.name, 
                                        profile: profile.profile 
                                    },
                                    reactions: post.reactions || [] // Backend select might not have it, but PostCard expects it
                                }} 
                                onProfileClick={() => {}} // No-op for current profile
                            />
                        ))
                    ) : (
                        <div className="text-center py-12 glass-card border-dashed border-2 border-surface-700/30">
                            <p className="text-sm text-surface-200/40">No posts yet.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
