import { Router } from 'express';
import { requirePermission, userAuth } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { createBrand, deleteBrand, listBrands, updateBrand } from './handlers/brandHandlers.js';
import { brandSchema } from './types/brandSchemas.js';

const router = Router();
router.use(userAuth);

// products:view can read the list for the product form dropdown.
router.get('/', requirePermission('brands:view', 'products:view'), listBrands);
router.post('/', requirePermission('brands:create'), validate(brandSchema), createBrand);
router.put('/:id', requirePermission('brands:edit'), validate(brandSchema), updateBrand);
router.delete('/:id', requirePermission('brands:delete'), deleteBrand);

export default router;
