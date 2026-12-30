import { z } from 'zod';

const email = z.string({ required_error: 'Email is required' }).trim().toLowerCase().email('Enter a valid email');
const password = z.string({ required_error: 'Password is required' });

export const loginSchema = z.object({ email, password, user_type: z.enum(['ADMIN', 'CUSTOMER']) });

export const registerSchema = z.object({
  name: z.string({ required_error: 'Name is required' }).trim().min(2, 'At least 2 characters').max(100),
  email,
  password: password.min(6, 'At least 6 characters').max(72),
});

/** Empty is allowed (saved as NULL); if typed, it must be valid. */
const optional = (pattern: RegExp, message: string) =>
  z.string().trim().refine((v) => v === '' || pattern.test(v), message).transform((v) => v || null);

export const profileSchema = z.object({
  mobile: optional(/^[6-9]\d{9}$/, 'Enter a 10 digit mobile number'),
  address: z.string().trim().max(300).transform((v) => v || null),
  pincode: optional(/^\d{6}$/, 'Enter a 6 digit pincode'),
});

export type ProfileInput = z.infer<typeof profileSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
