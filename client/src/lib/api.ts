import {
  OotdLogEntry,
  WardrobeItem,
  WardrobeMetrics,
  WardrobeStatus,
} from '../types/wardrobe';

// Default memakai proxy Vite (/api). Isi VITE_API_URL bila API berada di domain lain.
const BASE_URL: string = import.meta.env.VITE_API_URL ?? '/api';

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      ...init,
      headers: { 'Content-Type': 'application/json', ...init.headers },
    });
  } catch {
    throw new ApiError(0, 'NETWORK_ERROR', 'Tidak dapat terhubung ke server. Pastikan backend sedang berjalan.');
  }

  if (response.status === 204) return undefined as T;

  const body = await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiError(
      response.status,
      body?.error?.code ?? 'UNKNOWN_ERROR',
      body?.error?.message ?? `Permintaan gagal (${response.status})`,
    );
  }
  return body.data as T;
}

export type NewItemPayload = Omit<WardrobeItem, 'id' | 'wearCount'>;

export const api = {
  listItems: () => request<WardrobeItem[]>('/items'),
  createItem: (item: NewItemPayload) =>
    request<WardrobeItem>('/items', { method: 'POST', body: JSON.stringify(item) }),
  updateItemStatus: (id: string, status: WardrobeStatus) =>
    request<WardrobeItem>(`/items/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  deleteItem: (id: string) => request<void>(`/items/${id}`, { method: 'DELETE' }),

  listLogs: () => request<OotdLogEntry[]>('/ootd-logs'),
  createLog: (date: string, itemIds: string[]) =>
    request<OotdLogEntry>('/ootd-logs', { method: 'POST', body: JSON.stringify({ date, itemIds }) }),
  deleteLog: (id: string) => request<void>(`/ootd-logs/${id}`, { method: 'DELETE' }),

  getStats: () => request<WardrobeMetrics>('/stats'),
};
