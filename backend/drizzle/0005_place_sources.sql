ALTER TABLE "places" ADD COLUMN "phone" text;--> statement-breakpoint
ALTER TABLE "places" ADD COLUMN "website" text;--> statement-breakpoint
ALTER TABLE "places" ADD COLUMN "source" text DEFAULT 'manual' NOT NULL;--> statement-breakpoint
ALTER TABLE "places" ADD COLUMN "source_id" text;--> statement-breakpoint
ALTER TABLE "places" ADD COLUMN "source_license" text;--> statement-breakpoint
CREATE UNIQUE INDEX "places_source_key" ON "places" USING btree ("source","source_id") WHERE "places"."source_id" is not null;