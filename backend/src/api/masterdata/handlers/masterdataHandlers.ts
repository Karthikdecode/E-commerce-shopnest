import type { Request, Response } from 'express';
import { parseId } from '../../../helpers/paramHelper.js';
import { ApiResponse } from '../../common/apiResponse.js';
import * as masterdataService from '../services/masterdataService.js';

export async function listMasterdata(_req: Request, res: Response) {
  ApiResponse.success(res, await masterdataService.listMasterdata());
}

export async function createMasterdata(req: Request, res: Response) {
  ApiResponse.success(res, await masterdataService.createMasterdata(req.body), 'Added', 201);
}

export async function updateMasterdata(req: Request, res: Response) {
  ApiResponse.success(res, await masterdataService.updateMasterdata(parseId(req.params.id), req.body), 'Updated');
}

export async function deleteMasterdata(req: Request, res: Response) {
  await masterdataService.deleteMasterdata(parseId(req.params.id));
  ApiResponse.success(res, null, 'Deleted');
}
