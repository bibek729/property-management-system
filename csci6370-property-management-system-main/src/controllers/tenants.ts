import { count, eq, inArray } from 'drizzle-orm';
import { db } from '../db';
import {
  maintenanceRequests,
  payments,
  properties,
  rentalAgreements,
  tenants,
  users,
} from '../db/schema/tables';
import { tenantWithUserView } from '../db/schema/views';
import { success, paginated, error } from '../utils/response';
import { asyncHandler } from '../middlewares/asyncHandler';
import {
  filterQuery,
  paginateQuery,
  splitUpdates,
} from '../utils/queryHelpers';
import { withValidation } from '../utils/withValidation';
import { tenantsFilterSchema } from '../validation/filterSchemas';
import { tenantCreateSchema, tenantUpdateSchema } from '../validation/schemas';

export const tenantsController = {
  /** GET /tenants */
  list: withValidation({ query: tenantsFilterSchema }, async (req, res) => {
    const filters = tenantsFilterSchema.parse(req.query);

    let q = db.select().from(tenantWithUserView).$dynamic();
    q = filterQuery(q, filters, tenantWithUserView);
    q = paginateQuery(q, filters, 20);

    const data = await q;

    const [{ count: total }] = await db
      .select({ count: count() })
      .from(tenants);

    res.json(paginated(data, filters.page, filters.limit, total));
  }),

  /** GET /tenants/:id */
  get: asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const [row] = await db
      .select()
      .from(tenantWithUserView)
      .where(eq(tenantWithUserView.tenantId, id))
      .limit(1);

    if (!row) {
      res.status(404).json(error('Tenant not found', 404));
      return;
    }

    res.json(success(row));
  }),

  /** GET /tenants/:id/summary */
  summary: asyncHandler(async (req, res) => {
    const tenantId = Number(req.params.id);

    // 1. Get rental agreements for the tenant
    const agreements = await db
      .select()
      .from(rentalAgreements)
      .where(eq(rentalAgreements.tenantId, tenantId));

    if (agreements.length === 0) {
      return res.json(
        success({
          properties: [],
          rentalAgreements: [],
          payments: [],
          maintenanceRequests: [],
        }),
      );
    }

    const rentalAgreementIds = agreements.map((a) => a.id);
    const propertyIds = agreements.map((a) => a.propertyId);

    // 2. Fetch properties, payments, and maintenance for these agreements
    const [propertyList, paymentsList, maintenanceList] = await Promise.all([
      db.select().from(properties).where(inArray(properties.id, propertyIds)),
      db
        .select()
        .from(payments)
        .where(inArray(payments.rentalId, rentalAgreementIds)),
      db
        .select()
        .from(maintenanceRequests)
        .where(eq(maintenanceRequests.tenantId, tenantId)),
    ]);

    res.json(
      success({
        properties: propertyList,
        rentalAgreements: agreements,
        payments: paymentsList,
        maintenanceRequests: maintenanceList,
      }),
    );
  }),

  /** POST /tenants */
  create: withValidation({ body: tenantCreateSchema }, async (req, res) => {
    const [created] = await db.insert(tenants).values(req.body).returning();
    res.status(201).json(success(created, 'Tenant created'));
  }),

  /** PUT /tenants/:id */
  update: withValidation({ body: tenantUpdateSchema }, async (req, res) => {
    const id = Number(req.params.id);
    const body = req.body as Record<string, unknown>;

    const [{ userId } = {}] = await db
      .select({ userId: tenants.userId })
      .from(tenants)
      .where(eq(tenants.id, id));

    if (!userId) {
      res.status(404).json(error('Tenant not found', 404));
      return;
    }

    const [tenantUpdates, userUpdates] = splitUpdates(body, tenants, users);

    const updated = await db.transaction(async (tx) => {
      if (Object.keys(userUpdates).length) {
        await tx.update(users).set(userUpdates).where(eq(users.id, userId));
      }

      if (Object.keys(tenantUpdates).length) {
        await tx.update(tenants).set(tenantUpdates).where(eq(tenants.id, id));
      }

      const [row] = await tx
        .select()
        .from(tenantWithUserView)
        .where(eq(tenantWithUserView.tenantId, id));

      return row;
    });

    res.json(success(updated, 'Tenant updated'));
  }),

  /** DELETE /tenants/:id */
  remove: asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    await db.delete(tenants).where(eq(tenants.id, id));
    res.status(204).end();
  }),
};
