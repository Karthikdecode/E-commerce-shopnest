import type { Request, Response } from 'express';
import { parseId } from '../../../helpers/paramHelper.js';
import { ApiResponse } from '../../common/apiResponse.js';
import * as userService from '../services/userService.js';

export async function listUsers(_req: Request, res: Response) {
  ApiResponse.success(res, await userService.listUsers());
}

export async function createUser(req: Request, res: Response) {
  await userService.createUser(req.body);
  ApiResponse.success(res, null, 'User created', 201);
}

export async function setActive(req: Request, res: Response) {
  await userService.setActive(parseId(req.params.id), req.body.is_active, req.userId!);
  ApiResponse.success(res, null, 'Updated');
}
