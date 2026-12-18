CREATE TYPE "public"."listing_visibility" AS ENUM('public', 'unlisted');--> statement-breakpoint
CREATE TYPE "public"."wave_trigger" AS ENUM('default', 'date', 'sell_out');--> statement-breakpoint
CREATE TABLE "ticket_types" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"place_id" text NOT NULL,
	"name" text NOT NULL,
	"description" text,
	"position" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "ticket_types_name_len" CHECK (char_length("ticket_types"."name") between 1 and 60)
);
--> statement-breakpoint
CREATE TABLE "ticket_waves" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"ticket_type_id" uuid NOT NULL,
	"position" integer NOT NULL,
	"name" text NOT NULL,
	"description" text,
	"price" numeric(12, 2) NOT NULL,
	"currency" char(3) DEFAULT 'ETB' NOT NULL,
	"quantity" integer NOT NULL,
	"max_per_order" integer,
	"trigger" "wave_trigger" NOT NULL,
	"starts_at" timestamp with time zone,
	"sold" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "ticket_waves_price_non_negative" CHECK ("ticket_waves"."price" >= 0),
	CONSTRAINT "ticket_waves_quantity_positive" CHECK ("ticket_waves"."quantity" > 0),
	CONSTRAINT "ticket_waves_sold_range" CHECK ("ticket_waves"."sold" >= 0 and "ticket_waves"."sold" <= "ticket_waves"."quantity"),
	CONSTRAINT "ticket_waves_max_per_order" CHECK ("ticket_waves"."max_per_order" is null or "ticket_waves"."max_per_order" > 0),
	CONSTRAINT "ticket_waves_date_has_start" CHECK ("ticket_waves"."trigger" <> 'date' or "ticket_waves"."starts_at" is not null)
);
--> statement-breakpoint
ALTER TABLE "places" ADD COLUMN "visibility" "listing_visibility" DEFAULT 'public' NOT NULL;--> statement-breakpoint
ALTER TABLE "places" ADD COLUMN "images" text[] DEFAULT '{}'::text[] NOT NULL;--> statement-breakpoint
ALTER TABLE "places" ADD COLUMN "tags" text[] DEFAULT '{}'::text[] NOT NULL;--> statement-breakpoint
ALTER TABLE "places" ADD COLUMN "starts_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "places" ADD COLUMN "ends_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "places" ADD COLUMN "venue_name" text;--> statement-breakpoint
ALTER TABLE "places" ADD COLUMN "address" text;--> statement-breakpoint
ALTER TABLE "places" ADD COLUMN "city" text;--> statement-breakpoint
ALTER TABLE "places" ADD COLUMN "country" text;--> statement-breakpoint
ALTER TABLE "places" ADD COLUMN "map_url" text;--> statement-breakpoint
ALTER TABLE "places" ADD COLUMN "capacity" integer;--> statement-breakpoint
ALTER TABLE "places" ADD COLUMN "min_age" integer;--> statement-breakpoint
ALTER TABLE "places" ADD COLUMN "max_age" integer;--> statement-breakpoint
ALTER TABLE "ticket_types" ADD CONSTRAINT "ticket_types_place_id_places_id_fk" FOREIGN KEY ("place_id") REFERENCES "public"."places"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ticket_waves" ADD CONSTRAINT "ticket_waves_ticket_type_id_ticket_types_id_fk" FOREIGN KEY ("ticket_type_id") REFERENCES "public"."ticket_types"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "ticket_types_place_idx" ON "ticket_types" USING btree ("place_id","position");--> statement-breakpoint
CREATE UNIQUE INDEX "ticket_waves_type_position_key" ON "ticket_waves" USING btree ("ticket_type_id","position");--> statement-breakpoint
CREATE INDEX "places_kind_starts_idx" ON "places" USING btree ("kind","starts_at");--> statement-breakpoint
ALTER TABLE "places" ADD CONSTRAINT "places_capacity_positive" CHECK ("places"."capacity" is null or "places"."capacity" > 0);--> statement-breakpoint
ALTER TABLE "places" ADD CONSTRAINT "places_age_range" CHECK (("places"."min_age" is null or "places"."min_age" between 0 and 120) and ("places"."max_age" is null or "places"."max_age" between 0 and 120)
        and ("places"."min_age" is null or "places"."max_age" is null or "places"."max_age" >= "places"."min_age"));--> statement-breakpoint
ALTER TABLE "places" ADD CONSTRAINT "places_ends_after_starts" CHECK ("places"."ends_at" is null or "places"."starts_at" is null or "places"."ends_at" > "places"."starts_at");