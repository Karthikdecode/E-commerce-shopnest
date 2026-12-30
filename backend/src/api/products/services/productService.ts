import { query } from '../../../config/postgresDbPool.js';
import { T } from '../../../config/tableNames.js';
import { AppError } from '../../../error.js';
import { generateUniqueSku } from '../../../helpers/skuHelper.js';
import { deleteImages, saveImages } from '../../../middleware/upload.js';
import { addNotification } from '../../notifications/services/notificationService.js';
import type { ProductInput } from '../types/productSchemas.js';

const MAX_IMAGES = 10;

// Product + its brand name and category name.
const SELECT_PRODUCT = `
  SELECT p.*,
         CASE
           WHEN jsonb_array_length(p.images) > 0 THEN p.images
           ELSE jsonb_build_array(p.image_path)
         END AS images,
         b.name AS brand_name, c.name AS category_name
  FROM ${T.products} p
  JOIN ${T.brands} b ON b.id = p.brand_id
  JOIN ${T.categories} c ON c.id = p.category_id`;

export function listProducts() {
  return query(`${SELECT_PRODUCT} ORDER BY p.id DESC`);
}

export async function getProduct(id: number) {
  const [product] = await query(`${SELECT_PRODUCT} WHERE p.id = $1`, [id]);
  if (!product) throw new AppError(404, 'Product not found');
  return product;
}

/** The status must be an active PRODUCT_STATUS value in masterdata. */
async function assertStatus(status: string) {
  const found = await query(
    `SELECT 1 FROM ${T.masterdata} WHERE domain = 'PRODUCT_STATUS' AND key = $1 AND is_active = TRUE`,
    [status],
  );
  if (!found.length) throw new AppError(400, 'Choose a valid status', { status: 'Choose a status' });
}

export async function createProduct(input: ProductInput, files: Express.Multer.File[]) {
  await assertStatus(input.status);
  if (!files.length) throw new AppError(400, 'At least one product image is required', { image: 'Choose at least one image' });
  if (files.length > MAX_IMAGES) throw new AppError(400, `Maximum ${MAX_IMAGES} images allowed`, { image: `Maximum ${MAX_IMAGES} images allowed` });

  const sku = input.sku || (await generateUniqueSku(input.name, input.brand_id, input.category_id));
  const imagePaths = await saveImages(files);

  try {
    const [row] = await query(
      `INSERT INTO ${T.products}
         (name, sku, brand_id, category_id, price, stock, description, image_path, images, status, specifications, delivery_info, return_policy)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb, $10, $11, $12, $13)
       RETURNING id`,
      [input.name, sku, input.brand_id, input.category_id, input.price, input.stock, input.description, imagePaths[0], JSON.stringify(imagePaths), input.status, input.specifications,
        input.delivery_info, input.return_policy],
    );
    // The product is already saved, so a notification problem must not fail the request.
    await addNotification(`New product added: ${input.name}`, '/admin/products', 'products:view').catch((e) => console.error(e.message));
    return getProduct(row.id);
  } catch (error) {
    await deleteImages(imagePaths); // do not keep files that have no product
    throw error;
  }
}

export async function updateProduct(id: number, input: ProductInput, files: Express.Multer.File[]) {
  await assertStatus(input.status);
  const old = await getProduct(id);
  const oldImages: string[] = Array.isArray(old.images) && old.images.length ? old.images : [old.image_path];

  // Only allow retaining paths that already belonged to this product.
  const keptImages = input.existing_images
    ? input.existing_images.filter((p) => oldImages.includes(p))
    : oldImages;

  if (keptImages.length + files.length === 0) {
    throw new AppError(400, 'At least one product image is required', { image: 'Keep or upload at least one image' });
  }
  if (keptImages.length + files.length > MAX_IMAGES) {
    throw new AppError(400, `Maximum ${MAX_IMAGES} images allowed`, { image: `Maximum ${MAX_IMAGES} images allowed` });
  }

  const newPaths = files.length ? await saveImages(files) : [];
  const finalImages = [...keptImages, ...newPaths];

  try {
    // LOCK: save only if nobody changed the product since this edit screen was opened.
    const saved = await query(
      `UPDATE ${T.products}
       SET name = $1, sku = $2, brand_id = $3, category_id = $4, price = $5, stock = $6,
           description = $7, image_path = $8, images = $9::jsonb, status = $10, specifications = $13, delivery_info = $14, return_policy = $15, updated_at = NOW(), version = version + 1
       WHERE id = $11 AND version = $12
       RETURNING id`,
      [input.name, input.sku || old.sku, input.brand_id, input.category_id, input.price, input.stock,
        input.description, finalImages[0], JSON.stringify(finalImages), input.status, id, input.version ?? 0, input.specifications,
        input.delivery_info, input.return_policy],
    );
    if (!saved.length) {
      throw new AppError(409, 'This product was changed by someone else (another admin or a new order). Reload the page and edit again.');
    }
  } catch (error) {
    await deleteImages(newPaths);
    throw error;
  }

  const removed = oldImages.filter((p) => !keptImages.includes(p));
  await deleteImages(removed);
  return getProduct(id);
}

export async function deleteProduct(id: number) {
  const [row] = await query<{ image_path: string; images: string[] }>(
    `DELETE FROM ${T.products} WHERE id = $1 RETURNING image_path, images`,
    [id],
  );
  if (!row) throw new AppError(404, 'Product not found');
  await deleteImages([row.image_path, ...(Array.isArray(row.images) ? row.images : [])]);
}
