CREATE TYPE "public"."bounty_status" AS ENUM('open', 'claimed', 'submitted', 'approved');--> statement-breakpoint
CREATE TYPE "public"."crowd_level" AS ENUM('quiet', 'lively', 'packed');--> statement-breakpoint
CREATE TYPE "public"."member_role" AS ENUM('owner', 'admin', 'editor', 'viewer');--> statement-breakpoint
CREATE TYPE "public"."org_type" AS ENUM('business', 'organizer');--> statement-breakpoint
CREATE TYPE "public"."place_kind" AS ENUM('place', 'event');--> statement-breakpoint
CREATE TYPE "public"."place_status" AS ENUM('active', 'pending', 'archived');--> statement-breakpoint
CREATE TYPE "public"."price_audience" AS ENUM('all', 'adult', 'child', 'local', 'foreign');--> statement-breakpoint
CREATE TYPE "public"."price_source" AS ENUM('business', 'scout', 'admin', 'user');--> statement-breakpoint
CREATE TYPE "public"."price_verification" AS ENUM('verified', 'owner_reported', 'unverified');--> statement-breakpoint
CREATE TYPE "public"."pricing_type" AS ENUM('FREE', 'FIXED', 'RANGE', 'PER_PERSON', 'PER_GROUP', 'PER_HOUR', 'PER_NIGHT', 'MENU_BASED', 'VARIABLE');--> statement-breakpoint
CREATE TYPE "public"."report_status" AS ENUM('open', 'resolved');--> statement-breakpoint
CREATE TYPE "public"."review_status" AS ENUM('pending', 'approved', 'rejected');--> statement-breakpoint
CREATE TYPE "public"."signal_status" AS ENUM('on', 'off', 'unknown');--> statement-breakpoint
CREATE TYPE "public"."user_role" AS ENUM('customer', 'scout', 'business', 'admin', 'organizer');--> statement-breakpoint
CREATE TABLE "audit_log" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"actor_id" uuid,
	"organization_id" uuid,
	"action" text NOT NULL,
	"entity_type" text NOT NULL,
	"entity_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "bounties" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" text NOT NULL,
	"neighborhood" text NOT NULL,
	"place_id" text,
	"reward" integer NOT NULL,
	"status" "bounty_status" DEFAULT 'open' NOT NULL,
	"claimed_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "bounties_reward_non_negative" CHECK ("bounties"."reward" >= 0)
);
--> statement-breakpoint
CREATE TABLE "business_listings" (
	"place_id" text PRIMARY KEY NOT NULL,
	"organization_id" uuid NOT NULL,
	"is_open" boolean DEFAULT true NOT NULL,
	"crowd" "crowd_level" DEFAULT 'quiet' NOT NULL,
	"power_status" "signal_status" DEFAULT 'unknown' NOT NULL,
	"wifi_status" "signal_status" DEFAULT 'unknown' NOT NULL,
	"views" integer DEFAULT 0 NOT NULL,
	"navigations" integer DEFAULT 0 NOT NULL,
	"check_ins" integer DEFAULT 0 NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "check_ins" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"place_id" text NOT NULL,
	"user_id" uuid NOT NULL,
	"note" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "organization_members" (
	"organization_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"role" "member_role" DEFAULT 'editor' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "organization_members_organization_id_user_id_pk" PRIMARY KEY("organization_id","user_id")
);
--> statement-breakpoint
CREATE TABLE "organizations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"type" "org_type" NOT NULL,
	"phone" text,
	"neighborhood" text,
	"suspended_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "place_prices" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"place_id" text NOT NULL,
	"label" text NOT NULL,
	"pricing_type" "pricing_type" NOT NULL,
	"currency" char(3) DEFAULT 'ETB' NOT NULL,
	"min_price" numeric(12, 2),
	"max_price" numeric(12, 2),
	"weekend_min_price" numeric(12, 2),
	"weekend_max_price" numeric(12, 2),
	"unit" text DEFAULT 'person' NOT NULL,
	"audience" "price_audience" DEFAULT 'all' NOT NULL,
	"group_size" integer,
	"is_optional" boolean DEFAULT false NOT NULL,
	"notes" text,
	"verification_status" "price_verification" DEFAULT 'unverified' NOT NULL,
	"source" "price_source" DEFAULT 'admin' NOT NULL,
	"last_verified_at" timestamp with time zone,
	"updated_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "place_prices_label_len" CHECK (char_length("place_prices"."label") between 1 and 80),
	CONSTRAINT "place_prices_non_negative" CHECK (coalesce("place_prices"."min_price", 0) >= 0 and coalesce("place_prices"."max_price", 0) >= 0
        and coalesce("place_prices"."weekend_min_price", 0) >= 0 and coalesce("place_prices"."weekend_max_price", 0) >= 0),
	CONSTRAINT "place_prices_min_le_max" CHECK ("place_prices"."max_price" is null or "place_prices"."min_price" is null or "place_prices"."max_price" >= "place_prices"."min_price"),
	CONSTRAINT "place_prices_weekend_min_le_max" CHECK ("place_prices"."weekend_max_price" is null or "place_prices"."weekend_min_price" is null or "place_prices"."weekend_max_price" >= "place_prices"."weekend_min_price"),
	CONSTRAINT "place_prices_free_is_zero" CHECK ("place_prices"."pricing_type" <> 'FREE' or (coalesce("place_prices"."min_price", 0) = 0 and coalesce("place_prices"."max_price", 0) = 0)),
	CONSTRAINT "place_prices_paid_has_min" CHECK ("place_prices"."pricing_type" = 'FREE' or "place_prices"."min_price" is not null),
	CONSTRAINT "place_prices_group_has_size" CHECK ("place_prices"."pricing_type" <> 'PER_GROUP' or "place_prices"."group_size" is not null),
	CONSTRAINT "place_prices_group_size_positive" CHECK ("place_prices"."group_size" is null or "place_prices"."group_size" > 0)
);
--> statement-breakpoint
CREATE TABLE "place_reviews" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"place_id" text NOT NULL,
	"user_id" uuid NOT NULL,
	"author" text NOT NULL,
	"text" text NOT NULL,
	"rating" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "place_reviews_rating_range" CHECK ("place_reviews"."rating" between 1 and 5)
);
--> statement-breakpoint
CREATE TABLE "places" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"neighborhood" text NOT NULL,
	"category" text NOT NULL,
	"kind" "place_kind" DEFAULT 'place' NOT NULL,
	"status" "place_status" DEFAULT 'active' NOT NULL,
	"description" text,
	"latitude" numeric(10, 7),
	"longitude" numeric(10, 7),
	"organization_id" uuid,
	"created_by" uuid,
	"event_date" text,
	"event_price" text,
	"rating_sum" integer DEFAULT 0 NOT NULL,
	"review_count" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "reports" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"place_id" text NOT NULL,
	"reporter_id" uuid,
	"type" text NOT NULL,
	"message" text NOT NULL,
	"bounty_created" boolean DEFAULT false NOT NULL,
	"status" "report_status" DEFAULT 'open' NOT NULL,
	"resolved_at" timestamp with time zone,
	"resolved_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "role_applications" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"password_hash" text NOT NULL,
	"requested_role" "org_type" NOT NULL,
	"organization_name" text NOT NULL,
	"phone" text,
	"neighborhood" text,
	"notes" text,
	"status" "review_status" DEFAULT 'pending' NOT NULL,
	"reviewed_at" timestamp with time zone,
	"reviewed_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "saved_places" (
	"user_id" uuid NOT NULL,
	"place_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "saved_places_user_id_place_id_pk" PRIMARY KEY("user_id","place_id")
);
--> statement-breakpoint
CREATE TABLE "scout_submissions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"bounty_id" uuid NOT NULL,
	"scout_id" uuid NOT NULL,
	"note" text NOT NULL,
	"status" "review_status" DEFAULT 'pending' NOT NULL,
	"reviewed_by" uuid,
	"reviewed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "trip_stops" (
	"trip_id" uuid NOT NULL,
	"position" integer NOT NULL,
	"place_id" text NOT NULL,
	CONSTRAINT "trip_stops_trip_id_position_pk" PRIMARY KEY("trip_id","position")
);
--> statement-breakpoint
CREATE TABLE "trips" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"owner_id" uuid NOT NULL,
	"title" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"password_hash" text NOT NULL,
	"role" "user_role" DEFAULT 'customer' NOT NULL,
	"neighborhood" text,
	"phone" text,
	"token_version" integer DEFAULT 0 NOT NULL,
	"last_login_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "audit_log" ADD CONSTRAINT "audit_log_actor_id_users_id_fk" FOREIGN KEY ("actor_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "audit_log" ADD CONSTRAINT "audit_log_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bounties" ADD CONSTRAINT "bounties_place_id_places_id_fk" FOREIGN KEY ("place_id") REFERENCES "public"."places"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bounties" ADD CONSTRAINT "bounties_claimed_by_users_id_fk" FOREIGN KEY ("claimed_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "business_listings" ADD CONSTRAINT "business_listings_place_id_places_id_fk" FOREIGN KEY ("place_id") REFERENCES "public"."places"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "business_listings" ADD CONSTRAINT "business_listings_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "check_ins" ADD CONSTRAINT "check_ins_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "organization_members" ADD CONSTRAINT "organization_members_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "organization_members" ADD CONSTRAINT "organization_members_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "place_prices" ADD CONSTRAINT "place_prices_place_id_places_id_fk" FOREIGN KEY ("place_id") REFERENCES "public"."places"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "place_prices" ADD CONSTRAINT "place_prices_updated_by_users_id_fk" FOREIGN KEY ("updated_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "place_reviews" ADD CONSTRAINT "place_reviews_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "places" ADD CONSTRAINT "places_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "places" ADD CONSTRAINT "places_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reports" ADD CONSTRAINT "reports_place_id_places_id_fk" FOREIGN KEY ("place_id") REFERENCES "public"."places"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reports" ADD CONSTRAINT "reports_reporter_id_users_id_fk" FOREIGN KEY ("reporter_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reports" ADD CONSTRAINT "reports_resolved_by_users_id_fk" FOREIGN KEY ("resolved_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "role_applications" ADD CONSTRAINT "role_applications_reviewed_by_users_id_fk" FOREIGN KEY ("reviewed_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "saved_places" ADD CONSTRAINT "saved_places_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "scout_submissions" ADD CONSTRAINT "scout_submissions_bounty_id_bounties_id_fk" FOREIGN KEY ("bounty_id") REFERENCES "public"."bounties"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "scout_submissions" ADD CONSTRAINT "scout_submissions_scout_id_users_id_fk" FOREIGN KEY ("scout_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "scout_submissions" ADD CONSTRAINT "scout_submissions_reviewed_by_users_id_fk" FOREIGN KEY ("reviewed_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "trip_stops" ADD CONSTRAINT "trip_stops_trip_id_trips_id_fk" FOREIGN KEY ("trip_id") REFERENCES "public"."trips"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "trips" ADD CONSTRAINT "trips_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "audit_log_org_idx" ON "audit_log" USING btree ("organization_id","created_at");--> statement-breakpoint
CREATE INDEX "audit_log_entity_idx" ON "audit_log" USING btree ("entity_type","entity_id");--> statement-breakpoint
CREATE INDEX "bounties_status_idx" ON "bounties" USING btree ("status","created_at");--> statement-breakpoint
CREATE INDEX "bounties_claimed_by_idx" ON "bounties" USING btree ("claimed_by");--> statement-breakpoint
CREATE INDEX "business_listings_org_idx" ON "business_listings" USING btree ("organization_id");--> statement-breakpoint
CREATE INDEX "check_ins_user_idx" ON "check_ins" USING btree ("user_id","created_at");--> statement-breakpoint
CREATE INDEX "organization_members_user_idx" ON "organization_members" USING btree ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "organizations_slug_key" ON "organizations" USING btree ("slug");--> statement-breakpoint
CREATE INDEX "place_prices_place_idx" ON "place_prices" USING btree ("place_id");--> statement-breakpoint
CREATE INDEX "place_prices_last_verified_idx" ON "place_prices" USING btree ("last_verified_at");--> statement-breakpoint
CREATE INDEX "place_reviews_place_idx" ON "place_reviews" USING btree ("place_id","created_at");--> statement-breakpoint
CREATE INDEX "place_reviews_user_idx" ON "place_reviews" USING btree ("user_id","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "place_reviews_user_place_key" ON "place_reviews" USING btree ("user_id","place_id");--> statement-breakpoint
CREATE INDEX "places_status_created_idx" ON "places" USING btree ("status","created_at","id");--> statement-breakpoint
CREATE INDEX "places_status_neighborhood_idx" ON "places" USING btree ("status","neighborhood");--> statement-breakpoint
CREATE INDEX "places_status_category_idx" ON "places" USING btree ("status","category");--> statement-breakpoint
CREATE INDEX "places_org_idx" ON "places" USING btree ("organization_id");--> statement-breakpoint
CREATE INDEX "places_created_by_idx" ON "places" USING btree ("created_by");--> statement-breakpoint
CREATE INDEX "reports_status_idx" ON "reports" USING btree ("status","created_at");--> statement-breakpoint
CREATE INDEX "reports_place_idx" ON "reports" USING btree ("place_id");--> statement-breakpoint
CREATE INDEX "role_applications_status_idx" ON "role_applications" USING btree ("status","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "role_applications_pending_email_key" ON "role_applications" USING btree ("email") WHERE "role_applications"."status" = 'pending';--> statement-breakpoint
CREATE INDEX "scout_submissions_status_idx" ON "scout_submissions" USING btree ("status","created_at");--> statement-breakpoint
CREATE INDEX "trips_owner_idx" ON "trips" USING btree ("owner_id","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "users_email_key" ON "users" USING btree ("email");--> statement-breakpoint
CREATE INDEX "users_role_idx" ON "users" USING btree ("role");