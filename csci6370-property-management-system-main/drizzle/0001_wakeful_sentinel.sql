ALTER TABLE "employees" RENAME COLUMN "userId" TO "user_id";--> statement-breakpoint
ALTER TABLE "employees" RENAME COLUMN "hireDate" TO "hire_date";--> statement-breakpoint
ALTER TABLE "employees" RENAME COLUMN "createdAt" TO "created_at";--> statement-breakpoint
ALTER TABLE "employees" RENAME COLUMN "updatedAt" TO "updated_at";--> statement-breakpoint
ALTER TABLE "employees" RENAME COLUMN "deletedAt" TO "deleted_at";--> statement-breakpoint
ALTER TABLE "maintenance_requests" RENAME COLUMN "propertyId" TO "property_id";--> statement-breakpoint
ALTER TABLE "maintenance_requests" RENAME COLUMN "tenantId" TO "tenant_id";--> statement-breakpoint
ALTER TABLE "maintenance_requests" RENAME COLUMN "reportedAt" TO "reported_at";--> statement-breakpoint
ALTER TABLE "maintenance_requests" RENAME COLUMN "completedAt" TO "completed_at";--> statement-breakpoint
ALTER TABLE "maintenance_requests" RENAME COLUMN "createdAt" TO "created_at";--> statement-breakpoint
ALTER TABLE "maintenance_requests" RENAME COLUMN "updatedAt" TO "updated_at";--> statement-breakpoint
ALTER TABLE "maintenance_requests" RENAME COLUMN "deletedAt" TO "deleted_at";--> statement-breakpoint
ALTER TABLE "owners" RENAME COLUMN "userId" TO "user_id";--> statement-breakpoint
ALTER TABLE "owners" RENAME COLUMN "paymentInfo" TO "payment_info";--> statement-breakpoint
ALTER TABLE "owners" RENAME COLUMN "createdAt" TO "created_at";--> statement-breakpoint
ALTER TABLE "owners" RENAME COLUMN "updatedAt" TO "updated_at";--> statement-breakpoint
ALTER TABLE "owners" RENAME COLUMN "deletedAt" TO "deleted_at";--> statement-breakpoint
ALTER TABLE "payments" RENAME COLUMN "rentalId" TO "rental_id";--> statement-breakpoint
ALTER TABLE "payments" RENAME COLUMN "paidAt" TO "paid_at";--> statement-breakpoint
ALTER TABLE "payments" RENAME COLUMN "createdAt" TO "created_at";--> statement-breakpoint
ALTER TABLE "payments" RENAME COLUMN "updatedAt" TO "updated_at";--> statement-breakpoint
ALTER TABLE "payments" RENAME COLUMN "deletedAt" TO "deleted_at";--> statement-breakpoint
ALTER TABLE "properties" RENAME COLUMN "ownerId" TO "owner_id";--> statement-breakpoint
ALTER TABLE "properties" RENAME COLUMN "managerId" TO "manager_id";--> statement-breakpoint
ALTER TABLE "properties" RENAME COLUMN "isActive" TO "is_active";--> statement-breakpoint
ALTER TABLE "properties" RENAME COLUMN "createdAt" TO "created_at";--> statement-breakpoint
ALTER TABLE "properties" RENAME COLUMN "updatedAt" TO "updated_at";--> statement-breakpoint
ALTER TABLE "properties" RENAME COLUMN "deletedAt" TO "deleted_at";--> statement-breakpoint
ALTER TABLE "rental_agreements" RENAME COLUMN "propertyId" TO "property_id";--> statement-breakpoint
ALTER TABLE "rental_agreements" RENAME COLUMN "tenantId" TO "tenant_id";--> statement-breakpoint
ALTER TABLE "rental_agreements" RENAME COLUMN "startDate" TO "start_date";--> statement-breakpoint
ALTER TABLE "rental_agreements" RENAME COLUMN "endDate" TO "end_date";--> statement-breakpoint
ALTER TABLE "rental_agreements" RENAME COLUMN "monthlyRent" TO "monthly_rent";--> statement-breakpoint
ALTER TABLE "rental_agreements" RENAME COLUMN "createdAt" TO "created_at";--> statement-breakpoint
ALTER TABLE "rental_agreements" RENAME COLUMN "updatedAt" TO "updated_at";--> statement-breakpoint
ALTER TABLE "rental_agreements" RENAME COLUMN "deletedAt" TO "deleted_at";--> statement-breakpoint
ALTER TABLE "tenants" RENAME COLUMN "userId" TO "user_id";--> statement-breakpoint
ALTER TABLE "tenants" RENAME COLUMN "emergencyContact" TO "emergency_contact";--> statement-breakpoint
ALTER TABLE "tenants" RENAME COLUMN "emergencyPhone" TO "emergency_phone";--> statement-breakpoint
ALTER TABLE "tenants" RENAME COLUMN "createdAt" TO "created_at";--> statement-breakpoint
ALTER TABLE "tenants" RENAME COLUMN "updatedAt" TO "updated_at";--> statement-breakpoint
ALTER TABLE "tenants" RENAME COLUMN "deletedAt" TO "deleted_at";--> statement-breakpoint
ALTER TABLE "users" RENAME COLUMN "firstName" TO "first_name";--> statement-breakpoint
ALTER TABLE "users" RENAME COLUMN "lastName" TO "last_name";--> statement-breakpoint
ALTER TABLE "users" RENAME COLUMN "middleName" TO "middle_name";--> statement-breakpoint
ALTER TABLE "users" RENAME COLUMN "dateOfBirth" TO "date_of_birth";--> statement-breakpoint
ALTER TABLE "users" RENAME COLUMN "isActive" TO "is_active";--> statement-breakpoint
ALTER TABLE "users" RENAME COLUMN "createdAt" TO "created_at";--> statement-breakpoint
ALTER TABLE "users" RENAME COLUMN "updatedAt" TO "updated_at";--> statement-breakpoint
ALTER TABLE "users" RENAME COLUMN "deletedAt" TO "deleted_at";--> statement-breakpoint
ALTER TABLE "employees" DROP CONSTRAINT "employees_userId_users_id_fk";
--> statement-breakpoint
ALTER TABLE "maintenance_requests" DROP CONSTRAINT "maintenance_requests_propertyId_properties_id_fk";
--> statement-breakpoint
ALTER TABLE "maintenance_requests" DROP CONSTRAINT "maintenance_requests_tenantId_tenants_id_fk";
--> statement-breakpoint
ALTER TABLE "owners" DROP CONSTRAINT "owners_userId_users_id_fk";
--> statement-breakpoint
ALTER TABLE "payments" DROP CONSTRAINT "payments_rentalId_rental_agreements_id_fk";
--> statement-breakpoint
ALTER TABLE "properties" DROP CONSTRAINT "properties_ownerId_owners_id_fk";
--> statement-breakpoint
ALTER TABLE "properties" DROP CONSTRAINT "properties_managerId_employees_id_fk";
--> statement-breakpoint
ALTER TABLE "rental_agreements" DROP CONSTRAINT "rental_agreements_propertyId_properties_id_fk";
--> statement-breakpoint
ALTER TABLE "rental_agreements" DROP CONSTRAINT "rental_agreements_tenantId_tenants_id_fk";
--> statement-breakpoint
ALTER TABLE "tenants" DROP CONSTRAINT "tenants_userId_users_id_fk";
--> statement-breakpoint
ALTER TABLE "employees" ADD CONSTRAINT "employees_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "maintenance_requests" ADD CONSTRAINT "maintenance_requests_property_id_properties_id_fk" FOREIGN KEY ("property_id") REFERENCES "public"."properties"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "maintenance_requests" ADD CONSTRAINT "maintenance_requests_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "owners" ADD CONSTRAINT "owners_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payments" ADD CONSTRAINT "payments_rental_id_rental_agreements_id_fk" FOREIGN KEY ("rental_id") REFERENCES "public"."rental_agreements"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "properties" ADD CONSTRAINT "properties_owner_id_owners_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."owners"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "properties" ADD CONSTRAINT "properties_manager_id_employees_id_fk" FOREIGN KEY ("manager_id") REFERENCES "public"."employees"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "rental_agreements" ADD CONSTRAINT "rental_agreements_property_id_properties_id_fk" FOREIGN KEY ("property_id") REFERENCES "public"."properties"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "rental_agreements" ADD CONSTRAINT "rental_agreements_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tenants" ADD CONSTRAINT "tenants_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;