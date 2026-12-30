import { z } from 'zod';

const name = z.string({ required_error: 'Name is required' }).trim().min(2, 'At least 2 characters').max(150);
const choose = (label: string) => z.coerce.number({ invalid_type_error: `Choose a ${label}` }).int().positive(`Choose a ${label}`);

/** A number that must be typed. Form data arrives as text, and an empty box must not become 0. */
const number = (label: string, rules: z.ZodNumber) =>
  z.preprocess(
    (value) => (value === undefined || value === '' ? undefined : Number(value)),
    rules.refine(Number.isFinite, `${label} must be a number`),
  );

export const productSchema = z.object({
  name,
  brand_id: choose('brand'),
  category_id: choose('category'),
  price: number('Price', z.number({ required_error: 'Price is required' }).positive('Price must be more than 0').max(99999999)),
  stock: number('Stock', z.number({ required_error: 'Stock is required' }).int('Whole numbers only').min(0, 'Cannot be negative').max(1000000)),
  description: z.string({ required_error: 'Description is required' }).trim().min(1, 'Description is required').max(2000),
  specifications: z.string().trim().max(2000).default(''),
  delivery_info: z.string().trim().max(1000).default(''),
  return_policy: z.string().trim().max(1000).default(''),
  sku: z.string().trim().max(40).optional(),
  status: z.string({ required_error: 'Choose a status' }).min(1, 'Choose a status'),
  version: z.coerce.number().int().positive().optional(), // edit lock
  existing_images: z
    .string()
    .optional()
    .transform((val, ctx) => {
      if (!val) return undefined;
      try {
        const parsed = JSON.parse(val);
        if (Array.isArray(parsed) && parsed.every((x) => typeof x === 'string')) return parsed as string[];
      } catch {
        // invalid JSON handled below
      }
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Invalid existing images' });
      return z.NEVER;
    }),
});

export const skuSchema = z.object({ name, brand_id: choose('brand'), category_id: choose('category') });

export type ProductInput = z.infer<typeof productSchema>;
