import { pool, type Queryable } from '../../db/pool.js';
import type { SleeveType, WardrobeItem } from '../../types.js';
import type { CreateItemInput, ListItemsQuery, UpdateItemInput } from './items.schema.js';

const COLUMNS = `
  id, name, brand, category, price,
  wear_count AS "wearCount", status,
  image_url AS "imageUrl",
  color_hex AS "colorHex", color_name AS "colorName",
  size, purchase_date AS "purchaseDate",
  sleeve_type AS "sleeveType"`;

type ItemRow = Omit<WardrobeItem, 'sleeveType'> & { sleeveType: SleeveType | null };

function toItem({ sleeveType, ...rest }: ItemRow): WardrobeItem {
  return sleeveType ? { ...rest, sleeveType } : rest;
}

// Kolom yang boleh diubah lewat PATCH (whitelist agar aman dari SQL injection pada nama kolom).
const UPDATABLE_COLUMNS = {
  name: 'name',
  brand: 'brand',
  category: 'category',
  price: 'price',
  status: 'status',
  imageUrl: 'image_url',
  colorHex: 'color_hex',
  colorName: 'color_name',
  size: 'size',
  purchaseDate: 'purchase_date',
} as const;

function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, (ch) => `\\${ch}`);
}

export async function findAll(filters: ListItemsQuery, db: Queryable = pool): Promise<WardrobeItem[]> {
  const conditions: string[] = [];
  const params: unknown[] = [];

  if (filters.category) {
    params.push(filters.category);
    conditions.push(`category = $${params.length}`);
  }
  if (filters.status) {
    params.push(filters.status);
    conditions.push(`status = $${params.length}`);
  }
  if (filters.search) {
    params.push(`%${escapeLike(filters.search)}%`);
    const p = `$${params.length}`;
    conditions.push(`(name ILIKE ${p} OR brand ILIKE ${p} OR color_name ILIKE ${p})`);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const { rows } = await db.query<ItemRow>(
    `SELECT ${COLUMNS} FROM wardrobe_items ${where} ORDER BY created_at DESC, id`,
    params,
  );
  return rows.map(toItem);
}

export async function findById(id: string, db: Queryable = pool): Promise<WardrobeItem | null> {
  const { rows } = await db.query<ItemRow>(`SELECT ${COLUMNS} FROM wardrobe_items WHERE id = $1`, [id]);
  return rows[0] ? toItem(rows[0]) : null;
}

/** Mengunci baris item selama transaksi berjalan (dipakai saat menyimpan log OOTD). */
export async function findByIdsForUpdate(ids: string[], db: Queryable): Promise<WardrobeItem[]> {
  const { rows } = await db.query<ItemRow>(
    `SELECT ${COLUMNS} FROM wardrobe_items WHERE id = ANY($1::uuid[]) ORDER BY id FOR UPDATE`,
    [ids],
  );
  return rows.map(toItem);
}

export async function insert(input: CreateItemInput, db: Queryable = pool): Promise<WardrobeItem> {
  const { rows } = await db.query<ItemRow>(
    `INSERT INTO wardrobe_items
       (name, brand, category, price, status, image_url, color_hex, color_name, size, purchase_date, sleeve_type)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
     RETURNING ${COLUMNS}`,
    [
      input.name,
      input.brand,
      input.category,
      input.price,
      input.status,
      input.imageUrl,
      input.colorHex,
      input.colorName,
      input.size,
      input.purchaseDate,
      input.category === 'Top' ? (input.sleeveType ?? null) : null,
    ],
  );
  return toItem(rows[0]!);
}

export async function update(
  id: string,
  patch: UpdateItemInput,
  db: Queryable = pool,
): Promise<WardrobeItem | null> {
  const sets: string[] = [];
  const params: unknown[] = [];

  for (const [key, column] of Object.entries(UPDATABLE_COLUMNS)) {
    const value = patch[key as keyof UpdateItemInput];
    if (value === undefined) continue;
    params.push(value);
    sets.push(`${column} = $${params.length}`);
  }

  // Lengan hanya relevan untuk kategori Top. Ekspresi SET membaca nilai lama,
  // jadi kategori baru (bila ikut diubah) harus dipertimbangkan secara eksplisit.
  if (patch.category !== undefined && patch.category !== 'Top') {
    sets.push('sleeve_type = NULL');
  } else if (patch.sleeveType !== undefined) {
    params.push(patch.sleeveType);
    sets.push(
      patch.category === 'Top'
        ? `sleeve_type = $${params.length}`
        : `sleeve_type = CASE WHEN category = 'Top' THEN $${params.length}::text ELSE NULL END`,
    );
  }

  params.push(id);
  const { rows } = await db.query<ItemRow>(
    `UPDATE wardrobe_items SET ${sets.join(', ')} WHERE id = $${params.length} RETURNING ${COLUMNS}`,
    params,
  );
  return rows[0] ? toItem(rows[0]) : null;
}

export async function remove(id: string, db: Queryable = pool): Promise<boolean> {
  const { rowCount } = await db.query('DELETE FROM wardrobe_items WHERE id = $1', [id]);
  return (rowCount ?? 0) > 0;
}

export async function markWorn(ids: string[], db: Queryable): Promise<void> {
  await db.query(
    `UPDATE wardrobe_items SET wear_count = wear_count + 1, status = 'DIPAKAI' WHERE id = ANY($1::uuid[])`,
    [ids],
  );
}

export async function decrementWearCount(ids: string[], db: Queryable): Promise<void> {
  if (ids.length === 0) return;
  await db.query(
    `UPDATE wardrobe_items SET wear_count = GREATEST(wear_count - 1, 0) WHERE id = ANY($1::uuid[])`,
    [ids],
  );
}
