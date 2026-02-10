import { z } from 'zod';
import {
  userRole,
  employeeRole,
  paymentMethod,
  maintenanceStatus,
} from '../db/schema/enums';

// User schemas
export const userRegistrationSchema = z.object({
  firstName: z.string().min(1).max(64),
  lastName: z.string().min(1).max(64),
  middleName: z.string().max(64).optional(),
  dateOfBirth: z.string().optional(),
  phone: z.string().max(20).optional(),
  address: z.string().optional(),
  email: z.string().email().max(255),
  password: z.string().min(8).max(100),
  role: z.enum(userRole.enumValues),
});

// Shared user fields
const userBaseSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  middleName: z.string().optional(),
  dateOfBirth: z.string().optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
});

// Role-specific fields
export const tenantRegisterSchema = userBaseSchema.extend({
  emergencyContact: z.string().optional(),
  emergencyPhone: z.string().optional(),
});

export const ownerRegisterSchema = userBaseSchema.extend({
  paymentInfo: z.string().optional(),
});

export const employeeRegisterSchema = userBaseSchema.extend({
  employeeRole: z.enum(['manager', 'maintenance', 'accountant']),
  hireDate: z.string().date(),
});

export const userLoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const userUpdateSchema = z.object({
  firstName: z.string().min(1).max(64).optional(),
  lastName: z.string().min(1).max(64).optional(),
  middleName: z.string().max(64).optional(),
  dateOfBirth: z.string().optional(),
  phone: z.string().max(20).optional(),
  address: z.string().optional(),
  email: z.string().email().max(255).optional(),
  password: z.string().min(8).max(100).optional(),
  isActive: z.boolean().optional(),
});

// Tenant schemas
export const tenantCreateSchema = z.object({
  userId: z.number().int().positive(),
  emergencyContact: z.string().max(100).optional(),
  emergencyPhone: z.string().max(20).optional(),
});

export const tenantUpdateSchema = z.object({
  emergencyContact: z.string().max(100).optional(),
  emergencyPhone: z.string().max(20).optional(),
});

// Owner schemas
export const ownerCreateSchema = z.object({
  userId: z.number().int().positive(),
  paymentInfo: z.string().optional(),
});

export const ownerUpdateSchema = z.object({
  paymentInfo: z.string().optional(),
});

// Employee schemas
export const employeeCreateSchema = z.object({
  userId: z.number().int().positive(),
  role: z.enum(employeeRole.enumValues),
  hireDate: z.string().date(),
});

export const employeeUpdateSchema = z.object({
  role: z.enum(employeeRole.enumValues).optional(),
  hireDate: z.string().optional(),
});

// Property schemas
export const propertyCreateSchema = z.object({
  ownerId: z.number().int().positive(),
  managerId: z.number().int().positive().optional(),
  address: z.string(),
  city: z.string().max(100),
  state: z.string().max(2),
  zip: z.string().max(10),
  isActive: z.boolean().optional(),
});

export const propertyUpdateSchema = z.object({
  ownerId: z.number().int().positive().optional(),
  managerId: z.number().int().positive().optional(),
  address: z.string().optional(),
  city: z.string().max(100).optional(),
  state: z.string().max(2).optional(),
  zip: z.string().max(10).optional(),
  isActive: z.boolean().optional(),
});

// Rental Agreement schemas
export const rentalAgreementCreateSchema = z.object({
  propertyId: z.number().int().positive(),
  tenantId: z.number().int().positive(),
  startDate: z.string(),
  endDate: z.string().optional(),
  monthlyRent: z.number().positive(),
  status: z.string().max(20).optional(),
});

export const rentalAgreementUpdateSchema = z.object({
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  monthlyRent: z.number().positive().optional(),
  status: z.string().max(20).optional(),
});

// Payment schemas
export const paymentCreateSchema = z.object({
  rentalId: z.number().int().positive(),
  amount: z.number().positive(),
  method: z.enum(paymentMethod.enumValues),
  paidAt: z.string().optional(),
});

export const paymentUpdateSchema = z.object({
  amount: z.number().positive().optional(),
  method: z.enum(paymentMethod.enumValues).optional(),
  paidAt: z.string().optional(),
});

// Maintenance Request schemas
export const maintenanceRequestCreateSchema = z.object({
  propertyId: z.number().int().positive(),
  tenantId: z.number().int().positive(),
  description: z.string(),
  priority: z.string().max(20).optional(),
  status: z.enum(maintenanceStatus.enumValues).optional(),
});

export const maintenanceRequestUpdateSchema = z.object({
  description: z.string().optional(),
  status: z.enum(maintenanceStatus.enumValues).optional(),
  priority: z.string().max(20).optional(),
  completedAt: z.string().optional(),
});
