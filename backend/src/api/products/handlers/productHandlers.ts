import type { Request, Response } from 'express';
import { parseId } from '../../../helpers/paramHelper.js';
import { generateUniqueSku } from '../../../helpers/skuHelper.js';
import { ApiResponse } from '../../common/apiResponse.js';
import * as productService from '../services/productService.js';

export async function listProducts(_req: Request, res: Response) {
  ApiResponse.success(res, await productService.listProducts());
}

export async function getProduct(req: Request, res: Response) {
  ApiResponse.success(res, await productService.getProduct(parseId(req.params.id)));
}

export async function generateSku(req: Request, res: Response) {
  const { name, brand_id, category_id } = req.body;
  ApiResponse.success(res, { sku: await generateUniqueSku(name, brand_id, category_id) });
}

export async function createProduct(req: Request, res: Response) {
  const files = (req.files as Express.Multer.File[] | undefined) ?? [];
  ApiResponse.success(res, await productService.createProduct(req.body, files), 'Product created', 201);
}

export async function updateProduct(req: Request, res: Response) {
  const files = (req.files as Express.Multer.File[] | undefined) ?? [];
  const product = await productService.updateProduct(parseId(req.params.id), req.body, files);
  ApiResponse.success(res, product, 'Product updated');
}

export async function deleteProduct(req: Request, res: Response) {
  await productService.deleteProduct(parseId(req.params.id));
  ApiResponse.success(res, null, 'Product deleted');
}
