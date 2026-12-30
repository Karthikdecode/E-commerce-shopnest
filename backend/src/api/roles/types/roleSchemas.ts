import { z } from 'zod';

export const rolePermissionsSchema = z.object({ permissions: z.array(z.string().min(1).max(100)).max(200) });
