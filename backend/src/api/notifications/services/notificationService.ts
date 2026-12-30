import type pg from 'pg';
import { pool, query } from '../../../config/postgresDbPool.js';
import { T } from '../../../config/tableNames.js';

/** Pass the transaction client so the notification is saved only if the whole transaction succeeds. */
export async function addNotification(message: string, link: string, permission: string, client: pg.Pool | pg.PoolClient = pool) {
  await client.query(`INSERT INTO ${T.notifications} (message, link, permission) VALUES ($1, $2, $3)`, [
    message.slice(0, 300),
    link,
    permission,
  ]);
}

export function listNotifications(permissions: string[]) {
  return query(
    `SELECT id, message, link, is_read, created_at FROM ${T.notifications}
     WHERE permission = ANY($1) ORDER BY id DESC LIMIT 20`,
    [permissions],
  );
}

/** Give a link to mark only the alerts of one page, leave it out to mark everything. */
export async function markAllRead(permissions: string[], link?: string) {
  await query(
    `UPDATE ${T.notifications} SET is_read = TRUE
     WHERE permission = ANY($1) AND ($2::text IS NULL OR link = $2)`,
    [permissions, link ?? null],
  );
}
