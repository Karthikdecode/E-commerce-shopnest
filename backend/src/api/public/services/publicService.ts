import { query } from '../../../config/postgresDbPool.js';
import { T } from '../../../config/tableNames.js';
import { AppError } from '../../../error.js';

const SELECT_ACTIVE = `
  SELECT p.id, p.name, p.price, p.stock, p.description, p.specifications, p.delivery_info, p.return_policy, p.image_path,
         CASE
           WHEN jsonb_array_length(p.images) > 0 THEN p.images
           ELSE jsonb_build_array(p.image_path)
         END AS images,
         b.name AS brand_name, c.name AS category_name, pc.name AS parent_category_name
  FROM ${T.products} p
  JOIN ${T.brands} b ON b.id = p.brand_id
  JOIN ${T.categories} c ON c.id = p.category_id
  LEFT JOIN ${T.categories} pc ON pc.id = c.parent_id
  WHERE p.status = 'ACTIVE'`;

export function listActiveProducts() {
  return query(`${SELECT_ACTIVE} ORDER BY p.id DESC`);
}

export async function getActiveProduct(id: number) {
  const [product] = await query(`${SELECT_ACTIVE} AND p.id = $1`, [id]);
  if (!product) throw new AppError(404, 'Product not found');
  return product;
}
