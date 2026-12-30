import dotenv from 'dotenv';

dotenv.config({ quiet: true });

function missing(name: string): never {
  throw new Error(`Missing ${name} in backend/.env`);
}

export const config = {
  port: Number(process.env.API_PORT ?? 5001),
  db: {
    host: process.env.DATABASE_HOST ?? 'localhost',
    port: Number(process.env.DATABASE_PORT ?? 5432),
    name: process.env.DATABASE_NAME ?? 'shopnest',
    user: process.env.DATABASE_USER ?? 'postgres',
    password: process.env.DATABASE_PASSWORD ?? '',
    schema: process.env.DATABASE_SCHEMA ?? 'shopnest',
  },
  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET || missing('JWT_ACCESS_SECRET'),
    refreshSecret: process.env.JWT_REFRESH_SECRET || missing('JWT_REFRESH_SECRET'),
    accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN ?? '15m',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN ?? '7d',
  },
  allowedOrigins: (process.env.ALLOWED_ORIGINS ?? 'http://localhost:5174').split(','),
  upload: {
    dir: process.env.UPLOAD_DIR ?? 'uploads',
    maxImageSizeMb: Number(process.env.MAX_IMAGE_SIZE_MB ?? 2),
  },
};
