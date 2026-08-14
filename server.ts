import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config();

import { connectDB } from './backend/config/db';
import { seedInitialData } from './backend/seed';
import apiRouter from './backend/routes/index';
import { errorHandler } from './backend/middlewares/error.middleware';

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '127.0.0.1';
const isProd = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();

  // 1. Connect MongoDB and Seed initial data
  await connectDB();
  await seedInitialData();

  // 2. Middlewares
  app.use(
    cors({
      origin: true,
      credentials: true,
    })
  );
  app.use(cookieParser());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // 3. API Routes
  app.use('/api', apiRouter);

  // Health check endpoint
  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // 4. Serve Frontend via Vite dev middleware or static dist
  if (!isProd) {
    console.log('Starting Vite development middleware on single port...');
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
      root: path.resolve(process.cwd(), 'frontend'),
      configFile: path.resolve(process.cwd(), 'frontend/vite.config.ts'),
    });
    app.use(vite.middlewares);
  } else {
    console.log('Serving production static build from frontend/dist...');
    const distPath = path.resolve(process.cwd(), 'frontend/dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // 5. Global Error Handler
  app.use(errorHandler);

  // 6. Listen
  app.listen(PORT, HOST, () => {
    const displayHost = HOST === '0.0.0.0' ? 'localhost' : HOST;
    console.log(`===================================================`);
    console.log(`🚀 App running on http://${displayHost}:${PORT}`);
    console.log(`📦 Backend Layered Architecture (Model -> Service -> Controller -> Route)`);
    console.log(`⚡ Express API endpoint: http://${displayHost}:${PORT}/api`);
    console.log(`===================================================`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start full-stack server:', err);
});
