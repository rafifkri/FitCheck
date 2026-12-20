import { Router } from 'express';
import * as repo from './stats.repository.js';

export const statsRouter = Router();

// CPW (Cost Per Wear) = harga / jumlah pemakaian. averageCpw adalah rata-rata CPW item yang sudah dipakai.
statsRouter.get('/', async (_req, res) => {
  res.json({ data: await repo.getMetrics() });
});
