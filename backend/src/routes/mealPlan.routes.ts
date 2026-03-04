import { Router } from 'express';
import {
    generateMealPlan, getAllMealPlans, getMealPlanById,
    getActiveMealPlan, setActivePlan, deleteMealPlan,
    acceptMealPlan, regenerateSlot, syncWithBudget,
    getTodayPlannedMeals, orderPlannedMeal
} from '../controllers/mealPlan.controller';
import { mealPlanChat } from '../controllers/mealChat.controller';
import { requireAuth } from '../middleware/auth.middleware';
import { isAIEnabled } from '../services/ai.service';
import { sendSuccess } from '../utils/response.utils';

const router = Router();
router.use(requireAuth);

// List & detail
router.get('/', getAllMealPlans);
router.get('/active', getActiveMealPlan);
router.get('/today', getTodayPlannedMeals);
router.post('/order-planned', orderPlannedMeal);
router.get('/ai-status', (_req, res) => {
    sendSuccess(res, 200, 'AI status.', { aiEnabled: isAIEnabled() });
});
router.get('/:id', getMealPlanById);

// Actions
router.post('/generate', generateMealPlan);
router.post('/sync-budget', syncWithBudget);
router.post('/accept', acceptMealPlan);
router.post('/chat', mealPlanChat);
router.post('/regenerate-slot', regenerateSlot);
router.post('/:id/activate', setActivePlan);
router.delete('/:id', deleteMealPlan);

export default router;
