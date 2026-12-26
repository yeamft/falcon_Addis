/**
 * Database schema (Drizzle). This file is the single source of truth for the database:
 * `npm run db:generate` turns changes here into SQL migrations under ./drizzle.
 *
 * Tenancy: an organization (a business or an event organizer) is the tenant. Listings,
 * their prices and their live status belong to an organization, and members manage them
 * according to their membership role. Discovery data (places, reviews) is platform-wide.
 */
import { sql } from "drizzle-orm";
import {
  boolean,
  char,
  check,
  index,
  integer,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
};

// ── Enums ────────────────────────────────────────────────────────────────────

/** Platform-wide role. Tenant permissions come from organization membership instead. */
export const userRole = pgEnum("user_role", ["customer", "scout", "business", "admin", "organizer"]);
export const orgType = pgEnum("org_type", ["business", "organizer"]);
/** Cashiers sell and scan tickets for the organization's events, nothing else. */
export const memberRole = pgEnum("member_role", ["owner", "admin", "editor", "viewer", "cashier"]);
export const placeKind = pgEnum("place_kind", ["place", "event"]);
export const placeStatus = pgEnum("place_status", ["active", "pending", "archived"]);
export const bountyStatus = pgEnum("bounty_status", ["open", "claimed", "submitted", "approved"]);
export const reviewStatus = pgEnum("review_status", ["pending", "approved", "rejected"]);
export const crowdLevel = pgEnum("crowd_level", ["quiet", "lively", "packed"]);
export const signalStatus = pgEnum("signal_status", ["on", "off", "unknown"]);
export const reportStatus = pgEnum("report_status", ["open", "resolved"]);
/** Public listings show in discovery; unlisted ones only open from a direct link. */
export const listingVisibility = pgEnum("listing_visibility", ["public", "unlisted"]);
/** What makes a later ticket wave take over from the one before it. */
export const waveTrigger = pgEnum("wave_trigger", ["default", "date", "sell_out"]);
export const orderChannel = pgEnum("order_channel", ["door", "manual", "online"]);
export const paymentMethod = pgEnum("payment_method", ["cash", "bank_transfer", "telebirr", "card", "complimentary"]);
export const orderStatus = pgEnum("order_status", ["paid", "refunded"]);
export const issuedTicketStatus = pgEnum("issued_ticket_status", ["valid", "void"]);
export const pricingType = pgEnum("pricing_type", [
  "FREE",
  "FIXED",
  "RANGE",
  "PER_PERSON",
  "PER_GROUP",
  "PER_HOUR",
  "PER_NIGHT",
  "MENU_BASED",
  "VARIABLE",
]);
export const priceAudience = pgEnum("price_audience", ["all", "adult", "child", "local", "foreign"]);
export const priceVerification = pgEnum("price_verification", [
  "verified",
  "owner_reported",
  "unverified",
]);
export const priceSource = pgEnum("price_source", ["business", "scout", "admin", "user"]);

// ── Identity & tenancy ───────────────────────────────────────────────────────

export const users = pgTable(
  "users",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    /** Stored lower-case; uniqueness is enforced on that. Null for Telegram-only accounts. */
    email: text("email"),
    /** Null for accounts that sign in only through Telegram. */
    passwordHash: text("password_hash"),
    /** Telegram user id, for accounts that sign in from the Telegram Mini App. */
    telegramId: text("telegram_id"),
    telegramUsername: text("telegram_username"),
    role: userRole("role").notNull().default("customer"),
    neighborhood: text("neighborhood"),
    phone: text("phone"),
    /**
     * Phone number the user signs in with, as +2519XXXXXXXX or +2517XXXXXXXX. Kept apart from
     * `phone` (a contact number on the profile) so editing the profile can't change the login.
     */
    loginPhone: text("login_phone"),
    bio: text("bio"),
    /** Free-form app preferences (interests, budget, travel style), owned by the client. */
    preferences: jsonb("preferences").$type<Record<string, unknown>>().notNull().default({}),
    /** Earned by scouts when an admin approves their submissions. */
    scoutPoints: integer("scout_points").notNull().default(0),
    /** Bump to invalidate every token issued before (logout everywhere, password change). */
    tokenVersion: integer("token_version").notNull().default(0),
    lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("users_email_key").on(t.email),
    uniqueIndex("users_telegram_key").on(t.telegramId),
    uniqueIndex("users_login_phone_key").on(t.loginPhone),
    index("users_role_idx").on(t.role),
  ],
);

