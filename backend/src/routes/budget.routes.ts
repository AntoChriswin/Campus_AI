import { Router } from 'express';
import {
    setupBudget,
    getActiveBudget,
    resetBudget,
    getRecalibration
} from '../controllers/budget.controller';
import { requireAuth } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { budgetSetupSchema } from '../schemas/budget.schema';

const router = Router();
router.use(requireAuth);

router.post('/setup', validate(budgetSetupSchema), setupBudget);
router.get('/active', getActiveBudget);
router.post('/reset', resetBudget);
router.get('/recalibration', getRecalibration);

export default router;
