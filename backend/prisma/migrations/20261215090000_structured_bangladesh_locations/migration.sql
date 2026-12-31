ALTER TABLE "volunteer_profiles"
  ADD COLUMN "division" VARCHAR(80),
  ADD COLUMN "district" VARCHAR(100),
  ADD COLUMN "upazila" VARCHAR(100);

ALTER TABLE "users"
  ADD COLUMN "location" VARCHAR(160),
  ADD COLUMN "division" VARCHAR(80),
  ADD COLUMN "district" VARCHAR(100),
  ADD COLUMN "upazila" VARCHAR(100);

ALTER TABLE "organization_profiles"
  ADD COLUMN "division" VARCHAR(80),
  ADD COLUMN "district" VARCHAR(100),
  ADD COLUMN "upazila" VARCHAR(100);

ALTER TABLE "paid_service_profiles"
  ADD COLUMN "division" VARCHAR(80),
  ADD COLUMN "district" VARCHAR(100),
  ADD COLUMN "upazila" VARCHAR(100);

ALTER TABLE "organization_posts"
  ADD COLUMN "division" VARCHAR(80),
  ADD COLUMN "district" VARCHAR(100),
  ADD COLUMN "upazila" VARCHAR(100);

CREATE INDEX "volunteer_profiles_division_district_upazila_idx" ON "volunteer_profiles"("division", "district", "upazila");
CREATE INDEX "organization_profiles_division_district_upazila_idx" ON "organization_profiles"("division", "district", "upazila");
CREATE INDEX "paid_service_profiles_division_district_upazila_idx" ON "paid_service_profiles"("division", "district", "upazila");
