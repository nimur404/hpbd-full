CREATE TABLE "service_stations" (
  "id" UUID NOT NULL,
  "category_id" UUID NOT NULL,
  "name" VARCHAR(160) NOT NULL,
  "phone" VARCHAR(32) NOT NULL,
  "alternate_phone" VARCHAR(32),
  "email" VARCHAR(254),
  "address" VARCHAR(300),
  "division" VARCHAR(80) NOT NULL,
  "district" VARCHAR(100) NOT NULL,
  "upazila" VARCHAR(100) NOT NULL,
  "is_active" BOOLEAN NOT NULL DEFAULT true,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "service_stations_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "service_stations_category_id_is_active_name_idx" ON "service_stations"("category_id", "is_active", "name");
CREATE INDEX "service_stations_division_district_upazila_idx" ON "service_stations"("division", "district", "upazila");
ALTER TABLE "service_stations" ADD CONSTRAINT "service_stations_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "service_categories"("id") ON DELETE CASCADE ON UPDATE CASCADE;
