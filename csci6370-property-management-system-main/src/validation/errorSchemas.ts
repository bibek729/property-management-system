import { z } from 'zod';

export const pgErrorSchema = z.object({
  code:   z.string(),           // Postgres error code, e.g. '23505'
  detail: z.string().optional(),// Optional detail message
});
