import { Request, Response, NextFunction } from 'express';
import passport from 'passport';
import { eq } from 'drizzle-orm';
import { asyncHandler } from './asyncHandler';
import { db } from '../db';
import { employees, owners, tenants } from '../db/schema/tables';

export const isAuthenticated = passport.authenticate('jwt', { session: false });

export const hasRole = (roles: string[]) => [
  passport.authenticate('jwt', { session: false }),
  (req: Request, res: Response, next: NextFunction) => {
    const user = req.user as any;

    if (!user || !roles.includes(user.role)) {
      res.status(403).json({ message: 'Forbidden' });
      return;
    }

    next();
  },
];

export const isAdmin = [
  passport.authenticate('jwt', { session: false }),
  (req: Request, res: Response, next: NextFunction) => {
    const user = req.user as any;

    if (!user || user.role !== 'admin') {
      res.status(403).json({ message: 'Admin access required' });
      return;
    }

    next();
  },
];

export const isSelfOrAdmin = (entityType: 'tenant' | 'owner' | 'employee') =>
  asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const user = req.user as any;
    const paramId = Number(req.params.id);

    if (!user) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }

    if (user.role === 'admin') {
      next();
      return;
    }

    let match = null;

    if (entityType === 'tenant') {
      [match] = await db
        .select({ userId: tenants.userId })
        .from(tenants)
        .where(eq(tenants.id, paramId))
        .limit(1);
    } else if (entityType === 'owner') {
      [match] = await db
        .select({ userId: owners.userId })
        .from(owners)
        .where(eq(owners.id, paramId))
        .limit(1);
    } else if (entityType === 'employee') {
      [match] = await db
        .select({ userId: employees.userId })
        .from(employees)
        .where(eq(employees.id, paramId))
        .limit(1);
    }

    if (!match || match.userId !== user.id) {
      res.status(403).json({ message: 'Forbidden' });
      return;
    }

    next();
  });
