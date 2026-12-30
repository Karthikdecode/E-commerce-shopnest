import { query } from '../../../config/postgresDbPool.js';
import { T } from '../../../config/tableNames.js';
import { AppError } from '../../../error.js';
import type { CategoryInput } from '../types/categorySchemas.js';

/** parent_name is filled only for sub-categories. */
export function listCategories() {
  return query(
    `SELECT c.id, c.name, c.parent_id, p.name AS parent_name
     FROM ${T.categories} c
     LEFT JOIN ${T.categories} p ON p.id = c.parent_id
     ORDER BY COALESCE(p.name, c.name), c.parent_id NULLS FIRST, c.name`,
  );
}

async function assertNameIsFree(name: string, ignoreId = 0) {
  const found = await query(`SELECT 1 FROM ${T.categories} WHERE LOWER(name) = LOWER($1) AND id <> $2`, [name, ignoreId]);
  if (found.length) throw new AppError(409, `Category "${name}" already exists`, { name: 'Already exists' });
}

/** Only two levels: a parent must be a main category. */
async function assertParent(parentId: number | null) {
  if (!parentId) return;
  const [parent] = await query(`SELECT parent_id FROM ${T.categories} WHERE id = $1`, [parentId]);
  if (!parent || parent.parent_id) throw new AppError(400, 'Choose a main category as the parent');
}

export async function createCategory({ name, parent_id }: CategoryInput) {
  await assertNameIsFree(name);
  await assertParent(parent_id);
  const [category] = await query(
    `INSERT INTO ${T.categories} (name, parent_id) VALUES ($1, $2) RETURNING id, name, parent_id`,
    [name, parent_id],
  );
  return category;
}

export async function updateCategory(id: number, { name, parent_id }: CategoryInput) {
  await assertNameIsFree(name, id);
  await assertParent(parent_id);
  if (parent_id) {
    const children = await query(`SELECT 1 FROM ${T.categories} WHERE parent_id = $1 LIMIT 1`, [id]);
    if (parent_id === id || children.length) throw new AppError(409, 'A category with sub-categories cannot be moved under another one');
  }
  const [category] = await query(
    `UPDATE ${T.categories} SET name = $1, parent_id = $2 WHERE id = $3 RETURNING id, name, parent_id`,
    [name, parent_id, id],
  );
  if (!category) throw new AppError(404, 'Category not found');
  return category;
}

export async function deleteCategory(id: number) {
  const children = await query(`SELECT 1 FROM ${T.categories} WHERE parent_id = $1 LIMIT 1`, [id]);
  if (children.length) throw new AppError(409, 'Delete its sub-categories first');

  const used = await query(`SELECT 1 FROM ${T.products} WHERE category_id = $1 LIMIT 1`, [id]);
  if (used.length) throw new AppError(409, 'This category has products. Change or delete those products first.');

  const deleted = await query(`DELETE FROM ${T.categories} WHERE id = $1 RETURNING id`, [id]);
  if (!deleted.length) throw new AppError(404, 'Category not found');
}
