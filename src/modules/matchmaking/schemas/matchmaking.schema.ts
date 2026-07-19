// src/modules/matchmaking/schemas/matchmaking.schema.ts

import { z } from 'zod';
import { ARENA_VALUES } from '../types/matchmaking.types';

export const joinQueueSchema = z.object({
  body: z.object({
    arena: z.enum(ARENA_VALUES, {
      errorMap: () => ({
        message: `arena must be one of: ${ARENA_VALUES.join(', ')}`,
      }),
    }),
  }),
});

export type JoinQueueBody = z.infer<typeof joinQueueSchema>['body'];