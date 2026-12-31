CREATE TABLE "call_history" (
  "call_id" VARCHAR(100) NOT NULL,
  "conversation_id" UUID NOT NULL,
  "caller_id" UUID NOT NULL,
  "recipient_id" UUID NOT NULL,
  "media_type" VARCHAR(10) NOT NULL,
  "state" VARCHAR(16) NOT NULL DEFAULT 'ringing',
  "started_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "answered_at" TIMESTAMP(3),
  "ended_at" TIMESTAMP(3),
  "end_reason" VARCHAR(20),
  CONSTRAINT "call_history_pkey" PRIMARY KEY ("call_id"),
  CONSTRAINT "call_history_conversation_id_fkey" FOREIGN KEY ("conversation_id") REFERENCES "conversations"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "call_history_caller_id_fkey" FOREIGN KEY ("caller_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "call_history_recipient_id_fkey" FOREIGN KEY ("recipient_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "call_history_conversation_id_started_at_idx" ON "call_history"("conversation_id", "started_at");
