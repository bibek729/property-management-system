import { count, eq } from 'drizzle-orm';
import { db } from '../db';
import { owners, properties, users } from '../db/schema/tables';
import { success, error, paginated } from '../utils/response';
import { asyncHandler } from '../middlewares/asyncHandler';
import { filterQuery, paginateQuery } from '../utils/queryHelpers';
import { withValidation } from '../utils/withValidation';
import { propertiesFilterSchema } from '../validation/filterSchemas';
import {
  propertyCreateSchema,
  propertyUpdateSchema,
} from '../validation/schemas';

export const propertiesController = {
  list: withValidation({ query: propertiesFilterSchema }, async (req, res) => {
    const filters = propertiesFilterSchema.parse(req.query);

    let q = db
      .select({
        property: properties,
        ownerEmail: users.email,
      })
      .from(properties)
      .leftJoin(owners, eq(properties.ownerId, owners.id))
      .leftJoin(users, eq(owners.userId, users.id))
      .$dynamic();

    q = filterQuery(q, filters, properties);
    q = paginateQuery(q, filters, 30);

    const [data, [{ count: total }]] = await Promise.all([
      q,
      db.select({ count: count() }).from(properties),
    ]);

    const formatted = data.map(({ property, ownerEmail }) => ({
      ...property,
      ownerEmail,
    }));

    res.json(paginated(formatted, filters.page, filters.limit, total));
  }),

  get: asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const [row] = await db
      .select({
        property: properties,
        ownerEmail: users.email,
      })
      .from(properties)
      .leftJoin(owners, eq(properties.ownerId, owners.id))
      .leftJoin(users, eq(owners.userId, users.id))
      .where(eq(properties.id, id))
      .limit(1);

    if (!row) {
      res.status(404).json(error('Property not found', 404));
      return;
    }

    const result = {
      ...row.property,
      ownerEmail: row.ownerEmail,
    };

    res.json(success(result));
  }),

  create: withValidation({ body: propertyCreateSchema }, async (req, res) => {
    const [created] = await db.insert(properties).values(req.body).returning();
    res.status(201).json(success(created, 'Created successfully'));
  }),

  update: withValidation({ body: propertyUpdateSchema }, async (req, res) => {
    const id = Number(req.params.id);
    const [updated] = await db
      .update(properties)
      .set(req.body)
      .where(eq(properties.id, id))
      .returning();
    if (!updated) {
      res.status(404).json(error('Property not found', 404));
      return;
    }
    res.json(success(updated, 'Updated successfully'));
  }),

  remove: asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    await db.delete(properties).where(eq(properties.id, id));
    res.status(204).end();
  }),
};
