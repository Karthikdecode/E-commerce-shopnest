import { AppError } from '../error.js';

/** "/products/12" -> 12. Anything that is not a positive whole number is rejected. */
export function parseId(value: unknown): number {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1 || id > 2147483647) throw new AppError(400, 'Invalid id');
  return id;
}
