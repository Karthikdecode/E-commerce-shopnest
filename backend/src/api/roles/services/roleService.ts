import { query } from '../../../config/postgresDbPool.js';
import { T } from '../../../config/tableNames.js';
import { AppError } from '../../../error.js';

/** Each role with its permission codes. */
export function listRoles() {
  return query(
    `SELECT r.id, r.code, r.name,
            COALESCE(rp.permissions, '[]'::jsonb) AS permissions
     FROM ${T.roles} r
     LEFT JOIN ${T.rolePermissions} rp ON rp.role_id = r.id
     ORDER BY r.id`,
  );
}

export function listPermissions() {
  return query(`SELECT id, code, module, action FROM ${T.permissions} ORDER BY id`);
}

/** Replace all permissions of a role in JSONB format. */
export async function savePermissions(roleId: number, permissions: string[]) {
  const [role] = await query<{ code: string; name: string }>(
    `SELECT code, name FROM ${T.roles} WHERE id = $1`,
    [roleId],
  );
  if (!role) throw new AppError(404, 'Role not found');
  // Keeps at least one account able to manage everything.
  if (role.code === 'SUPER_ADMIN') throw new AppError(409, 'Super Admin permissions cannot be changed');
  if (role.code === 'CUSTOMER') throw new AppError(409, 'Customers do not use admin permissions');

  const validRows = await query<{ code: string }>(
    `SELECT code FROM ${T.permissions} WHERE code = ANY($1::text[]) ORDER BY id`,
    [permissions],
  );
  const validCodes = validRows.map((r) => r.code);

  await query(
    `INSERT INTO ${T.rolePermissions} (role_id, role_name, permissions)
     VALUES ($1, $2, $3::jsonb)
     ON CONFLICT (role_id) DO UPDATE
     SET role_name = EXCLUDED.role_name,
         permissions = EXCLUDED.permissions`,
    [roleId, role.name, JSON.stringify(validCodes)],
  );
}
