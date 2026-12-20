import { Router } from 'express';
import { healthRouter } from './modules/health/health.routes.js';
import { itemsRouter } from './modules/items/items.routes.js';
import { ootdRouter } from './modules/ootd/ootd.routes.js';
import { statsRouter } from './modules/stats/stats.routes.js';

export const apiRouter = Router();

apiRouter.use('/health', healthRouter);
apiRouter.use('/items', itemsRouter);
apiRouter.use('/ootd-logs', ootdRouter);
apiRouter.use('/stats', statsRouter);
