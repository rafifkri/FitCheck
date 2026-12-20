import pg from 'pg';
import { env } from '../config/env.js';

// DATE dikembalikan sebagai string 'YYYY-MM-DD' (bukan objek Date) agar bebas masalah zona waktu.
pg.types.setTypeParser(pg.types.builtins.DATE, (value) => value);
// COUNT/SUM bertipe BIGINT dikembalikan sebagai number.
pg.types.setTypeParser(pg.types.builtins.INT8, (value) => Number(value));
pg.types.setTypeParser(pg.types.builtins.NUMERIC, (value) => Number(value));

export const pool = new pg.Pool({
  connectionString: env.DATABASE_URL,
  ssl: env.DATABASE_SSL ? { rejectUnauthorized: false } : undefined,
  max: 10,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 10_000,
});

pool.on('error', (err) => {
  console.error('Kesalahan tak terduga pada koneksi database:', err.message);
});

/** Objek yang bisa menjalankan query: pool biasa atau client di dalam transaksi. */
export type Queryable = Pick<pg.Pool, 'query'>;

export async function withTransaction<T>(work: (client: pg.PoolClient) => Promise<T>): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await work(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK').catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
}