export const organizations = pgTable(
  "organizations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    /** URL-safe, unique handle, e.g. "lalibela-kitchen". */
    slug: text("slug").notNull(),
    name: text("name").notNull(),
    type: orgType("type").notNull(),
    phone: text("phone"),
    neighborhood: text("neighborhood"),
    /** Suspended tenants keep their data but cannot edit and their listings are hidden. */
    suspendedAt: timestamp("suspended_at", { withTimezone: true }),
    ...timestamps,
  },
  (t) => [uniqueIndex("organizations_slug_key").on(t.slug)],
);

export const organizationMembers = pgTable(
  "organization_members",
  {
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    role: memberRole("role").notNull().default("editor"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    primaryKey({ columns: [t.organizationId, t.userId] }),
    index("organization_members_user_idx").on(t.userId),
  ],
);

/** Sign-ups for business / organizer accounts, waiting for an admin. */
export const roleApplications = pgTable(
  "role_applications",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    passwordHash: text("password_hash").notNull(),
    requestedRole: orgType("requested_role").notNull(),
    organizationName: text("organization_name").notNull(),
    phone: text("phone"),
    neighborhood: text("neighborhood"),
    notes: text("notes"),
    status: reviewStatus("status").notNull().default("pending"),
    reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
    reviewedBy: uuid("reviewed_by").references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("role_applications_status_idx").on(t.status, t.createdAt),
    // One pending application per email.
    uniqueIndex("role_applications_pending_email_key")
      .on(t.email)
      .where(sql`${t.status} = 'pending'`),
  ],
);

/** Who took a photo and under which licence, for images that must be credited. */
export interface ImageCredit {
  author: string;
  license: string;
  /** The file's page (e.g. on Wikimedia Commons) with the full licence and original. */
  page: string;
}

// ── Places ───────────────────────────────────────────────────────────────────

