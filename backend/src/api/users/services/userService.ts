import bcrypt from 'bcryptjs';
import { query } from '../../../config/postgresDbPool.js';
import { T } from '../../../config/tableNames.js';
import { AppError } from '../../../error.js';
import type { UserInput } from '../types/userSchemas.js';

export function listUsers() {
  return query(
    `SELECT u.id, u.name, u.email, u.user_type, u.is_active, r.name AS role_name
     FROM ${T.users} u JOIN ${T.roles} r ON r.id = u.role_id
     ORDER BY u.id`,
  );
}

/** Creates a staff (ADMIN) account. Customers register themselves. */
export async function createUser({ name, email, password, role_id }: UserInput) {
  const used = await query(`SELECT 1 FROM ${T.users} WHERE email = $1`, [email]);
  if (used.length) throw new AppError(409, 'This email is already registered', { email: 'Already registered' });

  const [role] = await query(`SELECT 1 FROM ${T.roles} WHERE id = $1 AND code <> 'CUSTOMER'`, [role_id]);
  if (!role) throw new AppError(400, 'Choose a staff role', { role_id: 'Choose a role' });

  await query(
    `INSERT INTO ${T.users} (name, email, password_hash, user_type, role_id) VALUES ($1, $2, $3, 'ADMIN', $4)`,
    [name, email, await bcrypt.hash(password, 10), role_id],
  );
}

export async function setActive(id: number, isActive: boolean, currentUserId: number) {
  if (id === currentUserId) throw new AppError(409, 'You cannot deactivate your own account');
  const rows = await query(`UPDATE ${T.users} SET is_active = $1 WHERE id = $2 RETURNING id`, [isActive, id]);
  if (!rows.length) throw new AppError(404, 'User not found');
}
