import { Router } from 'express';
import { getPrediction, runSimulation, getSpendingSnapshots } from '../controllers/analytics.controller';
import { requireAuth } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { simulationSchema } from '../schemas/budget.schema';

const router = Router();
router.use(requireAuth);

router.get('/prediction', getPrediction);
router.post('/simulate', validate(simulationSchema), runSimulation);
router.get('/snapshots', getSpendingSnapshots);

export default router;
