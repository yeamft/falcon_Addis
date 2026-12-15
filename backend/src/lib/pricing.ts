import type { PlacePrice, PriceSource, PriceVerificationStatus, PricingType, UserRole } from "../types";

/** A price confirmed longer ago than this is shown as unverified until someone re-checks it. */
export const PRICE_STALE_AFTER_DAYS = 90;

const DEFAULT_UNIT: Record<PricingType, string> = {
  FREE: "visit",
  FIXED: "person",
  RANGE: "person",
  PER_PERSON: "person",
  PER_GROUP: "group",
  PER_HOUR: "hour",
  PER_NIGHT: "night",
  MENU_BASED: "person",
  VARIABLE: "trip",
};

export function defaultUnit(type: PricingType): string {
  return DEFAULT_UNIT[type];
}

/** Pricing types that need both ends of a range to be meaningful. */
export const RANGE_PRICING_TYPES: readonly PricingType[] = ["RANGE", "MENU_BASED", "VARIABLE"];

export function isStale(lastVerifiedAt: string | undefined, now = Date.now()): boolean {
  if (!lastVerifiedAt) return false;
  const ageMs = now - new Date(lastVerifiedAt).getTime();
  return ageMs > PRICE_STALE_AFTER_DAYS * 24 * 60 * 60 * 1000;
}

/**
 * Stale verified prices are reported as unverified. The stored status is kept, so a fresh
 * verification restores it; `isStale` tells clients why the status was downgraded.
 */
export function withFreshness(price: Omit<PlacePrice, "isStale">): PlacePrice {
  const stale = price.verificationStatus !== "unverified" && isStale(price.lastVerifiedAt);
  return {
    ...price,
    isStale: stale,
    verificationStatus: stale ? "unverified" : price.verificationStatus,
  };
}

/** Who a price edit is attributed to, and how much it can be trusted. */
export function provenanceForRole(role: UserRole): { source: PriceSource; verificationStatus: PriceVerificationStatus } {
  if (role === "admin") return { source: "admin", verificationStatus: "verified" };
  if (role === "scout") return { source: "scout", verificationStatus: "verified" };
  if (role === "business" || role === "organizer") return { source: "business", verificationStatus: "owner_reported" };
  return { source: "user", verificationStatus: "unverified" };
}

/** FREE prices are stored as 0 so totals never need a special case. */
export function normalizeAmounts<T extends { pricingType: PricingType; minPrice?: number | null; maxPrice?: number | null }>(
  input: T,
): T {
  if (input.pricingType === "FREE") return { ...input, minPrice: 0, maxPrice: 0 };
  return input;
}
