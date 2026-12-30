import { Router } from 'express';
import { requirePermission, userAuth } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { createUser, listUsers, setActive } from './handlers/userHandlers.js';
import { activeSchema, userSchema } from './types/userSchemas.js';

const router = Router();
router.use(userAuth);

router.get('/', requirePermission('users:view'), listUsers);
router.post('/', requirePermission('users:edit'), validate(userSchema), createUser);
router.put('/:id/active', requirePermission('users:edit'), validate(activeSchema), setActive);

export default router;
