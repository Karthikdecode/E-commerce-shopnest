import type { Request, Response } from 'express';
import { parseId } from '../../../helpers/paramHelper.js';
import { ApiResponse } from '../../common/apiResponse.js';
import * as orderService from '../services/orderService.js';

export async function checkout(req: Request, res: Response) {
  ApiResponse.success(res, await orderService.checkout(req.userId!, req.body), 'Order placed', 201);
}

export async function listMyOrders(req: Request, res: Response) {
  ApiResponse.success(res, await orderService.listOrders(req.userId!));
}

export async function listOrders(_req: Request, res: Response) {
  ApiResponse.success(res, await orderService.listOrders());
}

export async function changeStatus(req: Request, res: Response) {
  await orderService.changeStatus(parseId(req.params.id), req.body.status);
  ApiResponse.success(res, null, 'Order updated');
}
