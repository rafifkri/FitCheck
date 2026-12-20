import { createApp } from './app.js';
import { env } from './config/env.js';
import { pool } from './db/pool.js';

async function main() {
  // Gagal cepat bila database tidak dapat dijangkau.
  await pool.query('SELECT 1');

  const app = createApp();
  const server = app.listen(env.PORT, () => {
    console.log(`FitCheck API berjalan di http://localhost:${env.PORT} (${env.NODE_ENV})`);
  });

  const shutdown = (signal: string) => {
    console.log(`${signal} diterima, menutup server...`);
    server.close(async () => {
      await pool.end();
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10_000).unref();
  };
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

main().catch((error) => {
  console.error('Gagal menjalankan server:', error instanceof Error ? error.message : error);
  process.exit(1);
});
