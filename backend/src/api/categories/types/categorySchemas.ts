import { z } from 'zod';

export const categorySchema = z.object({
  name: z.string({ required_error: 'Name is required' }).trim().min(2, 'At least 2 characters').max(100),
  // empty = main category
  parent_id: z.coerce.number().int().positive().nullish().transform((value) => value ?? null),
});

export type CategoryInput = z.infer<typeof categorySchema>;
