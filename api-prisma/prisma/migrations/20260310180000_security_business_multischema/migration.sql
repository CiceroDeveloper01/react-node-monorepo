CREATE SCHEMA IF NOT EXISTS "Business";
CREATE SCHEMA IF NOT EXISTS "Security";

ALTER TYPE "public"."AddressOrigin" SET SCHEMA "Business";
ALTER TYPE "public"."UserStatus" SET SCHEMA "Security";

ALTER TABLE "public"."Address" SET SCHEMA "Business";
ALTER TABLE "public"."Supplier" SET SCHEMA "Business";
ALTER TABLE "public"."Customer" SET SCHEMA "Business";
ALTER TABLE "public"."Category" SET SCHEMA "Business";
ALTER TABLE "public"."Product" SET SCHEMA "Business";
ALTER TABLE "public"."SupplierProduct" SET SCHEMA "Business";
ALTER TABLE "public"."PaymentTerm" SET SCHEMA "Business";
ALTER TABLE "public"."SupplierPaymentTerm" SET SCHEMA "Business";

ALTER TABLE "public"."User" SET SCHEMA "Security";
ALTER TABLE "public"."Role" SET SCHEMA "Security";
ALTER TABLE "public"."Permission" SET SCHEMA "Security";
ALTER TABLE "public"."UserRole" SET SCHEMA "Security";
ALTER TABLE "public"."RolePermission" SET SCHEMA "Security";
ALTER TABLE "public"."RefreshToken" SET SCHEMA "Security";
ALTER TABLE "public"."AuditLog" SET SCHEMA "Security";

ALTER TABLE "Security"."User"
ADD COLUMN "name" TEXT;

UPDATE "Security"."User"
SET "name" = CASE
  WHEN split_part(email, '@', 1) <> '' THEN split_part(email, '@', 1)
  ELSE 'User'
END
WHERE "name" IS NULL;

ALTER TABLE "Security"."User"
ALTER COLUMN "name" SET NOT NULL;
