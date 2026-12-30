import type { NextFunction, Request, Response } from 'express';
import type { ZodTypeAny } from 'zod';

/** Checks req.body against a zod schema. Wrong input goes to the error handler. */
export function validate(schema: ZodTypeAny) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body ?? {});
    if (!result.success) return next(result.error);
    req.body = result.data;
    next();
  };
}
