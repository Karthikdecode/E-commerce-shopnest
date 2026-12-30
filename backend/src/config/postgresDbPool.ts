import pg from 'pg';
import { config } from './index.js';

// NUMERIC columns (price) come back as strings by default; convert them to numbers.
pg.types.setTypeParser(pg.types.builtins.NUMERIC, (value) => Number(value));

export const pool = new pg.Pool({
  host: config.db.host,
  port: config.db.port,
  database: config.db.name,
  user: config.db.user,
  password: config.db.password,
});

/** Run a query and return the rows. Values go in `params` ($1, $2...) to prevent SQL injection. */
export async function query<T = any>(text: string, params: unknown[] = []): Promise<T[]> {
  const result = await pool.query(text, params);
  return result.rows as T[];
}
