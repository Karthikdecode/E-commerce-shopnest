import { z } from 'zod';

export const brandSchema = z.object({
  name: z.string({ required_error: 'Name is required' }).trim().min(2, 'At least 2 characters').max(100),
});
