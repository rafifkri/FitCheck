import { useCallback, useEffect, useMemo, useState } from 'react';
import { SEED_OOTD_LOGS, SEED_WARDROBE_ITEMS } from '../data/seedWardrobe';
import { OotdLogEntry, WardrobeItem, WardrobeStatus } from '../types/wardrobe';
import { calculateCpw } from '../utils/formatters';

const ITEMS_STORAGE_KEY = 'fitcheck_wardrobe_items_v1';
const LOGS_STORAGE_KEY = 'fitcheck_ootd_logs_v1';

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as T;
    if (Array.isArray(parsed)) return parsed;
    return fallback;
  } catch {
    return fallback;
  }
}

export function useWardrobeStore() {
  const [items, setItems] = useState<WardrobeItem[]>(() =>
    loadFromStorage<WardrobeItem[]>(ITEMS_STORAGE_KEY, SEED_WARDROBE_ITEMS)
  );
  const [ootdLogs, setOotdLogs] = useState<OotdLogEntry[]>(() =>
    loadFromStorage<OotdLogEntry[]>(LOGS_STORAGE_KEY, SEED_OOTD_LOGS)
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(ITEMS_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore quota errors
    }
  }, [items]);

  useEffect(() => {
    try {
      window.localStorage.setItem(LOGS_STORAGE_KEY, JSON.stringify(ootdLogs));
    } catch {
      // Ignore quota errors
    }
  }, [ootdLogs]);

  const addItem = useCallback((item: Omit<WardrobeItem, 'id' | 'wearCount'>) => {
    const newItem: WardrobeItem = {
      ...item,
      id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      wearCount: 0,
    };
    setItems((prev) => [newItem, ...prev]);
    return newItem;
  }, []);

  const updateItemStatus = useCallback((id: string, status: WardrobeStatus) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status } : item))
    );
  }, []);

  const cycleItemStatus = useCallback((id: string) => {
    const order: WardrobeStatus[] = ['BERSIH', 'DIPAKAI', 'KOTOR'];
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextIdx = (order.indexOf(item.status) + 1) % order.length;
        return { ...item, status: order[nextIdx] };
      })
    );
  }, []);

  const deleteItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const saveOotdLog = useCallback(
    (date: string, selectedItemIds: string[]) => {
      if (selectedItemIds.length === 0) return null;
      const selectedSet = new Set(selectedItemIds);
      const selectedItems = items.filter((it) => selectedSet.has(it.id));
      if (selectedItems.length === 0) return null;

      const totalValue = selectedItems.reduce((sum, it) => sum + it.price, 0);
      const entry: OotdLogEntry = {
        id: `log-${Date.now()}`,
        date,
        itemIds: selectedItems.map((it) => it.id),
        itemNames: selectedItems.map((it) => it.name),
        totalValue,
      };

      setItems((prev) =>
        prev.map((item) =>
          selectedSet.has(item.id)
            ? { ...item, wearCount: item.wearCount + 1, status: 'DIPAKAI' }
            : item
        )
      );

      setOotdLogs((prev) => [entry, ...prev]);
      return entry;
    },
    [items]
  );

  const deleteOotdLog = useCallback((logId: string) => {
    setOotdLogs((prev) => prev.filter((l) => l.id !== logId));
  }, []);

  const metrics = useMemo(() => {
    const totalItems = items.length;
    const totalValue = items.reduce((sum, it) => sum + it.price, 0);
    const wornCpws = items
      .map((it) => calculateCpw(it.price, it.wearCount))
      .filter((cpw): cpw is number => cpw !== null);
    const averageCpw =
      wornCpws.length > 0
        ? Math.round(wornCpws.reduce((s, c) => s + c, 0) / wornCpws.length)
        : 0;
    const unwornCount = items.filter((it) => it.wearCount === 0).length;

    return {
      totalItems,
      totalValue,
      averageCpw,
      unwornCount,
    };
  }, [items]);

  return {
    items,
    ootdLogs,
    metrics,
    addItem,
    updateItemStatus,
    cycleItemStatus,
    deleteItem,
    saveOotdLog,
    deleteOotdLog,
  };
}
