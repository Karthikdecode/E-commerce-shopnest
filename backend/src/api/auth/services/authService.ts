import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { config } from '../../../config/index.js';
import { query } from '../../../config/postgresDbPool.js';
import { T } from '../../../config/tableNames.js';
import { AppError } from '../../../error.js';
import { getPermissions, signAccessToken } from '../../../middleware/auth.js';
import type { LoginInput, ProfileInput, RegisterInput } from '../types/authSchemas.js';

/** Two tokens: a short one for requests, a long one only to get a new short one. */
function issueTokens(userId: number) {
  const refreshToken = jwt.sign({ user_id: userId }, config.jwt.refreshSecret, {
    expiresIn: config.jwt.refreshExpiresIn as jwt.SignOptions['expiresIn'],
  });
  return { token: signAccessToken(userId), refresh_token: refreshToken };
}

/** A valid refresh token of an active user gives a new pair. No database table is needed. */
export async function refresh(token: string) {
  const signedOut = new AppError(401, 'Please sign in');
  let userId: number;
  try {
    userId = (jwt.verify(token, config.jwt.refreshSecret) as { user_id: number }).user_id;
  } catch {
    throw signedOut;
  }
  const active = await query(`SELECT 1 FROM ${T.users} WHERE id = $1 AND is_active = TRUE`, [userId]);
  if (!active.length) throw signedOut;
  return issueTokens(userId);
}

export async function login({ email, password, user_type }: LoginInput) {
  const [user] = await query(`SELECT id, password_hash, user_type, is_active FROM ${T.users} WHERE email = $1`, [email]);

  // Same message for wrong email and wrong password.
  if (!user || !(await bcrypt.compare(password, user.password_hash))) throw new AppError(401, 'Invalid email or password');
  // A customer cannot use the admin login, and the other way round.
  if (user.user_type !== user_type) throw new AppError(401, 'Invalid email or password');
  if (!user.is_active) throw new AppError(403, 'Your account is deactivated');

  return issueTokens(user.id);
}

export async function register({ name, email, password }: RegisterInput) {
  const used = await query(`SELECT 1 FROM ${T.users} WHERE email = $1`, [email]);
  if (used.length) throw new AppError(409, 'This email is already registered', { email: 'Already registered' });

  const hash = await bcrypt.hash(password, 10);
  const [user] = await query(
    `INSERT INTO ${T.users} (name, email, password_hash, user_type, role_id)
     VALUES ($1, $2, $3, 'CUSTOMER', (SELECT id FROM ${T.roles} WHERE code = 'CUSTOMER'))
     RETURNING id`,
    [name, email, hash],
  );
  return issueTokens(user.id);
}

/** The signed-in user with their permissions. */
export async function getMe(userId: number) {
  const [user] = await query(
    `SELECT u.*, r.name AS role_name
     FROM ${T.users} u JOIN ${T.roles} r ON r.id = u.role_id
     WHERE u.id = $1 AND u.is_active = TRUE`,
    [userId],
  );
  if (!user) throw new AppError(401, 'Please sign in');
  delete user.password_hash; // never send it to the browser
  return { ...user, permissions: await getPermissions(userId) };
}

export async function updateProfile(userId: number, { mobile, address, pincode }: ProfileInput) {
  await query(
    `UPDATE ${T.users} SET mobile = $1, address = $2, pincode = $3 WHERE id = $4`,
    [mobile, address, pincode, userId],
  );
  return getMe(userId);
}
