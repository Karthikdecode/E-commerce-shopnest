import { Router } from 'express';
import { requireCustomer, requirePermission, userAuth } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { changeStatus, checkout, listMyOrders, listOrders } from './handlers/orderHandlers.js';
import { checkoutSchema, statusSchema } from './types/orderSchemas.js';

const router = Router();
router.use(userAuth);

// Customer
router.post('/checkout', requireCustomer, validate(checkoutSchema), checkout);
router.get('/mine', requireCustomer, listMyOrders);

// Admin
router.get('/', requirePermission('orders:view'), listOrders);
router.put('/:id/status', requirePermission('orders:edit'), validate(statusSchema), changeStatus);

export default router;
