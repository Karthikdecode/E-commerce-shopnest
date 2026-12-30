import { z } from 'zod';
import { registerSchema } from '../../auth/types/authSchemas.js';

export const userSchema = registerSchema.extend({
  role_id: z.coerce.number({ invalid_type_error: 'Choose a role' }).int().positive('Choose a role'),
});

export const activeSchema = z.object({ is_active: z.boolean() });

export type UserInput = z.infer<typeof userSchema>;
