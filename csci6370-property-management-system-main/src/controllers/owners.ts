import { count, eq, inArray } from 'drizzle-orm';
import { db } from '../db';
import {
  owners,
  properties,
  rentalAgreements,
  maintenanceRequests,
  payments,
  users,
} from '../db/schema/tables';
import { ownerWithUserView, tenantWithUserView } from '../db/schema/views';
import { success, paginated, error } from '../utils/response';
import { asyncHandler } from '../middlewares/asyncHandler';
import {
  filterQuery,
  paginateQuery,
  splitUpdates,
} from '../utils/queryHelpers';
import { withValidation } from '../utils/withValidation';
import { ownersFilterSchema } from '../validation/filterSchemas';
import { ownerCreateSchema, ownerUpdateSchema } from '../validation/schemas';

export const ownersController = {
  /** GET /owners */
  list: withValidation({ query: ownersFilterSchema }, async (req, res) => {
    const filters = ownersFilterSchema.parse(req.query);

    let q = db
      .select()
      .from(ownerWithUserView)
      .orderBy(ownerWithUserView.ownerId)
      .$dynamic();
    q = filterQuery(q, filters, ownerWithUserView);
    q = paginateQuery(q, filters, 20);

    const data = await q;

    const [{ count: total }] = await db.select({ count: count() }).from(owners);

    res.json(paginated(data, filters.page, filters.limit, total));
  }),

  /** GET /owners/:id */
  get: asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const [row] = await db
      .select()
      .from(ownerWithUserView)
      .where(eq(ownerWithUserView.ownerId, id))
      .limit(1);

    if (!row) {
      res.status(404).json(error('Owner not found', 404));
      return;
    }

    res.json(success(row));
  }),

  /** GET /owners/:id/summary */
  summary: asyncHandler(async (req, res) => {
    const ownerId = Number(req.params.id);

    const ownerProperties = await db
      .select()
      .from(properties)
      .where(eq(properties.ownerId, ownerId));

    const propertyIds = ownerProperties.map((p) => p.id);

    if (propertyIds.length === 0) {
      return res.json(
        success({
          properties: [],
          rentalAgreements: [],
          tenants: [],
          payments: [],
          maintenanceRequests: [],
        }),
      );
    }

    const rentalAgreementsData = await db
      .select()
      .from(rentalAgreements)
      .where(inArray(rentalAgreements.propertyId, propertyIds));

    const rentalAgreementIds = rentalAgreementsData.map((r) => r.id);
    const tenantIds = rentalAgreementsData
      .map((r) => r.tenantId)
      .filter(Boolean);

    const [tenants, paymentsList, maintenanceList] = await Promise.all([
      db
        .select()
        .from(tenantWithUserView)
        .where(inArray(tenantWithUserView.tenantId, tenantIds)),
      db
        .select()
        .from(payments)
        .where(inArray(payments.rentalId, rentalAgreementIds)),
      db
        .select()
        .from(maintenanceRequests)
        .where(inArray(maintenanceRequests.propertyId, propertyIds)),
    ]);

    res.json(
      success({
        properties: ownerProperties,
        rentalAgreements: rentalAgreementsData,
        tenants,
        payments: paymentsList,
        maintenanceRequests: maintenanceList,
      }),
    );
  }),

  /** POST /owners */
  create: withValidation({ body: ownerCreateSchema }, async (req, res) => {
    const [created] = await db.insert(owners).values(req.body).returning();
    res.status(201).json(success(created, 'Owner created'));
  }),

  /** PUT /owners/:id */
  update: withValidation({ body: ownerUpdateSchema }, async (req, res) => {
    const id = Number(req.params.id);
    const body = req.body as Record<string, unknown>;

    const [{ userId } = {}] = await db
      .select({ userId: owners.userId })
      .from(owners)
      .where(eq(owners.id, id));

    if (!userId) {
      res.status(404).json(error('Owner not found', 404));
      return;
    }

    const [ownerUpdates, userUpdates] = splitUpdates(body, owners, users);

    const updated = await db.transaction(async (tx) => {
      if (Object.keys(userUpdates).length) {
        await tx.update(users).set(userUpdates).where(eq(users.id, userId));
      }

      if (Object.keys(ownerUpdates).length) {
        await tx.update(owners).set(ownerUpdates).where(eq(owners.id, id));
      }

      const [row] = await tx
        .select()
        .from(ownerWithUserView)
        .where(eq(ownerWithUserView.ownerId, id));

      return row;
    });

    res.json(success(updated, 'Owner updated'));
  }),

  /** DELETE /owners/:id */
  remove: asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    await db.delete(owners).where(eq(owners.id, id));
    res.status(204).end();
  }),
};
