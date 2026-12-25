export type UserRole = "customer" | "scout" | "business" | "admin" | "organizer";

/** A user as the API returns it (never includes the password hash). */
export interface PublicUser {
  id: string;
  name: string;
  /** Missing for accounts that sign in only through Telegram. */
  email?: string;
  /** Telegram @username, for accounts linked to Telegram. */
  telegramUsername?: string;
  role: UserRole;
  neighborhood?: string;
  phone?: string;
  /** Phone number the user signs in with (+251…), for phone accounts. */
  loginPhone?: string;
  bio?: string;
  /** App preferences the client stores (interests, budget, travel style…). */
  preferences: Record<string, unknown>;
  scoutPoints: number;
  lastLoginAt?: string;
  createdAt: string;
  /** Organizations (tenants) the user belongs to. */
  organizations?: OrganizationMembership[];
}

export interface AuthUser extends PublicUser {
  /** Null for Telegram-only accounts, which have no password. */
  passwordHash: string | null;
  telegramId?: string;
  tokenVersion: number;
}

export type OrgType = "business" | "organizer";
export type MemberRole = "owner" | "admin" | "editor" | "viewer" | "cashier";

export interface Organization {
  id: string;
  slug: string;
  name: string;
  type: OrgType;
  phone?: string;
  neighborhood?: string;
  suspended: boolean;
  createdAt: string;
}

export interface OrganizationMembership {
  organizationId: string;
  slug: string;
  name: string;
  type: OrgType;
  role: MemberRole;
}

export interface OrganizationMember {
  userId: string;
  name: string;
  email?: string;
  role: MemberRole;
  joinedAt: string;
}

export interface RoleApplication {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  requestedRole: Extract<UserRole, "business" | "organizer">;
  organizationName: string;
  phone?: string;
  neighborhood?: string;
  notes?: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
}

export type PlaceKind = "place" | "event";
export type PlaceStatus = "active" | "pending" | "archived";

export interface Place {
  id: string;
  name: string;
  neighborhood: string;
  category: string;
  kind: PlaceKind;
  description?: string;
  /** Creator of the listing (kept for older clients; tenancy is organizationId). */
  ownerId?: string;
  /** The tenant that manages the listing, if any. */
  organizationId?: string;
  status: PlaceStatus;
  latitude?: number;
  longitude?: number;
  /** Average of reviews, null until the first review. */
  rating: number | null;
  reviewCount: number;
  eventDate?: string;
  eventPrice?: string;
  visibility: "public" | "unlisted";
  /** Image URLs; the first is the cover. */
  images: string[];
  /** Credits for `images`, in the same order (empty when none are needed). */
  imageCredits: { author: string; license: string; page: string }[];
  tags: string[];
  startsAt?: string;
  endsAt?: string;
  venueName?: string;
  address?: string;
  city?: string;
  country?: string;
  mapUrl?: string;
  phone?: string;
  website?: string;
  /** "manual", or the open dataset it was imported from (e.g. "overture"). */
  source: string;
  /** The dataset's licence, for imported listings. */
  sourceLicense?: string;
  goodFor: GoodFor[];
  parking?: (typeof PARKING)[number];
  wifi?: (typeof WIFI)[number];
  phoneVerifiedAt?: string;
  lastVerifiedAt?: string;
  capacity?: number;
  minAge?: number;
  maxAge?: number;
  createdAt: string;
  updatedAt: string;
}

export type WaveTrigger = "default" | "date" | "sell_out";

export interface TicketWave {
  id: string;
  name: string;
  description?: string;
  price: number;
  currency: string;
  quantity: number;
  maxPerOrder?: number;
  trigger: WaveTrigger;
  startsAt?: string;
  sold: number;
}

export interface TicketType {
  id: string;
  name: string;
  description?: string;
  waves: TicketWave[];
  /** The wave on sale now; null when every wave has sold out. */
  currentWaveId: string | null;
}

