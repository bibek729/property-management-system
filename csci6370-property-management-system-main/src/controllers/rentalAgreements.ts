import { count, eq } from 'drizzle-orm';
import { db } from '../db';
import { rentalAgreements } from '../db/schema/tables';
import { success, error, paginated } from '../utils/response';
import { asyncHandler } from '../middlewares/asyncHandler';
import { filterQuery, paginateQuery } from '../utils/queryHelpers';
import { withValidation } from '../utils/withValidation';
import { rentalAgreementsFilterSchema } from '../validation/filterSchemas';
import {
  rentalAgreementCreateSchema,
  rentalAgreementUpdateSchema,
} from '../validation/schemas';

export const rentalAgreementsController = {
  list: withValidation(
    { query: rentalAgreementsFilterSchema },
    async (req, res) => {
      const filters = rentalAgreementsFilterSchema.parse(req.query);

      let q = db.select().from(rentalAgreements).$dynamic();
      q = filterQuery(q, filters, rentalAgreements);
      q = paginateQuery(q, filters, 20);
      const data = await q;

      const [{ count: total }] = await db
        .select({ count: count() })
        .from(rentalAgreements);

      res.json(paginated(data, filters.page, filters.limit, total));
    },
  ),

  get: asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const [row] = await db
      .select()
      .from(rentalAgreements)
      .where(eq(rentalAgreements.id, id))
      .limit(1);
    if (!row) {
      res.status(404).json(error('Rental Agreement not found', 404));
      return;
    }
    res.json(success(row));
    return;
  }),

  create: withValidation(
    { body: rentalAgreementCreateSchema },
    async (req, res) => {
      const [created] = await db
        .insert(rentalAgreements)
        .values(req.body)
        .returning();
      res.status(201).json(success(created, 'Created successfully'));
    },
  ),

  update: withValidation(
    { body: rentalAgreementUpdateSchema },
    async (req, res) => {
      const id = Number(req.params.id);
      const [updated] = await db
        .update(rentalAgreements)
        .set(req.body)
        .where(eq(rentalAgreements.id, id))
        .returning();
      if (!updated) {
        res.status(404).json(error('Rental Agreement not found', 404));
        return;
      }
      res.json(success(updated, 'Updated successfully'));
    },
  ),

  remove: asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    await db.delete(rentalAgreements).where(eq(rentalAgreements.id, id));
    res.status(204).end();
  }),
};
