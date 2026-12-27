CREATE TABLE "salah_answers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"day" smallint NOT NULL,
	"answer" text,
	"created_on" date DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "salah_answers" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
REVOKE ALL ON TABLE "salah_answers" FROM anon, authenticated;
