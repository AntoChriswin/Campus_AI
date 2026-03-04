import { Router } from 'express';
import { register, login, logout, refreshToken, getMe } from '../controllers/auth.controller';
import { validate } from '../middleware/validate.middleware';
import { registerSchema, loginSchema } from '../schemas/auth.schema';
import { requireAuth } from '../middleware/auth.middleware';

const router = Router();

router.post('/register', validate(registerSchema), register);
router.post('/login', validate(loginSchema), login);
router.post('/logout', requireAuth, logout);
router.post('/refresh', refreshToken);
router.get('/me', requireAuth, getMe);

export default router;
