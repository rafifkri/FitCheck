import { z } from 'zod';
import { idParamSchema, isoDateSchema } from '../items/items.schema.js';

export { idParamSchema };

export const createLogSchema = z.object({
  date: isoDateSchema,
  itemIds: z
    .array(idParamSchema.shape.id)
    .min(1, 'Pilih minimal satu item')
    .max(50, 'Maksimal 50 item per log'),
});

export type CreateLogInput = z.infer<typeof createLogSchema>;
