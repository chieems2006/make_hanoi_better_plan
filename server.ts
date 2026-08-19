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

const PREFERRED_PORT = 3000;
let activePort = PREFERRED_PORT;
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
  await new Promise<void>((resolve, reject) => {
    const tryListen = (port: number) => {
      const handleError = (error: NodeJS.ErrnoException) => {
        server.removeListener('error', handleError);
        if (error.code === 'EADDRINUSE' && port < PREFERRED_PORT + 10) {
          tryListen(port + 1);
          return;
        }
        reject(error);
      };

      server.once('error', handleError);
      server.listen(port, '0.0.0.0', () => {
        activePort = port;
        server.removeListener('error', handleError);
        console.log(`===================================================`);
        console.log(`🚀 App running on http://localhost:${activePort}`);
        console.log(`📦 Backend Layered Architecture (Model -> Service -> Controller -> Route)`);
        console.log(`⚡ Express API endpoint: http://localhost:${activePort}/api`);
        console.log(`===================================================`);
        resolve();
      });
    };

    tryListen(PREFERRED_PORT);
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
