import { query } from '../../../config/postgresDbPool.js';
import { T } from '../../../config/tableNames.js';
import { AppError } from '../../../error.js';
import type { ReviewInput } from '../types/reviewSchemas.js';

/**
 * Reviews are a JSON list in the product row. This removes the customer's old review (if any)
 * and adds the new one in a single UPDATE, so two customers cannot overwrite each other.
 */
export async function saveReview(userId: number, { product_id, rating, comment }: ReviewInput) {
  const saved = await query(
    `UPDATE ${T.products}
     SET reviews = jsonb_build_array(jsonb_build_object(
           'user_id', $2::int,
           'name', (SELECT name FROM ${T.users} WHERE id = $2),
           'rating', $3::int,
           'comment', $4::text,
           'created_at', NOW()))
         || COALESCE((SELECT jsonb_agg(r) FROM jsonb_array_elements(reviews) r WHERE (r->>'user_id')::int <> $2), '[]'::jsonb)
     WHERE id = $1 AND status = 'ACTIVE'
     RETURNING id`,
    [product_id, userId, rating, comment],
  );
  if (!saved.length) throw new AppError(404, 'Product not found');
}

export async function listReviews(productId: number) {
  const [product] = await query(`SELECT reviews FROM ${T.products} WHERE id = $1`, [productId]);
  return product?.reviews ?? [];
}
