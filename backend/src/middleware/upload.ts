import multer from 'multer';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { config } from '../config/index.js';
import { AppError } from '../error.js';

export const UPLOAD_ROOT = path.resolve(process.cwd(), config.upload.dir);

/** Reads one file from the form field "image" and keeps it in memory until we check it. */
export const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: config.upload.maxImageSizeMb * 1024 * 1024 },
});

/** The first bytes of a file tell its real type. */
function extensionOf(buffer: Buffer): string | null {
  if (buffer.subarray(0, 3).toString('hex') === 'ffd8ff') return 'jpg';
  if (buffer.subarray(0, 8).toString('hex') === '89504e470d0a1a0a') return 'png';
  if (buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP') return 'webp';
  return null;
}

/** Saves the image with a random name and returns the path stored in the database. */
export async function saveImage(file: Express.Multer.File): Promise<string> {
  const extension = extensionOf(file.buffer);
  if (!extension) throw new AppError(400, 'Only JPG, PNG or WEBP images are allowed', { image: 'Not a valid image' });

  const relativePath = `products/${crypto.randomUUID()}.${extension}`;
  await fs.mkdir(path.join(UPLOAD_ROOT, 'products'), { recursive: true });
  await fs.writeFile(path.join(UPLOAD_ROOT, relativePath), file.buffer);
  return relativePath;
}

/** Saves multiple images and removes any already-saved ones if a file is invalid. */
export async function saveImages(files: Express.Multer.File[]): Promise<string[]> {
  const saved: string[] = [];
  try {
    for (const file of files) saved.push(await saveImage(file));
    return saved;
  } catch (error) {
    await deleteImages(saved);
    throw error;
  }
}

/** Removes an old image. A file that is already missing is fine. */
export async function deleteImage(relativePath: string | null): Promise<void> {
  if (relativePath) await fs.rm(path.join(UPLOAD_ROOT, relativePath), { force: true });
}

/** Removes multiple images safely. */
export async function deleteImages(relativePaths: Array<string | null | undefined>): Promise<void> {
  const unique = [...new Set(relativePaths.filter((p): p is string => !!p))];
  await Promise.all(unique.map((p) => deleteImage(p)));
}
