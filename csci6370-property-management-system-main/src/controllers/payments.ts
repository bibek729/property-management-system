import { count, eq } from 'drizzle-orm';
import { db } from '../db';
import { payments } from '../db/schema/tables';
import { success, error, paginated } from '../utils/response';
import { asyncHandler } from '../middlewares/asyncHandler';
import { filterQuery, paginateQuery } from '../utils/queryHelpers';
import { withValidation } from '../utils/withValidation';
import { paymentsFilterSchema } from '../validation/filterSchemas';
import {
  paymentCreateSchema,
  paymentUpdateSchema,
} from '../validation/schemas';

export const paymentsController = {
  list: withValidation({ query: paymentsFilterSchema }, async (req, res) => {
    const filters = paymentsFilterSchema.parse(req.query);

    let q = db.select().from(payments).$dynamic();
    q = filterQuery(q, filters, payments);
    q = paginateQuery(q, filters, 30);
    const data = await q;

    const [{ count: total }] = await db
      .select({ count: count() })
      .from(payments);

    res.json(paginated(data, filters.page, filters.limit, total));
  }),

  get: asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const [row] = await db
      .select()
      .from(payments)
      .where(eq(payments.id, id))
      .limit(1);
    if (!row) {
      res.status(404).json(error('Payment not found', 404));
      return;
    }
    res.json(success(row));
  }),

  create: withValidation({ body: paymentCreateSchema }, async (req, res) => {
    const [created] = await db.insert(payments).values(req.body).returning();
    res.status(201).json(success(created, 'Created successfully'));
  }),

  update: withValidation({ body: paymentUpdateSchema }, async (req, res) => {
    const id = Number(req.params.id);
    const [updated] = await db
      .update(payments)
      .set(req.body)
      .where(eq(payments.id, id))
      .returning();
    if (!updated) {
      res.status(404).json(error('Payment not found', 404));
      return;
    }
    res.json(success(updated, 'Updated successfully'));
  }),

  remove: asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    await db.delete(payments).where(eq(payments.id, id));
    res.status(204).end();
  }),
};
