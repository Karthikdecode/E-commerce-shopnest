import type { Request, Response } from 'express';
import { getPermissions } from '../../../middleware/auth.js';
import { ApiResponse } from '../../common/apiResponse.js';
import * as notificationService from '../services/notificationService.js';

export async function listNotifications(req: Request, res: Response) {
  ApiResponse.success(res, await notificationService.listNotifications(await getPermissions(req.userId!)));
}

export async function markAllRead(req: Request, res: Response) {
  const link = typeof req.body?.link === 'string' ? req.body.link : undefined;
  await notificationService.markAllRead(await getPermissions(req.userId!), link);
  ApiResponse.success(res, null, 'Marked as read');
}
