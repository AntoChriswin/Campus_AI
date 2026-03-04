import prisma from '../utils/prisma';
import { addDays } from 'date-fns';

/**
 * Syncs a new media post to ShortTermContextItem for Feature 04.
 * Call this after successfully creating a Post.
 */
export async function syncPostToContext(post: {
    id: string; title?: string | null; content: string; tags: string[]; type: string;
}): Promise<void> {
    try {
        await prisma.shortTermContextItem.create({
            data: {
                type: 'MEDIA_POST',
                title: post.title || 'New Campus Post',
                summary: post.content.slice(0, 200),
                fullContent: post.content,
                sourceId: post.id,
                relevanceTags: [...post.tags, post.type.toLowerCase()],
                expiresAt: addDays(new Date(), 10),
            }
        });
    } catch (err) {
        console.error('[contextSync] Failed to sync post:', err);
    }
}

export async function syncEventToContext(event: {
    id: string; title: string; description: string; tags: string[]; eventDate: Date;
}): Promise<void> {
    try {
        await prisma.shortTermContextItem.create({
            data: {
                type: 'EVENT_POST',
                title: event.title,
                summary: event.description.slice(0, 200),
                fullContent: event.description,
                sourceId: event.id,
                relevanceTags: event.tags,
                eventDate: event.eventDate,
                expiresAt: addDays(new Date(), 10),
            }
        });
    } catch (err) {
        console.error('[contextSync] Failed to sync event:', err);
    }
}
