import { Router } from 'express';
import { requirePermission, userAuth } from '../../middleware/auth.js';
import { imageUpload } from '../../middleware/upload.js';
import { validate } from '../../middleware/validate.js';
import { createProduct, deleteProduct, generateSku, getProduct, listProducts, updateProduct } from './handlers/productHandlers.js';
import { productSchema, skuSchema } from './types/productSchemas.js';

const router = Router();
router.use(userAuth);

const view = requirePermission('products:view');
const create = requirePermission('products:create');
const edit = requirePermission('products:edit');

router.get('/', view, listProducts);
router.post('/generate-sku', requirePermission('products:create', 'products:edit'), validate(skuSchema), generateSku);
router.get('/:id', view, getProduct);
// The form is sent as multipart/form-data because it contains image files.
router.post('/', create, imageUpload.array('images', 10), validate(productSchema), createProduct);
router.put('/:id', edit, imageUpload.array('images', 10), validate(productSchema), updateProduct);
router.delete('/:id', requirePermission('products:delete'), deleteProduct);

export default router;
