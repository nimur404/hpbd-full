ALTER TABLE "volunteer_profiles" ADD COLUMN "blood_groups" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];
ALTER TABLE "paid_service_profiles" ADD COLUMN "blood_groups" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];
ALTER TABLE "organization_profiles" ADD COLUMN "blood_groups" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];
