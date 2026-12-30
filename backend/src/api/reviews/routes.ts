import { Router } from 'express';
import { requireCustomer, userAuth } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { saveReview } from './handlers/reviewHandlers.js';
import { reviewSchema } from './types/reviewSchemas.js';

// Reading reviews is public (see api/public). Writing needs a customer login.
const router = Router();

router.post('/', userAuth, requireCustomer, validate(reviewSchema), saveReview);

export default router;
