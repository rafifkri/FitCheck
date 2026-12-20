import fs from 'node:fs/promises';
import path from 'node:path';
import { SEEDS_DIR } from '../config/paths.js';
import { pool, withTransaction } from './pool.js';

interface SeedItem {
  ref: string;
  name: string;
  brand: string;
  category: string;
  price: number;
  wearCount: number;
  status: string;
  imageUrl: string;
  colorHex: string;
  colorName: string;
  size: string;
  purchaseDate: string;
  sleeveType?: string;
}

interface SeedFile {
  items: SeedItem[];
  logs: { date: string; itemRefs: string[] }[];
}

async function seed(): Promise<void> {
  const reset = process.argv.includes('--reset');
  const data = JSON.parse(await fs.readFile(path.join(SEEDS_DIR, 'wardrobe.json'), 'utf8')) as SeedFile;

  await withTransaction(async (client) => {
    if (reset) {
      await client.query('TRUNCATE ootd_log_items, ootd_logs, wardrobe_items RESTART IDENTITY CASCADE');
    } else {
      const { rows } = await client.query<{ count: number }>('SELECT COUNT(*) AS count FROM wardrobe_items');
      if (rows[0]!.count > 0) {
        console.log('Tabel wardrobe_items sudah berisi data. Gunakan --reset untuk mengganti dengan data contoh.');
        return;
      }
    }

    const idByRef = new Map<string, { id: string; name: string; price: number }>();

    // created_at dibuat berjarak agar urutan tampilan (terbaru di atas) sama dengan data contoh.
    for (const [index, item] of data.items.entries()) {
      const { rows } = await client.query<{ id: string }>(
        `INSERT INTO wardrobe_items
           (name, brand, category, price, wear_count, status, image_url, color_hex, color_name, size, purchase_date, sleeve_type, created_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12, now() - make_interval(secs => $13))
         RETURNING id`,
        [
          item.name, item.brand, item.category, item.price, item.wearCount, item.status, item.imageUrl,
          item.colorHex, item.colorName, item.size, item.purchaseDate, item.sleeveType ?? null, index,
        ],
      );
      idByRef.set(item.ref, { id: rows[0]!.id, name: item.name, price: item.price });
    }

    for (const log of data.logs) {
      const items = log.itemRefs.map((ref) => idByRef.get(ref)!);
      const total = items.reduce((sum, i) => sum + i.price, 0);
      const { rows } = await client.query<{ id: string }>(
        'INSERT INTO ootd_logs (log_date, total_value) VALUES ($1, $2) RETURNING id',
        [log.date, total],
      );
      for (const item of items) {
        await client.query(
          'INSERT INTO ootd_log_items (log_id, item_id, item_name, item_price) VALUES ($1,$2,$3,$4)',
          [rows[0]!.id, item.id, item.name, item.price],
        );
      }
    }

    console.log(`Seed selesai: ${data.items.length} item dan ${data.logs.length} log OOTD.`);
  });
}

seed()
  .catch((error) => {
    console.error('Seed gagal:', error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