export const places = pgTable(
  "places",
  {
    /** Readable slug ids ("tomoca"), shared with the frontend's catalog. */
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    neighborhood: text("neighborhood").notNull(),
    category: text("category").notNull(),
    kind: placeKind("kind").notNull().default("place"),
    status: placeStatus("status").notNull().default("active"),
    description: text("description"),
    latitude: numeric("latitude", { precision: 10, scale: 7, mode: "number" }),
    longitude: numeric("longitude", { precision: 10, scale: 7, mode: "number" }),
    /** The tenant that manages this listing; null for platform-curated places. */
    organizationId: uuid("organization_id").references(() => organizations.id, {
      onDelete: "set null",
    }),
    /** Who created it (kept for audit and for scout submissions). */
    createdBy: uuid("created_by").references(() => users.id, { onDelete: "set null" }),
    /** Display text for clients that predate startsAt (e.g. "Sat · 17:00"). */
    eventDate: text("event_date"),
    eventPrice: text("event_price"),
    visibility: listingVisibility("visibility").notNull().default("public"),
    /** Image URLs; the first is the cover shown on cards and the listing page. */
    images: text("images").array().notNull().default(sql`'{}'::text[]`),
    /** Credit for each image, in the same order, when its licence asks for one. */
    imageCredits: jsonb("image_credits").$type<ImageCredit[]>().notNull().default([]),
    tags: text("tags").array().notNull().default(sql`'{}'::text[]`),
    // ── Events ──
    startsAt: timestamp("starts_at", { withTimezone: true }),
    endsAt: timestamp("ends_at", { withTimezone: true }),
    venueName: text("venue_name"),
    address: text("address"),
    city: text("city"),
    country: text("country"),
    mapUrl: text("map_url"),
    phone: text("phone"),
    website: text("website"),
    /**
     * Where the listing came from: "manual" (entered in the app) or an open dataset such as
     * "overture". Imported rows keep the dataset's id and licence so re-imports update the
     * same row and the licence terms can be honoured.
     */
    source: text("source").notNull().default("manual"),
    sourceId: text("source_id"),
    sourceLicense: text("source_license"),
    capacity: integer("capacity"),
    // ── What visitors need to decide ──
    /** Occasions it suits: couples, romantic, working, family, birthday, groups. */
    goodFor: text("good_for").array().notNull().default(sql`'{}'::text[]`),
    /** none | street | free | paid; null when not known yet. */
    parking: text("parking"),
    /** none | slow | good | fast; null when not known yet. */
    wifi: text("wifi"),
    /** When someone from the team confirmed the phone number by calling it. */
    phoneVerifiedAt: timestamp("phone_verified_at", { withTimezone: true }),
    /** When the team last checked the listing's details in person or by phone. */
    lastVerifiedAt: timestamp("last_verified_at", { withTimezone: true }),
    lastVerifiedBy: uuid("last_verified_by").references(() => users.id, { onDelete: "set null" }),
    /** Age range for entry; both null when anyone may attend. */
    minAge: integer("min_age"),
    maxAge: integer("max_age"),
    /** Denormalised from reviews so lists never aggregate on read. */
    ratingSum: integer("rating_sum").notNull().default(0),
    reviewCount: integer("review_count").notNull().default(0),
    ...timestamps,
  },
  (t) => [
    // Discovery queries filter by status first, then sort/paginate by created_at, id.
    index("places_status_created_idx").on(t.status, t.createdAt, t.id),
    index("places_status_neighborhood_idx").on(t.status, t.neighborhood),
    index("places_status_category_idx").on(t.status, t.category),
    index("places_org_idx").on(t.organizationId),
    index("places_created_by_idx").on(t.createdBy),
    index("places_kind_starts_idx").on(t.kind, t.startsAt),
    uniqueIndex("places_source_key").on(t.source, t.sourceId).where(sql`${t.sourceId} is not null`),
    check("places_capacity_positive", sql`${t.capacity} is null or ${t.capacity} > 0`),
    check(
      "places_age_range",
      sql`(${t.minAge} is null or ${t.minAge} between 0 and 120) and (${t.maxAge} is null or ${t.maxAge} between 0 and 120)
        and (${t.minAge} is null or ${t.maxAge} is null or ${t.maxAge} >= ${t.minAge})`,
    ),
    check("places_parking", sql`${t.parking} is null or ${t.parking} in ('none', 'street', 'free', 'paid')`),
    check("places_wifi", sql`${t.wifi} is null or ${t.wifi} in ('none', 'slow', 'good', 'fast')`),
    check("places_ends_after_starts", sql`${t.endsAt} is null or ${t.startsAt} is null or ${t.endsAt} > ${t.startsAt}`),
  ],
);

/** A kind of ticket an event sells (Regular, VIP…). Its prices live in waves. */
export const ticketTypes = pgTable(
  "ticket_types",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    placeId: text("place_id")
      .notNull()
      .references(() => places.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    description: text("description"),
    position: integer("position").notNull(),
    ...timestamps,
  },
  (t) => [
    index("ticket_types_place_idx").on(t.placeId, t.position),
    check("ticket_types_name_len", sql`char_length(${t.name}) between 1 and 60`),
  ],
);

/**
 * Price waves of a ticket type, in order. Wave 1 ("default") is live first; each later
 * wave takes over on its date, or when the wave before it sells out.
 */