export interface Trip {
  id: string;
  title: string;
  ownerId: string;
  stopPlaceIds: string[];
  templateId?: string;
  budget?: number;
  costSettings?: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface Bounty {
  id: string;
  title: string;
  neighborhood: string;
  reward: number;
  status: "open" | "claimed" | "submitted" | "approved";
  claimedBy?: string;
  placeId?: string;
}

export interface ScoutSubmission {
  id: string;
  bountyId: string;
  scoutId: string;
  note: string;
  status: "pending" | "approved" | "rejected";
  reviewNote?: string;
  reviewedAt?: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  title: string;
  body: string;
  link?: string;
  read: boolean;
  createdAt: string;
}

export interface BusinessListing {
  placeId: string;
  organizationId: string;
  isOpen: boolean;
  crowd: "quiet" | "lively" | "packed";
  powerStatus: "on" | "off" | "unknown";
  wifiStatus: "on" | "off" | "unknown";
  views: number;
  navigations: number;
  checkIns: number;
}

export type ReportStatus = "open" | "resolved";

export interface ReportIssue {
  id: string;
  placeId: string;
  type: string;
  message: string;
  createdAt: string;
  bountyCreated: boolean;
  reporterId?: string;
  status: ReportStatus;
  resolvedAt?: string;
  resolvedBy?: string;
}

export interface PlaceReviewRecord {
  id: string;
  placeId: string;
  userId: string;
  author: string;
  text: string;
  rating: number;
  createdAt: string;
}

export interface CheckInRecord {
  id: string;
  placeId: string;
  userId: string;
  note?: string;
  createdAt: string;
}

export interface SavedPlaceRecord {
  userId: string;
  placeId: string;
  createdAt: string;
}

export interface UserActivity {
  savedPlaceIds: string[];
  recentPlaceIds: string[];
  reviews: PlaceReviewRecord[];
  checkIns: CheckInRecord[];
}

/** Venue categories a place can belong to. Events use EVENT_CATEGORIES instead. */
export const PLACE_CATEGORIES = [
  "Restaurant",
  "Cafe",
  "Hotel",
  "Park",
  "Museum",
  "Resort",
  "Entertainment",
  "Swimming pool",
  "Attraction",
  "Market",
] as const;
/** Occasions a place can be marked as good for. */
export const GOOD_FOR = ["couples", "romantic", "working", "family", "birthday", "groups"] as const;
export type GoodFor = (typeof GOOD_FOR)[number];
export const PARKING = ["none", "street", "free", "paid"] as const;
export const WIFI = ["none", "slow", "good", "fast"] as const;

export const EVENT_CATEGORIES = ["Event", "Live music", "Nightlife", "Comedy", "Arts & culture", "Festival", "Food & drink", "Sports", "Family", "Pop-up market", "Conference", "Workshop"] as const;
export type PlaceCategory = (typeof PLACE_CATEGORIES)[number];

/**
 * How a price is charged. The trip calculator uses this to turn a price into a cost:
 * - FREE: costs nothing (optional extras can be listed as separate rows).
 * - FIXED: one set amount per `unit` (e.g. museum entrance per person).
 * - RANGE: min–max per `unit` (e.g. a restaurant meal).
 * - PER_PERSON: multiplied by the number of people.
 * - PER_GROUP: one charge per group of up to `groupSize` people.
 * - PER_HOUR: multiplied by hours spent.
 * - PER_NIGHT: multiplied by nights stayed.
 * - MENU_BASED: typical spend per person, from the menu.
 * - VARIABLE: a rough estimate that changes (e.g. transport fare).
 */
export const PRICING_TYPES = [
  "FREE",
  "FIXED",
  "RANGE",
  "PER_PERSON",
  "PER_GROUP",
  "PER_HOUR",
  "PER_NIGHT",
  "MENU_BASED",
  "VARIABLE",
] as const;
export type PricingType = (typeof PRICING_TYPES)[number];

export const PRICE_AUDIENCES = ["all", "adult", "child", "local", "foreign"] as const;
export type PriceAudience = (typeof PRICE_AUDIENCES)[number];

export const PRICE_VERIFICATION_STATUSES = ["verified", "owner_reported", "unverified"] as const;
export type PriceVerificationStatus = (typeof PRICE_VERIFICATION_STATUSES)[number];

export const PRICE_SOURCES = ["business", "scout", "admin", "user"] as const;
export type PriceSource = (typeof PRICE_SOURCES)[number];

export interface PlacePrice {
  id: string;
  placeId: string;
  /** What the price is for, e.g. "Entrance", "Standard room", "Average meal". */
  label: string;
  pricingType: PricingType;
  currency: string;
  /** Weekday (or only) price. Null only for FREE. */
  minPrice: number | null;
  maxPrice: number | null;
  /** Weekend price, when it differs from the weekday price. */
  weekendMinPrice?: number | null;
  weekendMaxPrice?: number | null;
  /** What one price covers: "person", "night", "hour", "group", "visit"... */
  unit: string;
  audience: PriceAudience;
  /** For PER_GROUP: the most people one charge covers. */
  groupSize?: number | null;
  /** Optional extras are not counted in a trip's base cost. */
  isOptional: boolean;
  notes?: string;
  verificationStatus: PriceVerificationStatus;
  /** True when the price was verified but is older than PRICE_STALE_AFTER_DAYS. */
  isStale: boolean;
  source: PriceSource;
  lastVerifiedAt?: string;
  updatedBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PlaceWithPrices extends Place {
  prices: PlacePrice[];
}

// ── Ticket sales ─────────────────────────────────────────────────────────────

export type OrderChannel = "door" | "manual" | "online";
export type PaymentMethod = "cash" | "bank_transfer" | "telebirr" | "card" | "complimentary";
export type OrderStatus = "paid" | "refunded";

export interface IssuedTicket {
  id: string;
  orderId: string;
  placeId: string;
  ticketTypeId?: string;
  waveId?: string;
  ticketTypeName: string;
  waveName: string;
  price: number;
  /** What the QR code encodes; door staff scan or type it. */
  code: string;
  status: "valid" | "void";
  checkedInAt?: string;
  checkedInBy?: string;
  createdAt: string;
}

export interface Order {
  id: string;
  number: string;
  placeId: string;
  placeName?: string;
  organizationId?: string;
  buyerName: string;
  buyerPhone?: string;
  buyerEmail?: string;
  channel: OrderChannel;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  total: number;
  currency: string;
  soldBy?: string;
  soldByName?: string;
  note?: string;
  refundedAt?: string;
  createdAt: string;
  tickets: IssuedTicket[];
}
