CREATE TABLE "bot_reminders" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"telegram_user_id" text NOT NULL,
	"place_id" text NOT NULL,
	"remind_at" timestamp with time zone NOT NULL,
	"sent_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "bot_reminders" ADD CONSTRAINT "bot_reminders_place_id_places_id_fk" FOREIGN KEY ("place_id") REFERENCES "public"."places"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "bot_reminders_user_place_key" ON "bot_reminders" USING btree ("telegram_user_id","place_id");--> statement-breakpoint
CREATE INDEX "bot_reminders_due_idx" ON "bot_reminders" USING btree ("remind_at") WHERE "bot_reminders"."sent_at" is null;