CREATE TYPE "OrganizationCommunityMemberStatus" AS ENUM ('ACTIVE', 'REMOVED');
CREATE TYPE "OrganizationHelpTicketStatus" AS ENUM ('OPEN', 'HELP_IN_PROGRESS', 'NEEDS_MORE_HELP', 'RESOLVED', 'CLOSED');

CREATE TABLE "organization_community_members" (
  "id" UUID NOT NULL,
  "organization_id" UUID NOT NULL,
  "user_id" UUID NOT NULL,
  "status" "OrganizationCommunityMemberStatus" NOT NULL DEFAULT 'ACTIVE',
  "joined_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "removed_at" TIMESTAMP(3),
  CONSTRAINT "organization_community_members_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "organization_community_messages" (
  "id" UUID NOT NULL,
  "organization_id" UUID NOT NULL,
  "sender_id" UUID NOT NULL,
  "body" VARCHAR(2000) NOT NULL,
  "pinned_at" TIMESTAMP(3),
  "pinned_by_id" UUID,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "organization_community_messages_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "organization_help_tickets" (
  "id" UUID NOT NULL,
  "organization_id" UUID NOT NULL,
  "creator_id" UUID NOT NULL,
  "title" VARCHAR(120) NOT NULL,
  "description" VARCHAR(2000) NOT NULL,
  "status" "OrganizationHelpTicketStatus" NOT NULL DEFAULT 'OPEN',
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "organization_help_tickets_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "organization_help_ticket_helpers" (
  "id" UUID NOT NULL,
  "ticket_id" UUID NOT NULL,
  "user_id" UUID NOT NULL,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "organization_help_ticket_helpers_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "organization_community_members_organization_id_user_id_key" ON "organization_community_members"("organization_id", "user_id");
CREATE INDEX "organization_community_members_organization_id_status_joined_at_idx" ON "organization_community_members"("organization_id", "status", "joined_at");
CREATE INDEX "organization_community_messages_organization_id_created_at_idx" ON "organization_community_messages"("organization_id", "created_at");
CREATE INDEX "organization_community_messages_organization_id_pinned_at_idx" ON "organization_community_messages"("organization_id", "pinned_at");
CREATE INDEX "organization_help_tickets_organization_id_created_at_idx" ON "organization_help_tickets"("organization_id", "created_at");
CREATE INDEX "organization_help_tickets_creator_id_updated_at_idx" ON "organization_help_tickets"("creator_id", "updated_at");
CREATE UNIQUE INDEX "organization_help_ticket_helpers_ticket_id_user_id_key" ON "organization_help_ticket_helpers"("ticket_id", "user_id");
CREATE INDEX "organization_help_ticket_helpers_user_id_created_at_idx" ON "organization_help_ticket_helpers"("user_id", "created_at");

ALTER TABLE "organization_community_members" ADD CONSTRAINT "organization_community_members_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organization_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "organization_community_members" ADD CONSTRAINT "organization_community_members_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "organization_community_messages" ADD CONSTRAINT "organization_community_messages_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organization_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "organization_community_messages" ADD CONSTRAINT "organization_community_messages_sender_id_fkey" FOREIGN KEY ("sender_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "organization_community_messages" ADD CONSTRAINT "organization_community_messages_pinned_by_id_fkey" FOREIGN KEY ("pinned_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "organization_help_tickets" ADD CONSTRAINT "organization_help_tickets_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organization_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "organization_help_tickets" ADD CONSTRAINT "organization_help_tickets_creator_id_fkey" FOREIGN KEY ("creator_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "organization_help_ticket_helpers" ADD CONSTRAINT "organization_help_ticket_helpers_ticket_id_fkey" FOREIGN KEY ("ticket_id") REFERENCES "organization_help_tickets"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "organization_help_ticket_helpers" ADD CONSTRAINT "organization_help_ticket_helpers_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
