ALTER TABLE "saved_places" ADD COLUMN "reminded_for" timestamp with time zone;--> statement-breakpoint
CREATE INDEX "saved_places_place_idx" ON "saved_places" USING btree ("place_id");