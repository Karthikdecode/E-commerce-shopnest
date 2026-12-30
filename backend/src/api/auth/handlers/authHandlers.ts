import type { Request, Response } from 'express';
import { ApiResponse } from '../../common/apiResponse.js';
import * as authService from '../services/authService.js';

export async function login(req: Request, res: Response) {
  ApiResponse.success(res, await authService.login(req.body), 'Signed in');
}

export async function register(req: Request, res: Response) {
  ApiResponse.success(res, await authService.register(req.body), 'Account created', 201);
}

export async function refresh(req: Request, res: Response) {
  ApiResponse.success(res, await authService.refresh(String(req.body?.refresh_token ?? '')), 'Token refreshed');
}

export async function me(req: Request, res: Response) {
  ApiResponse.success(res, await authService.getMe(req.userId!));
}

export async function updateProfile(req: Request, res: Response) {
  ApiResponse.success(res, await authService.updateProfile(req.userId!, req.body), 'Profile saved');
}
