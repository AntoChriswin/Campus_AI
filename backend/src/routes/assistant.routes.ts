import { Router } from 'express';
import { sendMessage, startSession, getHistory, reindexRAG } from '../controllers/assistant.controller';
import { requireAuth } from '../middleware/auth.middleware';

const router = Router();
router.use(requireAuth);

router.post('/session', startSession);
router.post('/chat', sendMessage);
router.get('/history/:sessionId', getHistory);
router.post('/reindex-rag', reindexRAG);

export default router;
