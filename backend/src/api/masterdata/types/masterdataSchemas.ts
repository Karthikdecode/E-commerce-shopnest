import { z } from 'zod';

const code = z
  .string({ required_error: 'Required' })
  .trim()
  .toUpperCase()
  .regex(/^[A-Z0-9_]{2,50}$/, 'Use letters, numbers and _ only');

const optional = z.string().trim().max(100).nullish().transform((value) => value || null);

export const masterdataSchema = z.object({
  domain: code,
  key: code,
  display_text: z.string({ required_error: 'Required' }).trim().min(1, 'Required').max(100),
  value: optional,
  color: optional,
  display_order: z.coerce.number().int().min(0).max(9999).default(1),
  is_active: z.boolean().default(true),
});

export type MasterdataInput = z.infer<typeof masterdataSchema>;
