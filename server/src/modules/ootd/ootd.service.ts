import { withTransaction } from '../../db/pool.js';
import { AppError } from '../../utils/app-error.js';
import type { OotdLogEntry } from '../../types.js';
import * as itemsRepo from '../items/items.repository.js';
import * as repo from './ootd.repository.js';
import type { CreateLogInput } from './ootd.schema.js';

export function listLogs(): Promise<OotdLogEntry[]> {
  return repo.findAll();
}

/**
 * Menyimpan log OOTD: mencatat log, menambah wear count tiap item, dan menandainya DIPAKAI.
 * Semua langkah berjalan dalam satu transaksi.
 */
export async function createLog({ date, itemIds }: CreateLogInput): Promise<OotdLogEntry> {
  const uniqueIds = [...new Set(itemIds)];

  return withTransaction(async (client) => {
    const found = await itemsRepo.findByIdsForUpdate(uniqueIds, client);
    if (found.length !== uniqueIds.length) {
      const foundIds = new Set(found.map((i) => i.id));
      const missingIds = uniqueIds.filter((id) => !foundIds.has(id));
      throw AppError.notFound('Sebagian item tidak ditemukan', { missingIds });
    }

    // Pertahankan urutan sesuai pilihan pengguna.
    const byId = new Map(found.map((i) => [i.id, i]));
    const ordered = uniqueIds.map((id) => byId.get(id)!);

    const logId = await repo.insert(date, ordered, client);
    await itemsRepo.markWorn(uniqueIds, client);

    return (await repo.findById(logId, client))!;
  });
}

/** Menghapus log dan mengembalikan wear count item yang terkait. */
export async function deleteLog(id: string): Promise<void> {
  await withTransaction(async (client) => {
    const itemIds = await repo.findItemIds(id, client);
    const deleted = await repo.remove(id, client);
    if (!deleted) throw AppError.notFound('Log OOTD tidak ditemukan');
    await itemsRepo.decrementWearCount(itemIds, client);
  });
}
