import { Router } from 'express';
import { searchMenu, getMenuItemById, getRecommendedItems } from '../controllers/menu.controller';
import { requireAuth } from '../middleware/auth.middleware';

const router = Router();
router.use(requireAuth);

router.get('/search', searchMenu);
router.get('/recommended', getRecommendedItems);
router.get('/:id', getMenuItemById);

export default router;