export const ticketWaves = pgTable(
  "ticket_waves",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    ticketTypeId: uuid("ticket_type_id")
      .notNull()
      .references(() => ticketTypes.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
    name: text("name").notNull(),
    description: text("description"),
    price: numeric("price", { precision: 12, scale: 2, mode: "number" }).notNull(),
    currency: char("currency", { length: 3 }).notNull().default("ETB"),
    /** Tickets on sale in this wave. */
    quantity: integer("quantity").notNull(),
    /** Most tickets one order may buy; null for no limit. */
    maxPerOrder: integer("max_per_order"),
    trigger: waveTrigger("trigger").notNull(),
    /** For "date" waves: when this wave takes over. */
    startsAt: timestamp("starts_at", { withTimezone: true }),
    /** Filled in by checkout once ticket sales exist. */
    sold: integer("sold").notNull().default(0),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("ticket_waves_type_position_key").on(t.ticketTypeId, t.position),
    check("ticket_waves_price_non_negative", sql`${t.price} >= 0`),
    check("ticket_waves_quantity_positive", sql`${t.quantity} > 0`),
    check("ticket_waves_sold_range", sql`${t.sold} >= 0 and ${t.sold} <= ${t.quantity}`),
    check("ticket_waves_max_per_order", sql`${t.maxPerOrder} is null or ${t.maxPerOrder} > 0`),
    check("ticket_waves_date_has_start", sql`${t.trigger} <> 'date' or ${t.startsAt} is not null`),
  ],
);

/** "Remind me" taps on event cards in the Telegram bot; sent once, before the event. */
export const botReminders = pgTable(
  "bot_reminders",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    /** Telegram user id; for private chats it is also the chat to message. */
    telegramUserId: text("telegram_user_id").notNull(),
    placeId: text("place_id")
      .notNull()
      .references(() => places.id, { onDelete: "cascade" }),
    remindAt: timestamp("remind_at", { withTimezone: true }).notNull(),
    sentAt: timestamp("sent_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("bot_reminders_user_place_key").on(t.telegramUserId, t.placeId),
    index("bot_reminders_due_idx").on(t.remindAt).where(sql`${t.sentAt} is null`),
  ],
);

export const placePrices = pgTable(
  "place_prices",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    placeId: text("place_id")
      .notNull()
      .references(() => places.id, { onDelete: "cascade" }),
    label: text("label").notNull(),
    pricingType: pricingType("pricing_type").notNull(),
    currency: char("currency", { length: 3 }).notNull().default("ETB"),
    minPrice: numeric("min_price", { precision: 12, scale: 2, mode: "number" }),
    maxPrice: numeric("max_price", { precision: 12, scale: 2, mode: "number" }),
    weekendMinPrice: numeric("weekend_min_price", { precision: 12, scale: 2, mode: "number" }),
    weekendMaxPrice: numeric("weekend_max_price", { precision: 12, scale: 2, mode: "number" }),
    unit: text("unit").notNull().default("person"),
    audience: priceAudience("audience").notNull().default("all"),
    groupSize: integer("group_size"),
    isOptional: boolean("is_optional").notNull().default(false),
    notes: text("notes"),
    verificationStatus: priceVerification("verification_status").notNull().default("unverified"),
    source: priceSource("source").notNull().default("admin"),
    lastVerifiedAt: timestamp("last_verified_at", { withTimezone: true }),
    updatedBy: uuid("updated_by").references(() => users.id, { onDelete: "set null" }),
    ...timestamps,
  },
  (t) => [
    index("place_prices_place_idx").on(t.placeId),
    index("place_prices_last_verified_idx").on(t.lastVerifiedAt),
    check("place_prices_label_len", sql`char_length(${t.label}) between 1 and 80`),
    check(
      "place_prices_non_negative",
      sql`coalesce(${t.minPrice}, 0) >= 0 and coalesce(${t.maxPrice}, 0) >= 0
        and coalesce(${t.weekendMinPrice}, 0) >= 0 and coalesce(${t.weekendMaxPrice}, 0) >= 0`,
    ),
    check(
      "place_prices_min_le_max",
      sql`${t.maxPrice} is null or ${t.minPrice} is null or ${t.maxPrice} >= ${t.minPrice}`,
    ),
    check(
      "place_prices_weekend_min_le_max",
      sql`${t.weekendMaxPrice} is null or ${t.weekendMinPrice} is null or ${t.weekendMaxPrice} >= ${t.weekendMinPrice}`,
    ),
    check(
      "place_prices_free_is_zero",
      sql`${t.pricingType} <> 'FREE' or (coalesce(${t.minPrice}, 0) = 0 and coalesce(${t.maxPrice}, 0) = 0)`,
    ),
    check("place_prices_paid_has_min", sql`${t.pricingType} = 'FREE' or ${t.minPrice} is not null`),
    check(
      "place_prices_group_has_size",
      sql`${t.pricingType} <> 'PER_GROUP' or ${t.groupSize} is not null`,
    ),
    check("place_prices_group_size_positive", sql`${t.groupSize} is null or ${t.groupSize} > 0`),
  ],
);

