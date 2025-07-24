CREATE TABLE "emails" (
	"id" uuid PRIMARY KEY NOT NULL,
	"payload" text NOT NULL,
	"type" varchar(100) NOT NULL,
	"status" varchar(50) DEFAULT 'pending' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "blacklisted_refresh_tokens" DROP COLUMN "blacklisted_at";