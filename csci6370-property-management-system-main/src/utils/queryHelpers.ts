import { Column, eq, Table, View } from 'drizzle-orm';
import type { AnyZodObject, z } from 'zod';
import { PgSelect } from 'drizzle-orm/pg-core';

/**
 * Apply Zod‑parsed filters to the query builder,
 * only for keys that exist on the table object.
 *
 */
export function filterQuery<
  TSelect extends PgSelect,
  TSchema extends AnyZodObject,
  TTable extends Table,
  TView extends View,
>(qb: TSelect, filters: z.infer<TSchema>, table: TTable | TView) {
  Object.entries(filters).forEach(([key, val]) => {
    if (val == null || key === 'page' || key === 'limit') return;
    const col = table[key as keyof (TTable | TView)] as Column;
    if (col) {
      qb.where(eq(col, val));
    }
  });
  return qb;
}

/**
 * Paginate using the same parsed fields.
 *
 */
export function paginateQuery<
  TSelect extends PgSelect,
  TSchema extends AnyZodObject,
>(qb: TSelect, filters: z.infer<TSchema>, defaultLimit = 10) {
  const page = Math.max(Number(filters.page) || 1, 1);
  const limit = Math.min(
    Math.max(Number(filters.limit) || defaultLimit, 1),
    100,
  );
  return qb.limit(limit).offset((page - 1) * limit);
}

/**
 * Split a flat payload into two update objects based on which keys
 * belong to each Drizzle Table/View descriptor.
 */
export function splitUpdates<
  Payload extends Record<string, unknown>,
  TLeft extends Table | View,
  TRight extends Table | View,
>(body: Payload, left: TLeft, right: TRight) {
  const leftUpd: Record<string, unknown> = {};
  const rightUpd: Record<string, unknown> = {};

  Object.entries(body).forEach(([k, v]) => {
    if (k in left) leftUpd[k] = v;
    else if (k in right) rightUpd[k] = v;
  });

  return [leftUpd, rightUpd] as const;
}
