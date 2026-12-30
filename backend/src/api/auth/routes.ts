import { Router } from 'express';
import { requireCustomer, userAuth } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { login, me, refresh, register, updateProfile } from './handlers/authHandlers.js';
import { loginSchema, profileSchema, registerSchema } from './types/authSchemas.js';

const router = Router();

router.post('/login', validate(loginSchema), login);
router.post('/register', validate(registerSchema), register); // customers only
router.post('/refresh', refresh); // body: { refresh_token }
router.get('/me', userAuth, me);
router.put('/profile', userAuth, requireCustomer, validate(profileSchema), updateProfile);

export default router;