/** Live status a venue's team updates through the day, plus engagement counters. */
export const businessListings = pgTable(
  "business_listings",
  {
    placeId: text("place_id")
      .primaryKey()
      .references(() => places.id, { onDelete: "cascade" }),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    isOpen: boolean("is_open").notNull().default(true),
    crowd: crowdLevel("crowd").notNull().default("quiet"),
    powerStatus: signalStatus("power_status").notNull().default("unknown"),
    wifiStatus: signalStatus("wifi_status").notNull().default("unknown"),
    views: integer("views").notNull().default(0),
    navigations: integer("navigations").notNull().default(0),
    checkIns: integer("check_ins").notNull().default(0),
    updatedAt: timestamps.updatedAt,
  },
  (t) => [index("business_listings_org_idx").on(t.organizationId)],
);

// ── Community ────────────────────────────────────────────────────────────────

export const placeReviews = pgTable(
  "place_reviews",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    /** No foreign key: the frontend catalog includes places not stored here yet. */
    placeId: text("place_id").notNull(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    author: text("author").notNull(),
    text: text("text").notNull(),
    rating: integer("rating").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("place_reviews_place_idx").on(t.placeId, t.createdAt),
    index("place_reviews_user_idx").on(t.userId, t.createdAt),
    // One review per person per place; a second one updates the first.
    uniqueIndex("place_reviews_user_place_key").on(t.userId, t.placeId),
    check("place_reviews_rating_range", sql`${t.rating} between 1 and 5`),
  ],
);

export const savedPlaces = pgTable(
  "saved_places",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    /** No foreign key: the frontend catalog includes places not stored here yet. */
    placeId: text("place_id").notNull(),
    /** For events: the start time the user was reminded of. A new date gets a new reminder. */
    remindedFor: timestamp("reminded_for", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.placeId] }), index("saved_places_place_idx").on(t.placeId)],
);

export const checkIns = pgTable(
  "check_ins",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    /** No foreign key: the frontend catalog includes places not stored here yet. */
    placeId: text("place_id").notNull(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    note: text("note"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("check_ins_user_idx").on(t.userId, t.createdAt)],
);

/**
 * A device the user signed in on and protected with a 4-digit PIN. Unlocking needs the
 * random secret kept on that device as well as the PIN, so the PIN works nowhere else.
 */
export const devicePins = pgTable(
  "device_pins",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    /** SHA-256 of the device secret; the secret itself is only on the device. */
    secretHash: text("secret_hash").notNull(),
    pinHash: text("pin_hash").notNull(),
    /** users.token_version when the PIN was set: "log out everywhere" also ends PIN unlock. */
    tokenVersion: integer("token_version").notNull(),
    /** Wrong PINs in a row; the device is forgotten when this reaches the limit. */
    failedAttempts: integer("failed_attempts").notNull().default(0),
    label: text("label"),
    lastUsedAt: timestamp("last_used_at", { withTimezone: true }),
    ...timestamps,
  },
  (t) => [index("device_pins_user_idx").on(t.userId)],
);

/**
 * "Forgot password" codes sent to the account's email. One live code per user: asking again
 * replaces it. The code itself is only in the email; this keeps a bcrypt hash of it.
 */
export const passwordResets = pgTable(
  "password_resets",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    codeHash: text("code_hash").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    /** Wrong codes so far; the code stops working when this reaches the limit. */
    failedAttempts: integer("failed_attempts").notNull().default(0),
    ...timestamps,
  },
  (t) => [uniqueIndex("password_resets_user_key").on(t.userId)],
);

