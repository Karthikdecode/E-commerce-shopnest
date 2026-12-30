import { Router } from 'express';
import { requirePermission, userAuth } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { listPermissions, listRoles, savePermissions } from './handlers/roleHandlers.js';
import { rolePermissionsSchema } from './types/roleSchemas.js';

const router = Router();
router.use(userAuth);

// The Users page also needs the role list for its dropdown.
router.get('/', requirePermission('roles:view', 'users:view'), listRoles);
router.get('/permissions', requirePermission('roles:view'), listPermissions);
router.put('/:id/permissions', requirePermission('roles:edit'), validate(rolePermissionsSchema), savePermissions);

export default router;
