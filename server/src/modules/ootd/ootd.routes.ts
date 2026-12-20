import { Router } from 'express';
import * as controller from './ootd.controller.js';

export const ootdRouter = Router();

ootdRouter.get('/', controller.list);
ootdRouter.post('/', controller.create);
ootdRouter.delete('/:id', controller.remove);
