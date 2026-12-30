import type { Express } from 'express';

// Each folder has a routes.ts and is mounted at /api/<folder name>.
const endpoints = ['auth', 'masterdata', 'roles', 'users', 'brands', 'categories', 'products', 'public', 'orders', 'notifications', 'reviews'];

export async function registerRoutes(app: Express) {
  for (const name of endpoints) {
    const { default: router } = await import(`./${name}/routes.js`);
    app.use(`/api/${name}`, router);
  }
}
