import { query } from '../../../config/postgresDbPool.js';
import { T } from '../../../config/tableNames.js';
import { AppError } from '../../../error.js';
import type { MasterdataInput } from '../types/masterdataSchemas.js';

export function listMasterdata() {
  return query(`SELECT * FROM ${T.masterdata} ORDER BY domain, display_order, id`);
}

export async function createMasterdata(input: MasterdataInput) {
  const used = await query(`SELECT 1 FROM ${T.masterdata} WHERE domain = $1 AND key = $2`, [input.domain, input.key]);
  if (used.length) throw new AppError(409, 'This key already exists in the domain', { key: 'Already exists' });

  const [row] = await query(
    `INSERT INTO ${T.masterdata} (domain, key, display_text, value, color, display_order, is_active)
     VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
    [input.domain, input.key, input.display_text, input.value, input.color, input.display_order, input.is_active],
  );
  return row;
}

/** domain and key never change, because other tables and the code refer to them. */
export async function updateMasterdata(id: number, input: MasterdataInput) {
  const [row] = await query(
    `UPDATE ${T.masterdata}
     SET display_text = $1, value = $2, color = $3, display_order = $4,
         is_active = CASE WHEN is_system THEN TRUE ELSE $5 END
     WHERE id = $6 RETURNING *`,
    [input.display_text, input.value, input.color, input.display_order, input.is_active, id],
  );
  if (!row) throw new AppError(404, 'Value not found');
  return row;
}

export async function deleteMasterdata(id: number) {
  const [row] = await query(`SELECT domain, key, is_system FROM ${T.masterdata} WHERE id = $1`, [id]);
  if (!row) throw new AppError(404, 'Value not found');
  if (row.is_system) throw new AppError(409, 'This is a system value and cannot be deleted');

  if (row.domain === 'PRODUCT_STATUS') {
    const used = await query(`SELECT 1 FROM ${T.products} WHERE status = $1 LIMIT 1`, [row.key]);
    if (used.length) throw new AppError(409, 'Products are using this status');
  }
  await query(`DELETE FROM ${T.masterdata} WHERE id = $1`, [id]);
}
