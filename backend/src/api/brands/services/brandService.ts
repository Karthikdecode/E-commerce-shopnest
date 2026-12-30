import { query } from '../../../config/postgresDbPool.js';
import { T } from '../../../config/tableNames.js';
import { AppError } from '../../../error.js';

export function listBrands() {
  return query(`SELECT id, name FROM ${T.brands} ORDER BY name`);
}

/** "Samsung" and "samsung" are treated as the same brand. */
async function assertNameIsFree(name: string, ignoreId = 0) {
  const found = await query(`SELECT 1 FROM ${T.brands} WHERE LOWER(name) = LOWER($1) AND id <> $2`, [name, ignoreId]);
  if (found.length) throw new AppError(409, `Brand "${name}" already exists`, { name: 'Already exists' });
}

export async function createBrand(name: string) {
  await assertNameIsFree(name);
  const [brand] = await query(`INSERT INTO ${T.brands} (name) VALUES ($1) RETURNING id, name`, [name]);
  return brand;
}

export async function updateBrand(id: number, name: string) {
  await assertNameIsFree(name, id);
  const [brand] = await query(`UPDATE ${T.brands} SET name = $1 WHERE id = $2 RETURNING id, name`, [name, id]);
  if (!brand) throw new AppError(404, 'Brand not found');
  return brand;
}

export async function deleteBrand(id: number) {
  const used = await query(`SELECT 1 FROM ${T.products} WHERE brand_id = $1 LIMIT 1`, [id]);
  if (used.length) throw new AppError(409, 'This brand has products. Change or delete those products first.');

  const deleted = await query(`DELETE FROM ${T.brands} WHERE id = $1 RETURNING id`, [id]);
  if (!deleted.length) throw new AppError(404, 'Brand not found');
}
