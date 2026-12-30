import { Router } from 'express';
import { requirePermission, userAuth } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { createCategory, deleteCategory, listCategories, updateCategory } from './handlers/categoryHandlers.js';
import { categorySchema } from './types/categorySchemas.js';

const router = Router();
router.use(userAuth);

router.get('/', requirePermission('categories:view', 'products:view'), listCategories);
router.post('/', requirePermission('categories:create'), validate(categorySchema), createCategory);
router.put('/:id', requirePermission('categories:edit'), validate(categorySchema), updateCategory);
router.delete('/:id', requirePermission('categories:delete'), deleteCategory);

export default router;
