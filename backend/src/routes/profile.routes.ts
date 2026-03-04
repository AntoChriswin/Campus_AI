import { Router } from 'express';
import { getProfile, updateProfile, completeOnboarding } from '../controllers/profile.controller';
import { requireAuth } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { onboardingSchema, updateProfileSchema } from '../schemas/profile.schema';

const router = Router();

// All profile routes require authentication
router.use(requireAuth);

router.get('/', getProfile);
router.put('/', validate(updateProfileSchema), updateProfile);
router.post('/onboarding', validate(onboardingSchema), completeOnboarding);

export default router;
