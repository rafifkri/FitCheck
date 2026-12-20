import fs from 'node:fs/promises';
import path from 'node:path';
import { MIGRATIONS_DIR } from '../config/paths.js';
import { pool, withTransaction } from './pool.js';

async function migrate(): Promise<void> {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      filename   text PRIMARY KEY,
      applied_at timestamptz NOT NULL DEFAULT now()
    )
  `);

  const applied = new Set(
    (await pool.query<{ filename: string }>('SELECT filename FROM schema_migrations')).rows.map(
      (r) => r.filename,
    ),
  );

  const files = (await fs.readdir(MIGRATIONS_DIR)).filter((f) => f.endsWith('.sql')).sort();
  let count = 0;

  for (const file of files) {
    if (applied.has(file)) continue;
    const sql = await fs.readFile(path.join(MIGRATIONS_DIR, file), 'utf8');
    await withTransaction(async (client) => {
      await client.query(sql);
      await client.query('INSERT INTO schema_migrations (filename) VALUES ($1)', [file]);
    });
    console.log(`Migrasi diterapkan: ${file}`);
    count += 1;
  }

  console.log(count === 0 ? 'Database sudah up to date.' : `Selesai: ${count} migrasi diterapkan.`);
}

migrate()
  .catch((error) => {
    console.error('Migrasi gagal:', error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
