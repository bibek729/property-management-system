import {
  pgTable,
  varchar,
  text,
  date,
  numeric,
  integer,
  timestamp,
  pgEnum,
  boolean,
} from 'drizzle-orm/pg-core';
import {
  employeeRole,
  maintenancePriority,
  maintenanceStatus,
  paymentMethod,
  propertyType,
  rentalStatus,
  userRole,
} from './enums';

/* ---------- Helper columns ---------- */
const timestamps = {
  createdAt: timestamp().defaultNow().notNull(),
  updatedAt: timestamp().defaultNow().notNull(),
  deletedAt: timestamp({ withTimezone: true }),
};

/* ----------  AUTH  ---------- */
export const users = pgTable('users', {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  email: varchar({ length: 255 }).notNull().unique(),
  hash: varchar({ length: 255 }).notNull(), // bcrypt hash
  role: userRole().notNull(),
  firstName: varchar({ length: 64 }).notNull(),
  lastName: varchar({ length: 64 }).notNull(),
  middleName: varchar({ length: 64 }),
  dateOfBirth: date(),
  phone: varchar({ length: 20 }),
  address: text(),
  isActive: boolean().default(true).notNull(),
  ...timestamps,
});

/* ----------  DOMAIN  ---------- */
export const tenants = pgTable('tenants', {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  userId: integer()
    .references(() => users.id)
    .notNull(),
  emergencyContact: varchar({ length: 100 }),
  emergencyPhone: varchar({ length: 20 }),
  ...timestamps,
});

export const owners = pgTable('owners', {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  userId: integer()
    .references(() => users.id)
    .notNull(),
  paymentInfo: text(),
  ...timestamps,
});

export const employees = pgTable('employees', {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  userId: integer()
    .references(() => users.id)
    .notNull(),
  role: employeeRole().notNull(),
  hireDate: date().notNull(),
  ...timestamps,
});

/* ----------  BUSINESS  ---------- */
export const properties = pgTable('properties', {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  ownerId: integer()
    .references(() => owners.id)
    .notNull(),
  managerId: integer().references(() => employees.id),
  type: propertyType().default('apartment').notNull(),
  address: text(),
  city: varchar({ length: 100 }),
  state: varchar({ length: 2 }),
  zip: varchar({ length: 10 }),
  isActive: boolean().default(true).notNull(),
  ...timestamps,
});

export const rentalAgreements = pgTable('rental_agreements', {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  propertyId: integer()
    .references(() => properties.id)
    .notNull(),
  tenantId: integer()
    .references(() => tenants.id)
    .notNull(),
  startDate: date().notNull(),
  endDate: date(),
  monthlyRent: numeric({ precision: 10, scale: 2 }),
  status: rentalStatus().default('active').notNull(),
  ...timestamps,
});

export const payments = pgTable('payments', {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  rentalId: integer()
    .references(() => rentalAgreements.id)
    .notNull(),
  amount: numeric({ precision: 10, scale: 2 }).notNull(),
  method: paymentMethod().notNull(),
  paidAt: timestamp().defaultNow(),
  ...timestamps,
});

export const maintenanceRequests = pgTable('maintenance_requests', {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  propertyId: integer()
    .references(() => properties.id)
    .notNull(),
  tenantId: integer()
    .references(() => tenants.id)
    .notNull(),
  description: text().notNull(),
  status: maintenanceStatus().default('pending').notNull(),
  priority: maintenancePriority().default('normal').notNull(),
  reportedAt: timestamp().defaultNow().notNull(),
  completedAt: timestamp({ withTimezone: true }),
  ...timestamps,
});
