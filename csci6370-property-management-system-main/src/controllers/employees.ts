import { count, eq } from 'drizzle-orm';
import { db } from '../db';
import { employees, users } from '../db/schema/tables';
import { employeeWithUserView } from '../db/schema/views';
import { success, paginated, error } from '../utils/response';
import { asyncHandler } from '../middlewares/asyncHandler';
import {
  filterQuery,
  paginateQuery,
  splitUpdates,
} from '../utils/queryHelpers';
import { withValidation } from '../utils/withValidation';
import { employeesFilterSchema } from '../validation/filterSchemas';
import {
  employeeCreateSchema,
  employeeUpdateSchema,
} from '../validation/schemas';

export const employeesController = {
  list: withValidation({ query: employeesFilterSchema }, async (req, res) => {
    const filters = employeesFilterSchema.parse(req.query);

    let q = db.select().from(employeeWithUserView).$dynamic();
    q = filterQuery(q, filters, employeeWithUserView);
    q = paginateQuery(q, filters, 20);

    const data = await q;

    const [{ count: total }] = await db
      .select({ count: count() })
      .from(employees);

    res.json(paginated(data, filters.page, filters.limit, total));
  }),

  get: asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const [row] = await db
      .select()
      .from(employeeWithUserView)
      .where(eq(employeeWithUserView.employeeId, id))
      .limit(1);

    if (!row) {
      res.status(404).json(error('Employee not found', 404));
      return;
    }

    res.json(success(row));
  }),

  create: withValidation({ body: employeeCreateSchema }, async (req, res) => {
    const [created] = await db.insert(employees).values(req.body).returning();
    res.status(201).json(success(created, 'Employee created'));
  }),

  /** PUT /employees/:id */
  update: withValidation({ body: employeeUpdateSchema }, async (req, res) => {
    const id = Number(req.params.id);
    const body = req.body as Record<string, unknown>;

    const [{ userId } = {}] = await db
      .select({ userId: employees.userId })
      .from(employees)
      .where(eq(employees.id, id));

    if (!userId) {
      res.status(404).json(error('Employee not found', 404));
      return;
    }

    const [employeeUpdates, userUpdates] = splitUpdates(body, employees, users);

    const updated = await db.transaction(async (tx) => {
      if (Object.keys(userUpdates).length) {
        await tx.update(users).set(userUpdates).where(eq(users.id, userId));
      }

      if (Object.keys(employeeUpdates).length) {
        await tx
          .update(employees)
          .set(employeeUpdates)
          .where(eq(employees.id, id));
      }

      const [row] = await tx
        .select()
        .from(employeeWithUserView)
        .where(eq(employeeWithUserView.employeeId, id));

      return row;
    });

    res.json(success(updated, 'Employee updated'));
  }),

  remove: asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    await db.delete(employees).where(eq(employees.id, id));
    res.status(204).end();
  }),
};
