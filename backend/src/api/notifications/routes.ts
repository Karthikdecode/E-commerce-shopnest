import { Router } from 'express';
import { userAuth } from '../../middleware/auth.js';
import { listNotifications, markAllRead } from './handlers/notificationHandlers.js';

// Each user only gets notifications that match their permissions (customers get none).
const router = Router();
router.use(userAuth);

router.get('/', listNotifications);
router.put('/read-all', markAllRead);

export default router;
