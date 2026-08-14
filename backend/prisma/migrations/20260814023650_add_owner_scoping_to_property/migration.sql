-- AlterTable
ALTER TABLE "properties" ADD COLUMN "ownerId" TEXT;

-- Backfill legacy properties to the earliest ADMIN account. Abort explicitly if
-- legacy properties exist but no owner can be assigned.
DO $$
DECLARE
  first_admin_id TEXT;
BEGIN
  SELECT "id" INTO first_admin_id
  FROM "users"
  WHERE "role" = 'ADMIN'
  ORDER BY "createdAt" ASC
  LIMIT 1;

  IF first_admin_id IS NULL AND EXISTS (SELECT 1 FROM "properties") THEN
    RAISE EXCEPTION 'Cannot backfill properties.ownerId: no ADMIN user exists';
  END IF;

  UPDATE "properties"
  SET "ownerId" = first_admin_id
  WHERE "ownerId" IS NULL;
END $$;

ALTER TABLE "properties" ALTER COLUMN "ownerId" SET NOT NULL;

-- CreateIndex
CREATE INDEX "properties_ownerId_idx" ON "properties"("ownerId");

-- AddForeignKey
ALTER TABLE "properties" ADD CONSTRAINT "properties_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
