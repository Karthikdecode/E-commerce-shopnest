import type { Response } from 'express';

/** Every API answers in the same shape: { status, message, data, fields }. */
export const ApiResponse = {
  success(res: Response, data: unknown, message = 'Success', httpCode = 200) {
    return res.status(httpCode).json({ status: true, message, data });
  },
  failure(res: Response, httpCode: number, message: string, fields?: Record<string, string>) {
    return res.status(httpCode).json({ status: false, message, data: null, fields });
  },
};
