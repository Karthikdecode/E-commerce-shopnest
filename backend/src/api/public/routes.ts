import { Router } from 'express';
import { getActiveProduct, listActiveProducts, listProductReviews } from './handlers/publicHandlers.js';

const router = Router();

// Storefront: only active products are returned.
router.get('/products', listActiveProducts);
router.get('/products/:id', getActiveProduct);
router.get('/products/:id/reviews', listProductReviews);

export default router;
