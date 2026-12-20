export type WardrobeCategory = 'Top' | 'Bottom' | 'Footwear' | 'Outer';
export type WardrobeStatus = 'BERSIH' | 'KOTOR' | 'DIPAKAI';
export type SleeveType = 'pendek' | 'panjang' | 'tiga-perempat' | 'tanpa-lengan';
export type AppScreen = 'splash' | 'lemari' | 'ootd' | 'statistik';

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
  date: string; // YYYY-MM-DD
  itemIds: string[];
  itemNames: string[];
  totalValue: number;
}

export interface ColorOption {
  name: string;
  hex: string;
}

export interface WardrobeMetrics {
  totalItems: number;
  totalValue: number;
  averageCpw: number;
  unwornCount: number;
}
