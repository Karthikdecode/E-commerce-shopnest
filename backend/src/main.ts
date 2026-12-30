import cors from 'cors';
import express from 'express';
import fs from 'node:fs';
import { config } from './config/index.js';
import { pool } from './config/postgresDbPool.js';
import { ApiResponse } from './api/common/apiResponse.js';
import { errorHandler, notFound } from './api/common/errorHandler.js';
import { registerRoutes } from './api/registerRoutes.js';
import { UPLOAD_ROOT } from './middleware/upload.js';

async function start() {
  await pool.query('SELECT 1'); // stop immediately if the database is not reachable

  const app = express();
  app.use(cors({ origin: config.allowedOrigins }));
  app.use(express.json());

  // Uploaded images: http://localhost:5001/uploads/products/<file>
  fs.mkdirSync(UPLOAD_ROOT, { recursive: true });
  app.use('/uploads', express.static(UPLOAD_ROOT));

  app.get('/api/health', (_req, res) => ApiResponse.success(res, null, 'API is running'));

  await registerRoutes(app);

  app.use(notFound);
  app.use(errorHandler); // always last

  app.listen(config.port, () => console.log(`ShopNest API running on http://localhost:${config.port}`));
}

start().catch((error) => {
  console.error('API failed to start:', error.message);
  process.exit(1);
});
