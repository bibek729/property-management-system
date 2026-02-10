import { RequestHandler, NextFunction, Request, Response } from 'express';

/**
 * Forward rejected promises from async route handlers to Express’ error
 * middleware so they don’t crash the process.
 */
export const asyncHandler =
  (
    fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>,
  ): RequestHandler =>
  (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
