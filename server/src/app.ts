import fs from 'node:fs';
import path from 'node:path';
import cors from 'cors';
import express from 'express';
import { rateLimit } from 'express-rate-limit';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env.js';
import { CLIENT_DIST } from './config/paths.js';
import { errorHandler, notFoundHandler } from './middleware/error-handler.js';
import { apiRouter } from './routes.js';

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
          fontSrc: ["'self'", 'https://fonts.gstatic.com'],
          // Foto item bisa berupa URL eksternal atau data URL hasil unggahan.
          imgSrc: ["'self'", 'data:', 'https:'],
          connectSrc: ["'self'"],
          // Dimatikan agar akses http (mis. localhost atau di belakang reverse proxy) tidak dipaksa ke https.
          upgradeInsecureRequests: null,
        },
      },
    }),
  );
  app.use(cors({ origin: env.corsOrigins }));
  app.use(morgan(env.isProduction ? 'combined' : 'dev'));
  // Batas besar karena foto item dikirim sebagai data URL (sudah dikompres di browser).
  app.use(express.json({ limit: '4mb' }));

  app.use(
    '/api',
    rateLimit({
      windowMs: 15 * 60 * 1000,
      limit: 600,
      standardHeaders: 'draft-7',
      legacyHeaders: false,
      message: { error: { code: 'RATE_LIMITED', message: 'Terlalu banyak request, coba lagi nanti' } },
    }),
    apiRouter,
    notFoundHandler,
  );

  // Pada production, server yang sama menyajikan hasil build frontend.
  const indexHtml = path.join(CLIENT_DIST, 'index.html');
  if (env.isProduction && fs.existsSync(indexHtml)) {
    app.use(express.static(CLIENT_DIST, { index: false, maxAge: '1h' }));
    app.use((req, res, next) => {
      if (req.method !== 'GET') return next();
      res.sendFile(indexHtml);
    });
  }

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
