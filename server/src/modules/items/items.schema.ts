import { z } from 'zod';
import { CATEGORIES, SLEEVE_TYPES, STATUSES } from '../../types.js';

export const idParamSchema = z.object({
  id: z.string().regex(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i, 'ID tidak valid'),
});

export const isoDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Format tanggal harus YYYY-MM-DD')
  .refine((value) => {
    const date = new Date(`${value}T00:00:00Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
  }, 'Tanggal tidak valid');

// Foto boleh berupa URL http(s) atau data URL hasil kompresi dari browser.
const imageUrlSchema = z
  .string()
  .max(3_000_000, 'Ukuran foto terlalu besar')
  .refine(
    (v) => v === '' || /^https?:\/\//i.test(v) || /^data:image\/(png|jpe?g|webp|gif);base64,/i.test(v),
    'Foto harus berupa URL http(s) atau data URL gambar',
  );

const itemFields = z.object({
  name: z.string().trim().min(1, 'Nama item wajib diisi').max(120, 'Nama maksimal 120 karakter'),
  brand: z.string().trim().min(1, 'Brand wajib diisi').max(80, 'Brand maksimal 80 karakter'),
  category: z.enum(CATEGORIES, { error: 'Kategori harus Top, Bottom, Footwear, atau Outer' }),
  price: z.number().int('Harga harus bilangan bulat').min(0, 'Harga tidak boleh negatif').max(1_000_000_000),
  status: z.enum(STATUSES, { error: 'Status harus BERSIH, KOTOR, atau DIPAKAI' }),
  imageUrl: imageUrlSchema,
  colorHex: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Warna harus berformat #RRGGBB'),
  colorName: z.string().trim().min(1, 'Nama warna wajib diisi').max(40),
  size: z.string().trim().min(1, 'Ukuran wajib diisi').max(20),
  purchaseDate: isoDateSchema,
  sleeveType: z.enum(SLEEVE_TYPES, { error: 'Tipe lengan tidak valid' }),
});

export const createItemSchema = itemFields.extend({
  status: itemFields.shape.status.default('BERSIH'),
  imageUrl: itemFields.shape.imageUrl.default(''),
  sleeveType: itemFields.shape.sleeveType.optional(),
});

export const updateItemSchema = itemFields
  .extend({ sleeveType: itemFields.shape.sleeveType.nullable() })
  .partial()
  .refine((value) => Object.keys(value).length > 0, 'Minimal satu field harus diubah');

export const listItemsQuerySchema = z.object({
  category: itemFields.shape.category.optional(),
  status: itemFields.shape.status.optional(),
  search: z.string().trim().max(100).optional(),
});

export type CreateItemInput = z.infer<typeof createItemSchema>;
export type UpdateItemInput = z.infer<typeof updateItemSchema>;
export type ListItemsQuery = z.infer<typeof listItemsQuerySchema>;
