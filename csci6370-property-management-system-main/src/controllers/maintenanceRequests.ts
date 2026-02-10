import { count, eq } from 'drizzle-orm';
import { db } from '../db';
import { maintenanceRequests } from '../db/schema/tables';
import { success, error, paginated } from '../utils/response';
import { asyncHandler } from '../middlewares/asyncHandler';
import { filterQuery, paginateQuery } from '../utils/queryHelpers';
import { withValidation } from '../utils/withValidation';
import { maintenanceRequestsFilterSchema } from '../validation/filterSchemas';
import {
  maintenanceRequestCreateSchema,
  maintenanceRequestUpdateSchema,
} from '../validation/schemas';

export const maintenanceRequestsController = {
  list: withValidation(
    { query: maintenanceRequestsFilterSchema },
    async (req, res) => {
      const filters = maintenanceRequestsFilterSchema.parse(req.query);

      let q = db.select().from(maintenanceRequests).$dynamic();
      q = filterQuery(q, filters, maintenanceRequests);
      q = paginateQuery(q, filters, 20);
      const data = await q;

      const [{ count: total }] = await db
        .select({ count: count() })
        .from(maintenanceRequests);

      res.json(paginated(data, filters.page, filters.limit, total));
    },
  ),

  get: asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const [row] = await db
      .select()
      .from(maintenanceRequests)
      .where(eq(maintenanceRequests.id, id))
      .limit(1);
    if (!row) {
      res.status(404).json(error('Maintenance Request not found', 404));
      return;
    }
    res.json(success(row));
  }),

  create: withValidation(
    { body: maintenanceRequestCreateSchema },
    async (req, res) => {
      const [created] = await db
        .insert(maintenanceRequests)
        .values(req.body)
        .returning();
      res.status(201).json(success(created, 'Created successfully'));
    },
  ),

  update: withValidation(
    { body: maintenanceRequestUpdateSchema },
    async (req, res) => {
      const id = Number(req.params.id);
      const [updated] = await db
        .update(maintenanceRequests)
        .set(req.body)
        .where(eq(maintenanceRequests.id, id))
        .returning();
      if (!updated) {
        res.status(404).json(error('Maintenance Request not found', 404));
        return;
      }
      res.json(success(updated, 'Updated successfully'));
    },
  ),

  remove: asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    await db.delete(maintenanceRequests).where(eq(maintenanceRequests.id, id));
    res.status(204).end();
  }),
};
