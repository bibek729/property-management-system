import type { Request, Response, NextFunction, RequestHandler } from 'express';
import { ZodSchema, ZodError } from 'zod';
import { pgErrorSchema } from '../validation/errorSchemas';
import { error } from './response';

export type ValidationOptions<
  Q extends ZodSchema | undefined = undefined,
  B extends ZodSchema | undefined = undefined,
> = { query: Q; body?: B } | { body: B; query?: Q };

export function withValidation<
  Q extends ZodSchema | undefined = undefined,
  B extends ZodSchema | undefined = undefined,
>(
  opts: ValidationOptions<Q, B>,
  handler: (req: Request, res: Response) => Promise<void>,
): RequestHandler {
  return async (req, res, next) => {
    try {
      opts.query?.parse(req.query);
      opts.body?.parse(req.body);
      await handler(req, res);
    } catch (err: unknown) {
      // Zod validation errors → 400
      if (err instanceof ZodError) {
        res.status(400).json({
          ...error('Validation error', 400),
          errors: err.errors, // <-- detailed Zod issue array
        });
        return;
      }

      // Postgres unique-violation → 409
      const maybePg = pgErrorSchema.safeParse(err);
      if (maybePg.success && maybePg.data.code === '23505') {
        res
          .status(409)
          .json(error('Duplicate entry: ' + maybePg.data.detail, 409));
        return;
      }

      next(err);
    }
  };
}
