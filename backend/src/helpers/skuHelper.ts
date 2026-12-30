import { query } from '../config/postgresDbPool.js';
import { T } from '../config/tableNames.js';
import { AppError } from '../error.js';

/** First 3 letters in capitals: "Mobiles" -> "MOB", "LG" -> "LGX" */
function code(text: string): string {
  return text.replace(/[^a-z]/gi, '').toUpperCase().slice(0, 3).padEnd(3, 'X');
}

/** Example: MOB-SAM-GAL-48213 (category - brand - product name - random 5 digits). */
export async function generateUniqueSku(name: string, brandId: number, categoryId: number): Promise<string> {
  const [names] = await query<{ brand: string; category: string }>(
    `SELECT b.name AS brand, c.name AS category
     FROM ${T.brands} b, ${T.categories} c
     WHERE b.id = $1 AND c.id = $2`,
    [brandId, categoryId],
  );
  if (!names) throw new AppError(400, 'Choose a valid brand and category');

  // Try again if the random number is already used.
  for (let attempt = 0; attempt < 10; attempt++) {
    const random = Math.floor(10000 + Math.random() * 90000);
    const sku = `${code(names.category)}-${code(names.brand)}-${code(name)}-${random}`;
    const used = await query(`SELECT 1 FROM ${T.products} WHERE sku = $1`, [sku]);
    if (used.length === 0) return sku;
  }
  throw new AppError(409, 'Could not generate a unique SKU. Please try again.');
}
