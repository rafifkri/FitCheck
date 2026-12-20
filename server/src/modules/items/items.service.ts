import { AppError } from '../../utils/app-error.js';
import type { WardrobeItem } from '../../types.js';
import * as repo from './items.repository.js';
import type { CreateItemInput, ListItemsQuery, UpdateItemInput } from './items.schema.js';

export function listItems(filters: ListItemsQuery): Promise<WardrobeItem[]> {
  return repo.findAll(filters);
}

export async function getItem(id: string): Promise<WardrobeItem> {
  const item = await repo.findById(id);
  if (!item) throw AppError.notFound('Item tidak ditemukan');
  return item;
}

export function createItem(input: CreateItemInput): Promise<WardrobeItem> {
  return repo.insert(input);
}

export async function updateItem(id: string, patch: UpdateItemInput): Promise<WardrobeItem> {
  const item = await repo.update(id, patch);
  if (!item) throw AppError.notFound('Item tidak ditemukan');
  return item;
}

export async function deleteItem(id: string): Promise<void> {
  const deleted = await repo.remove(id);
  if (!deleted) throw AppError.notFound('Item tidak ditemukan');
}
