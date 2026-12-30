import type { Request, Response } from 'express';
import { parseId } from '../../../helpers/paramHelper.js';
import { ApiResponse } from '../../common/apiResponse.js';
import * as brandService from '../services/brandService.js';

// Express 5 sends errors from async functions to the error handler automatically.

export async function listBrands(_req: Request, res: Response) {
  ApiResponse.success(res, await brandService.listBrands());
}

export async function createBrand(req: Request, res: Response) {
  ApiResponse.success(res, await brandService.createBrand(req.body.name), 'Brand created', 201);
}

export async function updateBrand(req: Request, res: Response) {
  ApiResponse.success(res, await brandService.updateBrand(parseId(req.params.id), req.body.name), 'Brand updated');
}

export async function deleteBrand(req: Request, res: Response) {
  await brandService.deleteBrand(parseId(req.params.id));
  ApiResponse.success(res, null, 'Brand deleted');
}
