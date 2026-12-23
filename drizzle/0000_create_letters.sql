CREATE TABLE "letters" (
	"id" text PRIMARY KEY NOT NULL,
	"salt" text NOT NULL,
	"sealed" text NOT NULL,
	"passcode_check" text NOT NULL,
	"failed_tries" integer DEFAULT 0 NOT NULL,
	"locked_until" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
