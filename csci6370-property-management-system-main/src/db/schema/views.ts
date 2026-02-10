import { eq } from 'drizzle-orm';
import { pgView } from 'drizzle-orm/pg-core';
import { employees, owners, tenants, users } from './tables';
import { aliasedColumn } from '../../utils/drizzleHelper';

export const tenantWithUserView = pgView('tenant_with_user_view').as((qb) =>
  qb
    .select({
      tenantId: aliasedColumn(tenants.id, 'tenant_id'),
      userId: tenants.userId,
      email: aliasedColumn(users.email, 'email'),
      firstName: aliasedColumn(users.firstName, 'first_name'),
      lastName: aliasedColumn(users.lastName, 'last_name'),
      middleName: aliasedColumn(users.middleName, 'middle_name'),
      dateOfBirth: aliasedColumn(users.dateOfBirth, 'date_of_birth'),
      phone: aliasedColumn(users.phone, 'phone'),
      address: aliasedColumn(users.address, 'address'),
      isActive: aliasedColumn(users.isActive, 'is_active'),
      role: aliasedColumn(users.role, 'role'),
      emergencyContact: tenants.emergencyContact,
      emergencyPhone: tenants.emergencyPhone,
      createdAt: tenants.createdAt,
      updatedAt: tenants.updatedAt,
    })
    .from(tenants)
    .leftJoin(users, eq(tenants.userId, users.id)),
);

export const ownerWithUserView = pgView('owner_with_user_view').as((qb) =>
  qb
    .select({
      ownerId: aliasedColumn(owners.id, 'owner_id'),
      userId: owners.userId,
      email: aliasedColumn(users.email, 'email'),
      firstName: aliasedColumn(users.firstName, 'first_name'),
      lastName: aliasedColumn(users.lastName, 'last_name'),
      middleName: aliasedColumn(users.middleName, 'middle_name'),
      dateOfBirth: aliasedColumn(users.dateOfBirth, 'date_of_birth'),
      phone: aliasedColumn(users.phone, 'phone'),
      address: aliasedColumn(users.address, 'address'),
      isActive: aliasedColumn(users.isActive, 'is_active'),
      role: aliasedColumn(users.role, 'role'),
      paymentInfo: owners.paymentInfo,
      createdAt: owners.createdAt,
      updatedAt: owners.updatedAt,
    })
    .from(owners)
    .leftJoin(users, eq(owners.userId, users.id)),
);

export const employeeWithUserView = pgView('employee_with_user_view').as((qb) =>
  qb
    .select({
      employeeId: aliasedColumn(employees.id, 'employee_id'),
      userId: employees.userId,
      email: aliasedColumn(users.email, 'email'),
      firstName: aliasedColumn(users.firstName, 'first_name'),
      lastName: aliasedColumn(users.lastName, 'last_name'),
      middleName: aliasedColumn(users.middleName, 'middle_name'),
      dateOfBirth: aliasedColumn(users.dateOfBirth, 'date_of_birth'),
      phone: aliasedColumn(users.phone, 'phone'),
      address: aliasedColumn(users.address, 'address'),
      isActive: aliasedColumn(users.isActive, 'is_active'),
      role: aliasedColumn(users.role, 'role'),
      employeeRole: aliasedColumn(employees.role, 'employee_role'),
      hireDate: employees.hireDate,
      createdAt: employees.createdAt,
      updatedAt: employees.updatedAt,
    })
    .from(employees)
    .leftJoin(users, eq(employees.userId, users.id)),
);
