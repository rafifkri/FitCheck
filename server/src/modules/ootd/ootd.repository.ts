import { pool, type Queryable } from '../../db/pool.js';
import type { OotdLogEntry, WardrobeItem } from '../../types.js';

const SELECT_LOGS = `
  SELECT
    l.id,
    l.log_date AS date,
    l.total_value AS "totalValue",
    COALESCE(array_agg(li.item_id::text ORDER BY li.id) FILTER (WHERE li.item_id IS NOT NULL), '{}') AS "itemIds",
    COALESCE(array_agg(li.item_name ORDER BY li.id) FILTER (WHERE li.id IS NOT NULL), '{}') AS "itemNames"
  FROM ootd_logs l
  LEFT JOIN ootd_log_items li ON li.log_id = l.id`;

const GROUP_ORDER = 'GROUP BY l.id ORDER BY l.log_date DESC, l.created_at DESC';

export async function findAll(db: Queryable = pool): Promise<OotdLogEntry[]> {
  const { rows } = await db.query<OotdLogEntry>(`${SELECT_LOGS} ${GROUP_ORDER}`);
  return rows;
}

export async function findById(id: string, db: Queryable = pool): Promise<OotdLogEntry | null> {
  const { rows } = await db.query<OotdLogEntry>(`${SELECT_LOGS} WHERE l.id = $1 ${GROUP_ORDER}`, [id]);
  return rows[0] ?? null;
}

export async function insert(
  date: string,
  items: WardrobeItem[],
  db: Queryable,
): Promise<string> {
  const totalValue = items.reduce((sum, item) => sum + item.price, 0);
  const { rows } = await db.query<{ id: string }>(
    'INSERT INTO ootd_logs (log_date, total_value) VALUES ($1, $2) RETURNING id',
    [date, totalValue],
  );
  const logId = rows[0]!.id;

  await db.query(
    `INSERT INTO ootd_log_items (log_id, item_id, item_name, item_price)
     SELECT $1, t.item_id, t.item_name, t.item_price
     FROM unnest($2::uuid[], $3::text[], $4::int[]) WITH ORDINALITY AS t(item_id, item_name, item_price, ord)
     ORDER BY t.ord`,
    [logId, items.map((i) => i.id), items.map((i) => i.name), items.map((i) => i.price)],
  );
  return logId;
}

/** ID item (yang masih ada) pada sebuah log. */
export async function findItemIds(logId: string, db: Queryable): Promise<string[]> {
  const { rows } = await db.query<{ item_id: string }>(
    'SELECT item_id FROM ootd_log_items WHERE log_id = $1 AND item_id IS NOT NULL',
    [logId],
  );
  return rows.map((r) => r.item_id);
}

export async function remove(id: string, db: Queryable): Promise<boolean> {
  const { rowCount } = await db.query('DELETE FROM ootd_logs WHERE id = $1', [id]);
  return (rowCount ?? 0) > 0;
}
