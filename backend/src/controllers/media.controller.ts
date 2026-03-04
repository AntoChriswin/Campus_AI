import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import { sendSuccess, sendError } from '../utils/response.utils';
import { syncPostToContext } from '../services/contextSync.service';
import { storeUserContent } from '../utils/fileStorage.utils';

// ─── GET FEED ────────────────────────────────────────────────────────────────
export const getFeed = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).userId as string;

        // Get followed users
        const following = await prisma.follow.findMany({
            where: { followerId: userId },
            select: { followingId: true }
        });
        const followingIds = following.map(f => f.followingId);

        // Fetch all posts (or you could keep some logic for followed/trending)
        const posts = await prisma.post.findMany({
            include: {
                author: {
                    select: {
                        id: true,
                        name: true,
                        profile: {
                            select: {
                                clubName: true,
                                clubDomain: true
                            }
                        }
                    }
                },
                reactions: {
                    where: { userId },
                    take: 1
                },
                _count: {
                    select: { reactions: true, comments: true }
                }
            },
            orderBy: { createdAt: 'desc' },
            take: 20
        });

        return sendSuccess(res, 200, 'Feed fetched.', posts);
    } catch (err) {
        console.error('[getFeed]', err);
        return sendError(res, 500, 'SERVER_ERROR', 'Failed to fetch feed.');
    }
};

// ─── CREATE POST ─────────────────────────────────────────────────────────────
export const createPost = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).userId as string;
        const { type, title, content, imageUrl, tags } = req.body;

        // Verify user is in a club (prerequisite)
        const profile = await prisma.userProfile.findUnique({ where: { userId } });
        if (!profile?.clubName) {
            return sendError(res, 403, 'CLUB_REQUIRED', 'You must be part of a club to post on Campus Media.');
        }

        const post = await prisma.post.create({
            data: {
                authorId: userId,
                type,
                title,
                content,
                imageUrl,
                tags: tags || []
            },
            include: {
                author: {
                    select: { name: true }
                }
            }
        });

        // Sync to Assistant Context
        await syncPostToContext(post);

        // Store to local filesystem
        await storeUserContent(post.author.name, post);

        return sendSuccess(res, 201, 'Post created.', post);
    } catch (err) {
        console.error('[createPost]', err);
        return sendError(res, 500, 'SERVER_ERROR', 'Failed to create post.');
    }
};

// ─── REACT TO POST ───────────────────────────────────────────────────────────
export const reactToPost = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).userId as string;
        const postId = req.params.postId as string;

        const existing = await prisma.reaction.findUnique({
            where: { postId_userId: { postId, userId } }
        });

        if (existing) {
            await prisma.reaction.delete({
                where: { id: existing.id }
            });
            await prisma.post.update({
                where: { id: postId },
                data: { reactionCount: { decrement: 1 } }
            });
            return sendSuccess(res, 200, 'Reaction removed.', null);
        } else {
            await prisma.reaction.create({
                data: { postId, userId, type: 'LIKE' }
            });
            await prisma.post.update({
                where: { id: postId },
                data: { reactionCount: { increment: 1 } }
            });
            return sendSuccess(res, 201, 'Reaction added.', null);
        }
    } catch (err) {
        console.error('[reactToPost]', err);
        return sendError(res, 500, 'SERVER_ERROR', 'Failed to toggle reaction.');
    }
};

// ─── ADD COMMENT ─────────────────────────────────────────────────────────────
export const addComment = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).userId as string;
        const postId = req.params.postId as string;
        const { content } = req.body;

        const comment = await prisma.comment.create({
            data: { postId, userId, content },
            include: {
                user: { select: { name: true } }
            }
        });

        await prisma.post.update({
            where: { id: postId },
            data: { commentCount: { increment: 1 } }
        });

        return sendSuccess(res, 201, 'Comment added.', comment);
    } catch (err) {
        console.error('[addComment]', err);
        return sendError(res, 500, 'SERVER_ERROR', 'Failed to add comment.');
    }
};

// ─── FOLLOW USER ─────────────────────────────────────────────────────────────
export const toggleFollow = async (req: Request, res: Response) => {
    try {
        const followerId = (req as any).userId as string;
        const followingId = req.params.userId as string;

        if (followerId === followingId) {
            return sendError(res, 400, 'SELF_FOLLOW', 'You cannot follow yourself.');
        }

        const existing = await prisma.follow.findUnique({
            where: { followerId_followingId: { followerId, followingId } }
        });

        if (existing) {
            await prisma.follow.delete({ where: { id: existing.id } });
            return sendSuccess(res, 200, 'Unfollowed user.', { isFollowing: false });
        } else {
            await prisma.follow.create({ data: { followerId, followingId } });
            return sendSuccess(res, 201, 'Followed user.', { isFollowing: true });
        }
    } catch (err) {
        console.error('[toggleFollow]', err);
        return sendError(res, 500, 'SERVER_ERROR', 'Failed to toggle follow.');
    }
};

// ─── GET MESSAGES ────────────────────────────────────────────────────────────
export const getMessages = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).userId as string;
        const otherUserId = req.params.userId as string;

        const messages = await prisma.message.findMany({
            where: {
                OR: [
                    { senderId: userId, receiverId: otherUserId },
                    { senderId: otherUserId, receiverId: userId }
                ]
            },
            orderBy: { createdAt: 'asc' }
        });

        return sendSuccess(res, 200, 'Messages fetched.', messages);
    } catch (err) {
        console.error('[getMessages]', err);
        return sendError(res, 500, 'SERVER_ERROR', 'Failed to fetch messages.');
    }
};

// ─── SEND MESSAGE ────────────────────────────────────────────────────────────
export const sendMessage = async (req: Request, res: Response) => {
    try {
        const senderId = (req as any).userId as string;
        const { receiverId, content } = req.body;

        const message = await prisma.message.create({
            data: { senderId, receiverId, content }
        });

        return sendSuccess(res, 201, 'Message sent.', message);
    } catch (err) {
        console.error('[sendMessage]', err);
        return sendError(res, 500, 'SERVER_ERROR', 'Failed to send message.');
    }
};

// ─── GET USER PROFILE ────────────────────────────────────────────────────────
export const getMediaProfile = async (req: Request, res: Response) => {
    try {
        const userId = req.params.userId as string;
        const currentUserId = (req as any).userId as string;

        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                name: true,
                department: true,
                year: true,
                profile: true,
                _count: {
                    select: {
                        posts: true,
                        followedBy: true,
                        following: true
                    }
                }
            }
        });

        if (!user) {
            return sendError(res, 404, 'USER_NOT_FOUND', 'User not found.');
        }

        const isFollowing = await prisma.follow.findUnique({
            where: { followerId_followingId: { followerId: currentUserId, followingId: userId } }
        });

        const posts = await prisma.post.findMany({
            where: { authorId: userId },
            orderBy: { createdAt: 'desc' },
            include: {
                _count: { select: { reactions: true, comments: true } }
            }
        });

        return sendSuccess(res, 200, 'Media profile fetched.', {
            ...user,
            isFollowing: !!isFollowing,
            posts
        });
    } catch (err) {
        console.error('[getMediaProfile]', err);
        return sendError(res, 500, 'SERVER_ERROR', 'Failed to fetch media profile.');
    }
};
