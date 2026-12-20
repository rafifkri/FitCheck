import type { Request, Response } from 'express';
import {
  createItemSchema,
  idParamSchema,
  listItemsQuerySchema,
  updateItemSchema,
} from './items.schema.js';
import * as service from './items.service.js';

export async function list(req: Request, res: Response) {
  const filters = listItemsQuerySchema.parse(req.query);
  res.json({ data: await service.listItems(filters) });
}

export async function get(req: Request, res: Response) {
  const { id } = idParamSchema.parse(req.params);
  res.json({ data: await service.getItem(id) });
}

export async function create(req: Request, res: Response) {
  const input = createItemSchema.parse(req.body);
  res.status(201).json({ data: await service.createItem(input) });
}

export async function update(req: Request, res: Response) {
  const { id } = idParamSchema.parse(req.params);
  const patch = updateItemSchema.parse(req.body);
  res.json({ data: await service.updateItem(id, patch) });
}

export async function remove(req: Request, res: Response) {
  const { id } = idParamSchema.parse(req.params);
  await service.deleteItem(id);
  res.status(204).end();
}
