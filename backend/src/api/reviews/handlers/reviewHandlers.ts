import type { Request, Response } from 'express';
import { ApiResponse } from '../../common/apiResponse.js';
import * as reviewService from '../services/reviewService.js';

export async function saveReview(req: Request, res: Response) {
  await reviewService.saveReview(req.userId!, req.body);
  ApiResponse.success(res, null, 'Review saved', 201);
}
