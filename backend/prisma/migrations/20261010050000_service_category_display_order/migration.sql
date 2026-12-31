ALTER TABLE "service_categories"
ADD COLUMN "display_order" INTEGER NOT NULL DEFAULT 0;

DROP INDEX IF EXISTS "service_categories_is_active_name_idx";
CREATE INDEX "service_categories_is_active_display_order_name_idx"
ON "service_categories"("is_active", "display_order", "name");
