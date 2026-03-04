import { Router } from 'express';
import { createContextItem, getActiveContext } from '../controllers/context.controller';
import { requireAuth } from '../middleware/auth.middleware';

const router = Router();
router.use(requireAuth);

router.post('/context-items', createContextItem);
router.get('/active', getActiveContext);

export default router;
