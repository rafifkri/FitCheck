import { pool } from '../../db/pool.js';
import type { WardrobeMetrics } from '../../types.js';

export async function getMetrics(): Promise<WardrobeMetrics> {
  const { rows } = await pool.query<WardrobeMetrics>(`
    SELECT
      COUNT(*)::int                                            AS "totalItems",
      COALESCE(SUM(price), 0)::int                             AS "totalValue",
      COALESCE(ROUND(AVG(ROUND(price::numeric / wear_count)) FILTER (WHERE wear_count > 0)), 0)::int
                                                               AS "averageCpw",
      COUNT(*) FILTER (WHERE wear_count = 0)::int              AS "unwornCount"
    FROM wardrobe_items
  `);
  return rows[0]!;
}
