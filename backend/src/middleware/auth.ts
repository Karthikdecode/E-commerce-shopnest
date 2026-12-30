import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config/index.js';
import { query } from '../config/postgresDbPool.js';
import { T } from '../config/tableNames.js';
import { AppError } from '../error.js';

declare global {
  namespace Express {
    interface Request {
      userId?: number;
    }
  }
}

/** Short-lived token that is sent with every request. */
export function signAccessToken(userId: number): string {
  return jwt.sign({ user_id: userId }, config.jwt.accessSecret, {
    expiresIn: config.jwt.accessExpiresIn as jwt.SignOptions['expiresIn'],
  });
}

/** Checks the "Authorization: Bearer <token>" header. */
export function userAuth(req: Request, _res: Response, next: NextFunction) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  try {
    req.userId = (jwt.verify(token ?? '', config.jwt.accessSecret) as { user_id: number }).user_id;
    next();
  } catch {
    next(new AppError(401, 'Please sign in'));
  }
}

/** Permission codes of an active user, read from the database every time. */
export async function getPermissions(userId: number): Promise<string[]> {
  const rows = await query<{ permissions: string[] }>(
    `SELECT rp.permissions
     FROM ${T.users} u
     JOIN ${T.rolePermissions} rp ON rp.role_id = u.role_id
     WHERE u.id = $1 AND u.is_active = TRUE`,
    [userId],
  );
  return Array.isArray(rows[0]?.permissions) ? rows[0].permissions : [];
}

/** Use after userAuth. Buying is only for active customers. */
export async function requireCustomer(req: Request, _res: Response, next: NextFunction) {
  const rows = await query(`SELECT 1 FROM ${T.users} WHERE id = $1 AND user_type = 'CUSTOMER' AND is_active = TRUE`, [req.userId]);
  if (!rows.length) throw new AppError(403, 'Please sign in with a customer account');
  next();
}

/** Use after userAuth. Any one of the given permissions is enough. */
export function requirePermission(...codes: string[]) {
  return async (req: Request, _res: Response, next: NextFunction) => {
    const permissions = await getPermissions(req.userId!);
    if (!codes.some((code) => permissions.includes(code))) throw new AppError(403, 'You do not have permission for this');
    next();
  };
}
