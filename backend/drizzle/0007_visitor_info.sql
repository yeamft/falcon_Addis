ALTER TABLE "places" ADD COLUMN "good_for" text[] DEFAULT '{}'::text[] NOT NULL;--> statement-breakpoint
ALTER TABLE "places" ADD COLUMN "parking" text;--> statement-breakpoint
ALTER TABLE "places" ADD COLUMN "wifi" text;--> statement-breakpoint
ALTER TABLE "places" ADD COLUMN "phone_verified_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "places" ADD COLUMN "last_verified_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "places" ADD COLUMN "last_verified_by" uuid;--> statement-breakpoint
ALTER TABLE "places" ADD CONSTRAINT "places_last_verified_by_users_id_fk" FOREIGN KEY ("last_verified_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "places" ADD CONSTRAINT "places_parking" CHECK ("places"."parking" is null or "places"."parking" in ('none', 'street', 'free', 'paid'));--> statement-breakpoint
ALTER TABLE "places" ADD CONSTRAINT "places_wifi" CHECK ("places"."wifi" is null or "places"."wifi" in ('none', 'slow', 'good', 'fast'));