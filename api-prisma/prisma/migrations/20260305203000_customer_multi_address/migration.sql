-- CreateEnum
CREATE TYPE "AddressOrigin" AS ENUM ('CUSTOMER', 'SUPPLIER');

-- AlterTable
ALTER TABLE "Address"
  ADD COLUMN "origin" "AddressOrigin",
  ADD COLUMN "customerId" TEXT;

-- Backfill origin from existing relations
UPDATE "Address" a
SET "origin" = CASE
  WHEN EXISTS (SELECT 1 FROM "Supplier" s WHERE s."addressId" = a."id") THEN 'SUPPLIER'::"AddressOrigin"
  ELSE 'CUSTOMER'::"AddressOrigin"
END;

-- Backfill customerId from old 1:1 relation
UPDATE "Address" a
SET "customerId" = c."id"
FROM "Customer" c
WHERE c."addressId" = a."id";

-- Ensure required columns are non-null
UPDATE "Address" SET "number" = '' WHERE "number" IS NULL;
UPDATE "Address" SET "district" = '' WHERE "district" IS NULL;

ALTER TABLE "Address"
  ALTER COLUMN "number" SET NOT NULL,
  ALTER COLUMN "district" SET NOT NULL,
  ALTER COLUMN "origin" SET NOT NULL;

-- Remove old Customer -> Address direct relation
ALTER TABLE "Customer" DROP CONSTRAINT "Customer_addressId_fkey";
DROP INDEX "Customer_addressId_key";
ALTER TABLE "Customer" DROP COLUMN "addressId";

-- Add new Address -> Customer relation (1:N)
CREATE INDEX "Address_customerId_idx" ON "Address"("customerId");
ALTER TABLE "Address"
  ADD CONSTRAINT "Address_customerId_fkey"
  FOREIGN KEY ("customerId") REFERENCES "Customer"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;
