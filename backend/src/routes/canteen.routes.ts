import { Router } from 'express';
import { getAllCanteens, getCanteenById } from '../controllers/canteen.controller';
import { requireAuth } from '../middleware/auth.middleware';

const router = Router();
router.use(requireAuth);

router.get('/', getAllCanteens);
router.get('/:id', getCanteenById);

export default router;
