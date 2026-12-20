// Bentuk data yang dikirim API. Sengaja sama dengan tipe di client/src/types/wardrobe.ts.

export const CATEGORIES = ['Top', 'Bottom', 'Footwear', 'Outer'] as const;
export const STATUSES = ['BERSIH', 'KOTOR', 'DIPAKAI'] as const;
export const SLEEVE_TYPES = ['pendek', 'panjang', 'tiga-perempat', 'tanpa-lengan'] as const;

export type WardrobeCategory = (typeof CATEGORIES)[number];
export type WardrobeStatus = (typeof STATUSES)[number];
export type SleeveType = (typeof SLEEVE_TYPES)[number];

export interface WardrobeItem {
  id: string;
  name: string;
  brand: string;
  category: WardrobeCategory;
  price: number;
  wearCount: number;
  status: WardrobeStatus;
  imageUrl: string;
  colorHex: string;
  colorName: string;
  size: string;
  purchaseDate: string;
  sleeveType?: SleeveType;
}

export interface OotdLogEntry {
  id: string;
  date: string;
  itemIds: string[];
  itemNames: string[];
  totalValue: number;
}

export interface WardrobeMetrics {
  totalItems: number;
  totalValue: number;
  averageCpw: number;
  unwornCount: number;
}