export const trips = pgTable(
  "trips",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    ownerId: uuid("owner_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    templateId: text("template_id"),
    /** Total budget in ETB the traveller set for the trip. */
    budget: integer("budget"),
    /** Trip-cost calculator settings (group size, nights, transport…), owned by the client. */
    costSettings: jsonb("cost_settings").$type<Record<string, unknown>>(),
    ...timestamps,
  },
  (t) => [index("trips_owner_idx").on(t.ownerId, t.createdAt)],
);

/** Ordered stops. Place ids are not foreign keys: trips may include catalog-only places. */
export const tripStops = pgTable(
  "trip_stops",
  {
    tripId: uuid("trip_id")
      .notNull()
      .references(() => trips.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
    placeId: text("place_id").notNull(),
  },
  (t) => [primaryKey({ columns: [t.tripId, t.position] })],
);

/** The last time each user opened each place, for "recently viewed". One row per pair. */
export const placeViews = pgTable(
  "place_views",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    /** No foreign key: the frontend catalog includes places not stored here yet. */
    placeId: text("place_id").notNull(),
    viewedAt: timestamp("viewed_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.placeId] }), index("place_views_user_idx").on(t.userId, t.viewedAt)],
);

/** In-app notifications. */
export const notifications = pgTable(
  "notifications",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    body: text("body").notNull(),
    /** Optional in-app path to open, e.g. "/places/tomoca". */
    link: text("link"),
    readAt: timestamp("read_at", { withTimezone: true }),
    /** When it was picked up for push delivery to the user's devices (see lib/push.ts). */
    pushedAt: timestamp("pushed_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("notifications_user_idx").on(t.userId, t.createdAt),
    index("notifications_unpushed_idx")
      .on(t.createdAt)
      .where(sql`${t.pushedAt} is null`),
    index("notifications_unread_idx")
      .on(t.userId)
      .where(sql`${t.readAt} is null`),
  ],
);

/** Browsers that receive a user's notifications as push messages. One row per browser. */
export const pushSubscriptions = pgTable(
  "push_subscriptions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    /** The push service's address for this browser. */
    endpoint: text("endpoint").notNull(),
    p256dh: text("p256dh").notNull(),
    auth: text("auth").notNull(),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("push_subscriptions_endpoint_key").on(t.endpoint),
    index("push_subscriptions_user_idx").on(t.userId),
  ],
);

// ── Scouting & moderation ────────────────────────────────────────────────────

export const bounties = pgTable(
  "bounties",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    title: text("title").notNull(),
    neighborhood: text("neighborhood").notNull(),
    placeId: text("place_id").references(() => places.id, { onDelete: "set null" }),
    reward: integer("reward").notNull(),
    status: bountyStatus("status").notNull().default("open"),
    claimedBy: uuid("claimed_by").references(() => users.id, { onDelete: "set null" }),
    ...timestamps,
  },
  (t) => [
    index("bounties_status_idx").on(t.status, t.createdAt),
    index("bounties_claimed_by_idx").on(t.claimedBy),
    check("bounties_reward_non_negative", sql`${t.reward} >= 0`),
  ],
);

export const scoutSubmissions = pgTable(
  "scout_submissions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    bountyId: uuid("bounty_id")
      .notNull()
      .references(() => bounties.id, { onDelete: "cascade" }),
    scoutId: uuid("scout_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    note: text("note").notNull(),
    status: reviewStatus("status").notNull().default("pending"),
    /** The admin's reason, shown to the scout when a submission is rejected. */
    reviewNote: text("review_note"),
    reviewedBy: uuid("reviewed_by").references(() => users.id, { onDelete: "set null" }),
    reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("scout_submissions_status_idx").on(t.status, t.createdAt),
    index("scout_submissions_scout_idx").on(t.scoutId, t.createdAt),
  ],
);

