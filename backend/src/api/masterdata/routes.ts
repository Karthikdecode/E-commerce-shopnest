import { Router } from 'express';
import { requirePermission, userAuth } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { createMasterdata, deleteMasterdata, listMasterdata, updateMasterdata } from './handlers/masterdataHandlers.js';
import { masterdataSchema } from './types/masterdataSchemas.js';

const router = Router();
const canEdit = requirePermission('masterdata:edit');

router.get('/', listMasterdata); // public: the store needs the labels
router.post('/', userAuth, canEdit, validate(masterdataSchema), createMasterdata);
router.put('/:id', userAuth, canEdit, validate(masterdataSchema), updateMasterdata);
router.delete('/:id', userAuth, canEdit, deleteMasterdata);

export default router;
