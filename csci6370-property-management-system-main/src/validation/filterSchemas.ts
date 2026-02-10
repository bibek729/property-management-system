import { z } from 'zod';
import {
  employeeRole,
  paymentMethod,
  maintenanceStatus,
} from '../db/schema/enums';

// TENANTS
export const tenantsFilterSchema = z.object({
  page: z.string().optional(),
  limit: z.string().optional(),
  id: z.string().optional(),
  userId: z.string().optional(),
  emergencyContact: z.string().optional(),
  emergencyPhone: z.string().optional(),
});

// OWNERS
export const ownersFilterSchema = z.object({
  page: z.string().optional(),
  limit: z.string().optional(),
  id: z.string().optional(),
  userId: z.string().optional(),
  paymentInfo: z.string().optional(),
});

// EMPLOYEES
export const employeesFilterSchema = z.object({
  page: z.string().optional(),
  limit: z.string().optional(),
  id: z.string().optional(),
  userId: z.string().optional(),
  role: z.enum(employeeRole.enumValues).optional(),
  hireDate: z.string().optional(),
});

// PROPERTIES
export const propertiesFilterSchema = z.object({
  page: z.string().optional(),
  limit: z.string().optional(),
  id: z.string().optional(),
  ownerId: z.string().optional(),
  type: z.enum(['apartment', 'house', 'condo', 'townhouse']).optional(),
  managerId: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  zip: z.string().optional(),
  isActive: z.enum(['true', 'false']).optional(),
});

// RENTAL AGREEMENTS
export const rentalAgreementsFilterSchema = z.object({
  page: z.string().optional(),
  limit: z.string().optional(),
  id: z.string().optional(),
  propertyId: z.string().optional(),
  tenantId: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  monthlyRent: z.string().optional(),
  status: z.string().optional(),
});

// PAYMENTS
export const paymentsFilterSchema = z.object({
  page: z.string().optional(),
  limit: z.string().optional(),
  id: z.string().optional(),
  rentalId: z.string().optional(),
  amount: z.string().optional(),
  method: z.enum(paymentMethod.enumValues).optional(),
  paidAt: z.string().optional(),
});

// MAINTENANCE REQUESTS
export const maintenanceRequestsFilterSchema = z.object({
  page: z.string().optional(),
  limit: z.string().optional(),
  id: z.string().optional(),
  propertyId: z.string().optional(),
  tenantId: z.string().optional(),
  description: z.string().optional(),
  status: z.enum(maintenanceStatus.enumValues).optional(),
  priority: z.string().optional(),
  reportedAt: z.string().optional(),
  completedAt: z.string().optional(),
});
