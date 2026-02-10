CREATE TYPE "public"."maintenance_priority" AS ENUM('low', 'normal', 'high');--> statement-breakpoint
CREATE TYPE "public"."rental_status" AS ENUM('active', 'terminated', 'pending');--> statement-breakpoint
ALTER TABLE "maintenance_requests" ALTER COLUMN "priority" SET DEFAULT 'normal'::"public"."maintenance_priority";--> statement-breakpoint
ALTER TABLE "maintenance_requests" ALTER COLUMN "priority" SET DATA TYPE "public"."maintenance_priority" USING "priority"::"public"."maintenance_priority";--> statement-breakpoint
ALTER TABLE "rental_agreements" ALTER COLUMN "status" SET DEFAULT 'active'::"public"."rental_status";--> statement-breakpoint
ALTER TABLE "rental_agreements" ALTER COLUMN "status" SET DATA TYPE "public"."rental_status" USING "status"::"public"."rental_status";--> statement-breakpoint
ALTER TABLE "rental_agreements" ALTER COLUMN "status" SET NOT NULL;