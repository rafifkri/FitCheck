import type { ErrorRequestHandler, RequestHandler } from 'express';
import { ZodError } from 'zod';
import { env } from '../config/env.js';
import { AppError } from '../utils/app-error.js';

interface ErrorBody {
  error: { code: string; message: string; details?: unknown };
}

export const notFoundHandler: RequestHandler = (req, res) => {
  const body: ErrorBody = {
    error: { code: 'NOT_FOUND', message: `Rute ${req.method} ${req.originalUrl} tidak ditemukan` },
  };
  res.status(404).json(body);
};

// Express mengenali error handler dari jumlah argumennya (4), jadi `_next` wajib ada.
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof ZodError) {
    const body: ErrorBody = {
      error: {
        code: 'VALIDATION_ERROR',
        message: err.issues[0]?.message ?? 'Data tidak valid',
        details: err.issues.map((i) => ({ field: i.path.join('.'), message: i.message })),
      },
    };
    return void res.status(400).json(body);
  }

  if (err instanceof AppError) {
    const body: ErrorBody = { error: { code: err.code, message: err.message, details: err.details } };
    return void res.status(err.status).json(body);
  }

  // Error dari body parser (JSON rusak, payload terlalu besar).
  if (typeof err?.status === 'number' && err.status >= 400 && err.status < 500) {
    const code = err.type === 'entity.too.large' ? 'PAYLOAD_TOO_LARGE' : 'BAD_REQUEST';
    const message =
      err.type === 'entity.too.large'
        ? 'Ukuran data terlalu besar'
        : err.type === 'entity.parse.failed'
          ? 'Body request bukan JSON yang valid'
          : 'Request tidak valid';
    return void res.status(err.status).json({ error: { code, message } } satisfies ErrorBody);
  }

  // Pelanggaran constraint PostgreSQL.
  if (err?.code === '23503') {
    return void res.status(409).json({
      error: { code: 'CONFLICT', message: 'Data masih terhubung dengan data lain' },
    } satisfies ErrorBody);
  }

  console.error(err);
  const body: ErrorBody = {
    error: {
      code: 'INTERNAL_ERROR',
      message: env.isProduction ? 'Terjadi kesalahan pada server' : String(err?.message ?? err),
    },
  };
  res.status(500).json(body);
};
