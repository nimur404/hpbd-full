CREATE TYPE "OrganizationPostType" AS ENUM ('OFFER', 'REQUEST');

CREATE TABLE "organization_follows" (
    "id" UUID NOT NULL,
    "organization_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "organization_follows_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "organization_posts" (
    "id" UUID NOT NULL,
    "organization_id" UUID NOT NULL,
    "author_id" UUID NOT NULL,
    "type" "OrganizationPostType" NOT NULL,
    "title" VARCHAR(90) NOT NULL,
    "category" VARCHAR(50),
    "description" VARCHAR(1000) NOT NULL,
    "area" VARCHAR(80),
    "contact" VARCHAR(100),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "organization_posts_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "organization_follows_organization_id_user_id_key" ON "organization_follows"("organization_id", "user_id");
CREATE INDEX "organization_follows_user_id_idx" ON "organization_follows"("user_id");
CREATE INDEX "organization_posts_organization_id_created_at_idx" ON "organization_posts"("organization_id", "created_at");

ALTER TABLE "organization_follows" ADD CONSTRAINT "organization_follows_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organization_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "organization_follows" ADD CONSTRAINT "organization_follows_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "organization_posts" ADD CONSTRAINT "organization_posts_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organization_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "organization_posts" ADD CONSTRAINT "organization_posts_author_id_fkey" FOREIGN KEY ("author_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
