ALTER TYPE "UserRole" ADD VALUE 'PAID_SERVICE';

CREATE TABLE "paid_service_profiles" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "phone" VARCHAR(32) NOT NULL,
    "location" VARCHAR(160) NOT NULL,
    "description" VARCHAR(1000) NOT NULL,
    "services" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    "pricing_details" VARCHAR(255),
    "is_available" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "paid_service_profiles_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "paid_service_profiles_user_id_key" ON "paid_service_profiles"("user_id");
CREATE INDEX "paid_service_profiles_location_idx" ON "paid_service_profiles"("location");
CREATE INDEX "paid_service_profiles_is_available_idx" ON "paid_service_profiles"("is_available");
ALTER TABLE "paid_service_profiles" ADD CONSTRAINT "paid_service_profiles_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
