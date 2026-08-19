import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import path from 'path';
import dotenv from 'dotenv';
import http from 'http';

dotenv.config();

import { connectDB } from './backend/config/db';
import { seedInitialData } from './backend/seed';
import apiRouter from './backend/routes/index';
import { errorHandler } from './backend/middlewares/error.middleware';

// Port 3000 is required by the infrastructure proxy (never override or read from env)
const PORT = 3000;
const isProd = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();
  const server = http.createServer(app);

  // 1. Health check endpoint for Cloud Run and monitoring
  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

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

  // 4. Start listening on port 3000 IMMEDIATELY so health probes & dev server checks pass instantly
  await new Promise<void>((resolve) => {
    server.listen(PORT, '0.0.0.0', () => {
      console.log(`===================================================`);
      console.log(`🚀 App running on http://localhost:${PORT}`);
      console.log(`📦 Backend Layered Architecture (Model -> Service -> Controller -> Route)`);
      console.log(`⚡ Express API endpoint: http://localhost:${PORT}/api`);
      console.log(`===================================================`);
      resolve();
    });
  });

  // 5. Serve Frontend via Vite dev middleware or static dist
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
    app.use((_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // 6. Global Error Handler
  app.use(errorHandler);

  // 7. Initialize Database and Seed data in background (non-blocking)
  connectDB()
    .then(() => seedInitialData())
    .catch((err) => {
      console.warn('Background database initialization warning:', err);
    });
}

startServer().catch((err) => {
  console.error('Failed to start full-stack server:', err);
});
