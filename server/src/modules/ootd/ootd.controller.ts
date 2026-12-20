import type { Request, Response } from 'express';
import { createLogSchema, idParamSchema } from './ootd.schema.js';
import * as service from './ootd.service.js';

export async function list(_req: Request, res: Response) {
  res.json({ data: await service.listLogs() });
}

export async function create(req: Request, res: Response) {
  const input = createLogSchema.parse(req.body);
  res.status(201).json({ data: await service.createLog(input) });
}

export async function remove(req: Request, res: Response) {
  const { id } = idParamSchema.parse(req.params);
  await service.deleteLog(id);
  res.status(204).end();
}
