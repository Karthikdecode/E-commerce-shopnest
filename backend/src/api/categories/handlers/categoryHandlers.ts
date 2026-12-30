import type { Request, Response } from 'express';
import { parseId } from '../../../helpers/paramHelper.js';
import { ApiResponse } from '../../common/apiResponse.js';
import * as categoryService from '../services/categoryService.js';

export async function listCategories(_req: Request, res: Response) {
  ApiResponse.success(res, await categoryService.listCategories());
}

export async function createCategory(req: Request, res: Response) {
  ApiResponse.success(res, await categoryService.createCategory(req.body), 'Category created', 201);
}

export async function updateCategory(req: Request, res: Response) {
  const category = await categoryService.updateCategory(parseId(req.params.id), req.body);
  ApiResponse.success(res, category, 'Category updated');
}

export async function deleteCategory(req: Request, res: Response) {
  await categoryService.deleteCategory(parseId(req.params.id));
  ApiResponse.success(res, null, 'Category deleted');
}
