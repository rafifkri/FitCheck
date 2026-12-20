import { Router } from 'express';
import * as controller from './items.controller.js';

export const itemsRouter = Router();

itemsRouter.get('/', controller.list);
itemsRouter.post('/', controller.create);
itemsRouter.get('/:id', controller.get);
itemsRouter.patch('/:id', controller.update);
itemsRouter.delete('/:id', controller.remove);
