import { z } from 'zod';

export const reviewSchema = z.object({
  product_id: z.number().int().positive(),
  rating: z.number({ invalid_type_error: 'Choose a rating' }).int().min(1, 'Choose a rating').max(5),
  comment: z.string().trim().min(2, 'Write a few words').max(500),
});

export type ReviewInput = z.infer<typeof reviewSchema>;
