ALTER TYPE "UserRole" ADD VALUE 'ADMIN';

CREATE TABLE "service_categories" (
    "id" UUID NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "slug" VARCHAR(120) NOT NULL,
    "description" VARCHAR(300),
    "icon" VARCHAR(32) NOT NULL DEFAULT 'medical',
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "service_categories_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "service_categories_slug_key" ON "service_categories"("slug");
CREATE INDEX "service_categories_is_active_name_idx" ON "service_categories"("is_active", "name");

INSERT INTO "service_categories" ("id", "name", "slug", "description", "icon") VALUES
('00000000-0000-4000-8000-000000000001', 'Hospitals & Ambulances', 'hospitals-&-ambulances', 'Hospitals, clinics and ambulance services.', 'ambulance'),
('00000000-0000-4000-8000-000000000002', 'Blood Banks & Blood Donors', 'blood-banks-&-blood-donors', 'Blood banks and blood donation support.', 'blood'),
('00000000-0000-4000-8000-000000000003', 'Doctors & Clinics', 'doctors-&-clinics', 'Doctors, clinics and medical consultations.', 'doctor'),
('00000000-0000-4000-8000-000000000004', 'Pharmacies', 'pharmacies', 'Pharmacies and medicine services.', 'pharmacy'),
('00000000-0000-4000-8000-000000000005', 'Emergency Transport', 'emergency-transport', 'Urgent patient and emergency transport.', 'ambulance'),
('00000000-0000-4000-8000-000000000006', 'Disaster Protection & Rescue', 'disaster-protection-&-rescue', 'Disaster preparedness, protection and rescue.', 'rescue');
