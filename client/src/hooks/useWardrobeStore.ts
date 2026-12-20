import { useCallback, useEffect, useState } from 'react';
import { api, NewItemPayload } from '../lib/api';
import { OotdLogEntry, WardrobeItem, WardrobeMetrics, WardrobeStatus } from '../types/wardrobe';

const EMPTY_METRICS: WardrobeMetrics = { totalItems: 0, totalValue: 0, averageCpw: 0, unwornCount: 0 };
const STATUS_CYCLE: WardrobeStatus[] = ['BERSIH', 'DIPAKAI', 'KOTOR'];

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : 'Terjadi kesalahan tak terduga.';
}

export function useWardrobeStore() {
  const [items, setItems] = useState<WardrobeItem[]>([]);
  const [ootdLogs, setOotdLogs] = useState<OotdLogEntry[]>([]);
  const [metrics, setMetrics] = useState<WardrobeMetrics>(EMPTY_METRICS);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const [loadedItems, loadedLogs, loadedMetrics] = await Promise.all([
        api.listItems(),
        api.listLogs(),
        api.getStats(),
      ]);
      setItems(loadedItems);
      setOotdLogs(loadedLogs);
      setMetrics(loadedMetrics);
    } catch (error) {
      setLoadError(messageOf(error));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const refreshMetrics = useCallback(async () => {
    try {
      setMetrics(await api.getStats());
    } catch (error) {
      setSyncError(messageOf(error));
    }
  }, []);

  const refreshLogs = useCallback(async () => {
    try {
      setOotdLogs(await api.listLogs());
    } catch (error) {
      setSyncError(messageOf(error));
    }
  }, []);

  // Aksi yang melempar error (addItem, saveOotdLog) dibiarkan sampai ke form agar pesannya tampil di sana.
  const addItem = useCallback(
    async (payload: NewItemPayload) => {
      const created = await api.createItem(payload);
      setItems((prev) => [created, ...prev]);
      void refreshMetrics();
      return created;
    },
    [refreshMetrics],
  );

  // Pembaruan status dibuat optimistis agar terasa instan, lalu dikembalikan bila server menolak.
  const updateItemStatus = useCallback(async (id: string, status: WardrobeStatus) => {
    let previous: WardrobeStatus | undefined;
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        previous = item.status;
        return { ...item, status };
      }),
    );
    try {
      await api.updateItemStatus(id, status);
    } catch (error) {
      if (previous) {
        const rollback = previous;
        setItems((prev) => prev.map((item) => (item.id === id ? { ...item, status: rollback } : item)));
      }
      setSyncError(messageOf(error));
    }
  }, []);

  const cycleItemStatus = useCallback(
    (id: string) => {
      const current = items.find((item) => item.id === id);
      if (!current) return;
      const next = STATUS_CYCLE[(STATUS_CYCLE.indexOf(current.status) + 1) % STATUS_CYCLE.length];
      void updateItemStatus(id, next);
    },
    [items, updateItemStatus],
  );

  const deleteItem = useCallback(
    async (id: string) => {
      try {
        await api.deleteItem(id);
        setItems((prev) => prev.filter((item) => item.id !== id));
        void refreshMetrics();
        void refreshLogs();
      } catch (error) {
        setSyncError(messageOf(error));
      }
    },
    [refreshMetrics, refreshLogs],
  );

  const saveOotdLog = useCallback(
    async (date: string, selectedItemIds: string[]) => {
      if (selectedItemIds.length === 0) return null;
      const entry = await api.createLog(date, selectedItemIds);
      // Server menambah wearCount dan menandai item DIPAKAI; cerminkan di state tanpa mengunduh ulang semua foto.
      const worn = new Set(entry.itemIds);
      setItems((prev) =>
        prev.map((item) =>
          worn.has(item.id) ? { ...item, wearCount: item.wearCount + 1, status: 'DIPAKAI' } : item,
        ),
      );
      setOotdLogs((prev) => [entry, ...prev]);
      void refreshMetrics();
      return entry;
    },
    [refreshMetrics],
  );

  const deleteOotdLog = useCallback(
    async (logId: string) => {
      const target = ootdLogs.find((log) => log.id === logId);
      try {
        await api.deleteLog(logId);
        setOotdLogs((prev) => prev.filter((log) => log.id !== logId));
        if (target) {
          const affected = new Set(target.itemIds);
          setItems((prev) =>
            prev.map((item) =>
              affected.has(item.id) ? { ...item, wearCount: Math.max(0, item.wearCount - 1) } : item,
            ),
          );
        }
        void refreshMetrics();
      } catch (error) {
        setSyncError(messageOf(error));
      }
    },
    [ootdLogs, refreshMetrics],
  );

  return {
    items,
    ootdLogs,
    metrics,
    isLoading,
    loadError,
    syncError,
    clearSyncError: () => setSyncError(null),
    reload: load,
    addItem,
    updateItemStatus,
    cycleItemStatus,
    deleteItem,
    saveOotdLog,
    deleteOotdLog,
  };
}