export const reports = pgTable(
  "reports",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    placeId: text("place_id")
      .notNull()
      .references(() => places.id, { onDelete: "cascade" }),
    reporterId: uuid("reporter_id").references(() => users.id, { onDelete: "set null" }),
    type: text("type").notNull(),
    message: text("message").notNull(),
    bountyCreated: boolean("bounty_created").notNull().default(false),
    status: reportStatus("status").notNull().default("open"),
    resolvedAt: timestamp("resolved_at", { withTimezone: true }),
    resolvedBy: uuid("resolved_by").references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("reports_status_idx").on(t.status, t.createdAt),
    index("reports_place_idx").on(t.placeId),
  ],
);

/** Who changed what, for admin and tenant audits. Append-only. */
export const auditLog = pgTable(
  "audit_log",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    actorId: uuid("actor_id").references(() => users.id, { onDelete: "set null" }),
    organizationId: uuid("organization_id").references(() => organizations.id, {
      onDelete: "set null",
    }),
    action: text("action").notNull(),
    entityType: text("entity_type").notNull(),
    entityId: text("entity_id").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("audit_log_org_idx").on(t.organizationId, t.createdAt),
    index("audit_log_entity_idx").on(t.entityType, t.entityId),
  ],
);

// ── Ticket sales ─────────────────────────────────────────────────────────────

/**
 * A ticket purchase. Kept even if the event is archived: there is no cascade from places,
 * so an event with sales can't be deleted (archive it instead).
 */
export const orders = pgTable(
  "orders",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    /** Short code printed on receipts, e.g. "FA-7K2M9Q". */
    number: text("number").notNull(),
    placeId: text("place_id")
      .notNull()
      .references(() => places.id),
    organizationId: uuid("organization_id").references(() => organizations.id, { onDelete: "set null" }),
    buyerName: text("buyer_name").notNull(),
    buyerPhone: text("buyer_phone"),
    buyerEmail: text("buyer_email"),
    /** The signed-in customer, for online orders. */
    userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
    channel: orderChannel("channel").notNull(),
    paymentMethod: paymentMethod("payment_method").notNull(),
    status: orderStatus("status").notNull().default("paid"),
    total: numeric("total", { precision: 12, scale: 2, mode: "number" }).notNull(),
    currency: char("currency", { length: 3 }).notNull().default("ETB"),
    /** The cashier or staff member who recorded the sale. */
    soldBy: uuid("sold_by").references(() => users.id, { onDelete: "set null" }),
    note: text("note"),
    refundedAt: timestamp("refunded_at", { withTimezone: true }),
    refundedBy: uuid("refunded_by").references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("orders_number_key").on(t.number),
    index("orders_place_idx").on(t.placeId, t.createdAt),
    index("orders_org_idx").on(t.organizationId, t.createdAt),
    index("orders_sold_by_idx").on(t.soldBy),
    index("orders_buyer_phone_idx").on(t.organizationId, t.buyerPhone),
    check("orders_total_non_negative", sql`${t.total} >= 0`),
  ],
);

/** One admission. `code` is what the QR encodes and what door staff scan. */
export const issuedTickets = pgTable(
  "issued_tickets",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    placeId: text("place_id").notNull(),
    ticketTypeId: uuid("ticket_type_id").references(() => ticketTypes.id, { onDelete: "set null" }),
    waveId: uuid("wave_id").references(() => ticketWaves.id, { onDelete: "set null" }),
    /** Copied at sale time so receipts stay right if the ticket setup changes later. */
    ticketTypeName: text("ticket_type_name").notNull(),
    waveName: text("wave_name").notNull(),
    price: numeric("price", { precision: 12, scale: 2, mode: "number" }).notNull(),
    code: text("code").notNull(),
    /** Order within its order, so receipts list tickets as sold. */
    position: integer("position").notNull().default(0),
    status: issuedTicketStatus("status").notNull().default("valid"),
    checkedInAt: timestamp("checked_in_at", { withTimezone: true }),
    checkedInBy: uuid("checked_in_by").references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("issued_tickets_code_key").on(t.code),
    index("issued_tickets_order_idx").on(t.orderId),
    index("issued_tickets_place_idx").on(t.placeId, t.status),
  ],
);
