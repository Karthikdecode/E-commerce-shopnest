import type { Request, Response } from 'express';
import { parseId } from '../../../helpers/paramHelper.js';
import { ApiResponse } from '../../common/apiResponse.js';
import { listReviews } from '../../reviews/services/reviewService.js';
import * as publicService from '../services/publicService.js';

export async function listActiveProducts(_req: Request, res: Response) {
  ApiResponse.success(res, await publicService.listActiveProducts());
}

export async function getActiveProduct(req: Request, res: Response) {
  ApiResponse.success(res, await publicService.getActiveProduct(parseId(req.params.id)));
}

export async function listProductReviews(req: Request, res: Response) {
  ApiResponse.success(res, await listReviews(parseId(req.params.id)));
}
