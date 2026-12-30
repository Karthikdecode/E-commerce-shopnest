import type { NextFunction, Request, Response } from 'express';
import multer from 'multer';
import { ZodError } from 'zod';
import { AppError } from '../../error.js';
import { ApiResponse } from './apiResponse.js';

export function notFound(req: Request, res: Response) {
  return ApiResponse.failure(res, 404, `Route ${req.method} ${req.originalUrl} does not exist`);
}

// Express knows this is an error handler because it has 4 arguments.
export function errorHandler(error: any, req: Request, res: Response, _next: NextFunction) {
  if (error instanceof AppError) return ApiResponse.failure(res, error.httpCode, error.message, error.fields);

  if (error instanceof ZodError) {
    const fields: Record<string, string> = {};
    for (const issue of error.issues) fields[String(issue.path[0])] ??= issue.message;
    return ApiResponse.failure(res, 400, 'Please correct the highlighted fields', fields);
  }

  if (error instanceof multer.MulterError) {
    const message =
      error.code === 'LIMIT_FILE_SIZE'
        ? 'An image is too large (max 2 MB)'
        : error.code === 'LIMIT_UNEXPECTED_FILE'
          ? 'You can upload up to 10 images'
          : error.message;
    return ApiResponse.failure(res, 400, message, { image: message });
  }

  // Postgres: 23505 = duplicate value, 23503 = row is used by another table
  if (error?.code === '23505') return ApiResponse.failure(res, 409, 'This value already exists');
  if (error?.code === '23503') return ApiResponse.failure(res, 409, 'This record is linked to other records');

  console.error(`${req.method} ${req.originalUrl} failed:`, error);
  return ApiResponse.failure(res, error?.status ?? 500, 'Something went wrong');
}
