import { pgEnum } from 'drizzle-orm/pg-core';

export const userRole = pgEnum('user_role', [
  'tenant',
  'owner',
  'employee',
  'admin',
]);

export const employeeRole = pgEnum('employee_role', [
  'manager',
  'maintenance',
  'accountant',
]);

export const paymentMethod = pgEnum('payment_method', [
  'credit_card',
  'bank_transfer',
  'cash',
  'check',
]);

export const maintenanceStatus = pgEnum('maintenance_status', [
  'pending',
  'in_progress',
  'completed',
  'cancelled',
]);

export const rentalStatus = pgEnum('rental_status', [
  'active',
  'terminated',
  'pending',
]);

export const maintenancePriority = pgEnum('maintenance_priority', [
  'low',
  'normal',
  'high',
]);

export const propertyType = pgEnum('property_type', [
  'apartment',
  'house',
  'condo',
  'townhouse',
]);
