-- Rename Address.customerId -> personId when column exists
DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_name = 'Address' AND column_name = 'customerId'
  ) THEN
    ALTER TABLE "Address" RENAME COLUMN "customerId" TO "personId";
  END IF;
END $$;

-- Drop old customer FK if present (now personId is polymorphic)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.table_constraints
    WHERE table_name = 'Address' AND constraint_name = 'Address_customerId_fkey'
  ) THEN
    ALTER TABLE "Address" DROP CONSTRAINT "Address_customerId_fkey";
  END IF;
END $$;

-- Ensure personId exists (fresh db safety)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_name = 'Address' AND column_name = 'personId'
  ) THEN
    ALTER TABLE "Address" ADD COLUMN "personId" TEXT;
  END IF;
END $$;

-- Migrate Supplier old 1:1 address relation to polymorphic personId
DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_name = 'Supplier' AND column_name = 'addressId'
  ) THEN
    UPDATE "Address" a
    SET "personId" = s."id",
        "origin" = 'SUPPLIER'::"AddressOrigin"
    FROM "Supplier" s
    WHERE s."addressId" = a."id";

    -- Drop FK and unique index from old 1:1 model
    IF EXISTS (
      SELECT 1
      FROM information_schema.table_constraints
      WHERE table_name = 'Supplier' AND constraint_name = 'Supplier_addressId_fkey'
    ) THEN
      ALTER TABLE "Supplier" DROP CONSTRAINT "Supplier_addressId_fkey";
    END IF;

    IF EXISTS (
      SELECT 1
      FROM pg_indexes
      WHERE tablename = 'Supplier' AND indexname = 'Supplier_addressId_key'
    ) THEN
      DROP INDEX "Supplier_addressId_key";
    END IF;

    ALTER TABLE "Supplier" DROP COLUMN "addressId";
  END IF;
END $$;

-- Normalize supplier nullable fields now required by domain rules
UPDATE "Supplier" SET "phone" = '' WHERE "phone" IS NULL;
UPDATE "Supplier" SET "accountManager" = '' WHERE "accountManager" IS NULL;

ALTER TABLE "Supplier"
  ALTER COLUMN "phone" SET NOT NULL,
  ALTER COLUMN "accountManager" SET NOT NULL;

-- Helpful indexes for polymorphic lookup
CREATE INDEX IF NOT EXISTS "Address_personId_idx" ON "Address"("personId");
CREATE INDEX IF NOT EXISTS "Address_origin_personId_idx" ON "Address"("origin", "personId");
