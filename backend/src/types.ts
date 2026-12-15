export type UserRole = "customer" | "scout" | "business" | "admin" | "organizer";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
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
export type PlaceStatus = "active" | "pending";

export interface Place {
  id: string;
  name: string;
  neighborhood: string;
  category: string;
  kind: PlaceKind;
  description?: string;
  ownerId?: string;
  status: PlaceStatus;
  eventDate?: string;
  eventPrice?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Trip {
  id: string;
  title: string;
  ownerId: string;
  stopPlaceIds: string[];
  createdAt: string;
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
}

export interface BusinessListing {
  placeId: string;
  ownerId: string;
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
export const EVENT_CATEGORIES = ["Event", "Live music", "Nightlife"] as const;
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
