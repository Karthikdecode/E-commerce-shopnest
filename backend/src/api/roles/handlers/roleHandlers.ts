import type { Request, Response } from 'express';
import { parseId } from '../../../helpers/paramHelper.js';
import { ApiResponse } from '../../common/apiResponse.js';
import * as roleService from '../services/roleService.js';

export async function listRoles(_req: Request, res: Response) {
  ApiResponse.success(res, await roleService.listRoles());
}

export async function listPermissions(_req: Request, res: Response) {
  ApiResponse.success(res, await roleService.listPermissions());
}

export async function savePermissions(req: Request, res: Response) {
  await roleService.savePermissions(parseId(req.params.id), req.body.permissions);
  ApiResponse.success(res, null, 'Permissions saved');
}
