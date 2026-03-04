import { Router } from 'express';
import { requireAuth } from '../middleware/auth.middleware';
import * as mediaController from '../controllers/media.controller';

const router = Router();

// Apply authentication to all media routes
router.use(requireAuth);

// Feed & Posts
router.get('/feed', mediaController.getFeed);
router.post('/posts', mediaController.createPost);
router.post('/posts/:postId/react', mediaController.reactToPost);
router.post('/posts/:postId/comments', mediaController.addComment);

// Profile & Following
router.get('/profile/:userId', mediaController.getMediaProfile);
router.post('/profile/:userId/follow', mediaController.toggleFollow);

// Messaging
router.get('/messages/:userId', mediaController.getMessages);
router.post('/messages', mediaController.sendMessage);

export default router;
