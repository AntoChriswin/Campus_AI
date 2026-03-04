import { create } from 'zustand';
import * as mediaApi from '../api/media.api';

interface MediaState {
    feed: any[];
    loading: boolean;
    error: string | null;
    
    fetchFeed: () => Promise<void>;
    createPost: (data: any) => Promise<void>;
    react: (postId: string) => Promise<void>;
    comment: (postId: string, content: string) => Promise<void>;
}

export const useMediaStore = create<MediaState>((set, get) => ({
    feed: [],
    loading: false,
    error: null,

    fetchFeed: async () => {
        set({ loading: true, error: null });
        try {
            const res = await mediaApi.getFeed();
            set({ feed: res.data.data, loading: false });
        } catch {
            set({ error: 'Failed to fetch feed', loading: false });
        }
    },

    createPost: async (data) => {
        try {
            await mediaApi.createPost(data);
            get().fetchFeed();
        } catch (err: any) {
            const msg = err?.response?.data?.error?.message || 'Failed to create post';
            set({ error: msg });
            throw err;
        }
    },

    react: async (postId) => {
        try {
            await mediaApi.reactToPost(postId);
            // Optimistic update
            set(s => ({
                feed: s.feed.map(p => {
                    if (p.id !== postId) return p;
                    const isLiked = p.reactions.length > 0;
                    return {
                        ...p,
                        reactionCount: isLiked ? p.reactionCount - 1 : p.reactionCount + 1,
                        reactions: isLiked ? [] : [{ userId: 'me' }] // dummy to toggle state
                    };
                })
            }));
        } catch {
            // Revert or refresh on error
            get().fetchFeed();
        }
    },

    comment: async (postId, content) => {
        try {
            await mediaApi.addComment(postId, content);
            get().fetchFeed();
        } catch {
            set({ error: 'Failed to add comment' });
        }
    }
}));
