/**
 * Formatting helpers for structured place prices. Type-only imports, so this file
 * can be used anywhere (including plain scripts) without pulling in app modules.
 */
import type { PlacePrice, PriceAudience, PricingType } from "@/lib/api-client";
import type { DestinationType } from "@/lib/categories";

export interface CostRange {
  min: number;
  max: number;
}

export function formatEtb(amount: number): string {
  return `${Math.round(amount).toLocaleString("en-US")} ETB`;
}

export function formatRange({ min, max }: CostRange): string {
  if (Math.round(min) === Math.round(max)) return formatEtb(min);
  return `${Math.round(min).toLocaleString("en-US")}–${formatEtb(max)}`;
}

/** Weekday amounts for a price; FREE and missing values count as 0. */
export function priceRange(price: PlacePrice, weekend = false): CostRange {
  const useWeekend = weekend && price.weekendMinPrice != null;
  const min = (useWeekend ? price.weekendMinPrice : price.minPrice) ?? 0;
  const max = (useWeekend ? price.weekendMaxPrice : price.maxPrice) ?? min;
  return { min, max: Math.max(min, max) };
}

/** A dish or drink on a menu; people pick from these rather than paying for all of them. */
export function isMenuItem(price: Pick<PlacePrice, "unit" | "isOptional">): boolean {
  return price.unit === "item" && !price.isOptional;
}

const UNIT_LABEL: Record<string, string> = {
  person: "per person",
  night: "per night",
  hour: "per hour",
  group: "per group",
  visit: "per visit",
  trip: "per trip",
  // Menu items: the dish name says what the price is for.
  item: "",
};

export function unitLabel(price: Pick<PlacePrice, "unit" | "pricingType" | "groupSize">): string {
  if (price.pricingType === "FREE") return "";
  if (price.pricingType === "PER_GROUP" && price.groupSize)
    return `per group of up to ${price.groupSize}`;
  return UNIT_LABEL[price.unit] ?? `per ${price.unit}`;
}

const AUDIENCE_LABEL: Record<PriceAudience, string> = {
  all: "",
  adult: "Adult",
  child: "Child",
  local: "Ethiopian residents",
  foreign: "Foreign visitors",
};

export function audienceLabel(audience: PriceAudience): string {
  return AUDIENCE_LABEL[audience];
}

const PRICING_TYPE_LABEL: Record<PricingType, string> = {
  FREE: "Free",
  FIXED: "Fixed price",
  RANGE: "Price range",
  PER_PERSON: "Per person",
  PER_GROUP: "Per group",
  PER_HOUR: "Per hour",
  PER_NIGHT: "Per night",
  MENU_BASED: "Menu prices",
  VARIABLE: "Varies",
};

export function pricingTypeLabel(type: PricingType): string {
  return PRICING_TYPE_LABEL[type];
}

/** "350 ETB per person", "450–900 ETB per person" or "Free". */
export function formatPrice(price: PlacePrice, weekend = false): string {
  if (price.pricingType === "FREE") return "Free";
  const amount = formatRange(priceRange(price, weekend));
  const unit = unitLabel(price);
  const prefix = price.pricingType === "VARIABLE" ? "About " : "";
  return `${prefix}${amount}${unit ? ` ${unit}` : ""}`;
}

export type PriceTrust = "verified" | "owner_reported" | "unverified" | "stale";

export function priceTrust(price: Pick<PlacePrice, "verificationStatus" | "isStale">): PriceTrust {
  if (price.isStale) return "stale";
  return price.verificationStatus;
}

export const PRICE_TRUST_LABEL: Record<PriceTrust, string> = {
  verified: "Verified",
  owner_reported: "From the venue",
  unverified: "Unverified",
  stale: "Needs re-check",
};

/** Headline for a place: overall range across its required prices, e.g. "ETB 10–200 per person". */
export function headlinePrice(prices: PlacePrice[] | undefined): string | null {
  const required = (prices ?? []).filter((p) => !p.isOptional);
  if (required.length === 0) return null;
  if (required.every((p) => p.pricingType === "FREE")) return "Free entry";
  const paid = required.filter((p) => p.pricingType !== "FREE");
  const min = Math.min(...paid.map((p) => priceRange(p).min));
  const max = Math.max(...paid.map((p) => priceRange(p).max));
  const units = new Set(paid.map((p) => unitLabel(p)));
  const unit = units.size === 1 ? ` ${[...units][0]}` : "";
  const amount =
    min === max
      ? Math.round(min).toLocaleString("en-US")
      : `${Math.round(min).toLocaleString("en-US")}–${Math.round(max).toLocaleString("en-US")}`;
  return `ETB ${amount}${unit}`;
}

/**
 * Rough per-person spend from the $–$$$$ level, for places that have no structured prices yet.
 * Café ranges for cafés; meal ranges for everything else.
 */
export function estimatedSpendRange(priceLevel: 1 | 2 | 3 | 4, type: DestinationType): CostRange {
  const cafe: Record<1 | 2 | 3 | 4, [number, number]> = {
    1: [45, 120],
    2: [80, 180],
    3: [120, 250],
    4: [180, 350],
  };
  const meal: Record<1 | 2 | 3 | 4, [number, number]> = {
    1: [180, 350],
    2: [350, 650],
    3: [650, 1200],
    4: [1200, 2500],
  };
  const [min, max] = (type === "cafe" ? cafe : meal)[priceLevel];
  return { min, max };
}

/**
 * $–$$$$ level from structured prices: typical per-person spend across required prices.
 * Returns null when the prices don't say (e.g. only per-night hotel rates).
 */
export function priceLevelFromPrices(prices: PlacePrice[] | undefined): 1 | 2 | 3 | 4 | null {
  const required = (prices ?? []).filter((p) => !p.isOptional);
  if (required.length === 0) return null;
  if (required.every((p) => p.pricingType === "FREE")) return 1;
  const perPerson = required.filter((p) => p.pricingType !== "FREE" && p.unit === "person");
  if (perPerson.length === 0) return null;
  const spend = perPerson.reduce((sum, p) => {
    const { min, max } = priceRange(p);
    return sum + (min + max) / 2;
  }, 0);
  if (spend <= 150) return 1;
  if (spend <= 500) return 2;
  if (spend <= 1200) return 3;
  return 4;
}

/** Short card label: "Free", "From 120 ETB" or "From 4,500 ETB / night". Null without prices. */
export function fromPriceLabel(prices: PlacePrice[] | undefined): string | null {
  const required = (prices ?? []).filter((p) => !p.isOptional);
  if (required.length === 0) return null;
  const paid = required.filter((p) => p.pricingType !== "FREE");
  if (paid.length === 0) return "Free";
  // Quote what an adult pays; child rates would make the headline misleadingly low.
  const adultRates = paid.filter((p) => p.audience !== "child");
  const candidates = adultRates.length > 0 ? adultRates : paid;
  const cheapest = candidates.reduce((a, b) => (priceRange(b).min < priceRange(a).min ? b : a));
  const suffix = cheapest.unit === "night" ? " / night" : cheapest.unit === "hour" ? " / hour" : "";
  return `From ${formatEtb(priceRange(cheapest).min)}${suffix}`;
}

/** Minimal place shape the price helpers need (keeps this file free of app imports). */
export interface PricedPlace {
  type: DestinationType;
  priceLevel: 1 | 2 | 3 | 4;
  /** True when priceLevel is a placeholder (no structured prices, no curated level). */
  priceIsGuess?: boolean;
  prices?: PlacePrice[];
  eventPrice?: string;
}

const NIGHTLY: Record<1 | 2 | 3 | 4, [number, number]> = {
  1: [1500, 3000],
  2: [3000, 6000],
  3: [6000, 12000],
  4: [12000, 25000],
};

const isStay = (type: DestinationType) => type === "hotel" || type === "resort";

/**
 * Typical spend per person in ETB: from structured per-person prices when the place has
 * them, otherwise the curated level's estimate. Null when unknown, or for stays (priced
 * per night, not per person).
 */
export function spendPerPerson(place: PricedPlace): (CostRange & { estimated: boolean }) | null {
  const required = (place.prices ?? []).filter((p) => !p.isOptional);
  if (required.length > 0) {
    if (required.every((p) => p.pricingType === "FREE"))
      return { min: 0, max: 0, estimated: false };
    const perPerson = required.filter((p) => p.pricingType !== "FREE" && p.unit === "person");
    if (perPerson.length > 0) {
      const adult = perPerson.filter((p) => p.audience !== "child");
      const list = adult.length > 0 ? adult : perPerson;
      return {
        min: Math.min(...list.map((p) => priceRange(p).min)),
        max: Math.max(...list.map((p) => priceRange(p).max)),
        estimated: false,
      };
    }
  }
  if (place.priceIsGuess || isStay(place.type)) return null;
  return { ...estimatedSpendRange(place.priceLevel, place.type), estimated: true };
}

export type SpendBand = 1 | 2 | 3 | 4;

/** ETB bands for the price filter, by typical spend per person. */
export const SPEND_BANDS: { band: SpendBand; label: string; short: string; max: number }[] = [
  { band: 1, label: "Under 200 ETB", short: "<200", max: 200 },
  { band: 2, label: "200–500 ETB", short: "200–500", max: 500 },
  { band: 3, label: "500–1,200 ETB", short: "500–1.2k", max: 1200 },
  { band: 4, label: "Over 1,200 ETB", short: "1.2k+", max: Infinity },
];

export function spendBand(place: PricedPlace): SpendBand | null {
  const spend = spendPerPerson(place);
  if (!spend) return null;
  const typical = (spend.min + spend.max) / 2;
  return SPEND_BANDS.find((b) => typical < b.max)!.band;
}

/**
 * The price to show on a card or row, always in ETB: event ticket price, then real
 * prices, then an estimate marked "Est.", or "Price not listed" when nothing is known.
 */
export function placePriceLabel(place: PricedPlace): string {
  if (place.eventPrice) return place.eventPrice;
  const real = fromPriceLabel(place.prices);
  if (real) return real;
  if (place.priceIsGuess) return PRICE_NOT_LISTED;
  if (isStay(place.type)) {
    const [lo, hi] = NIGHTLY[place.priceLevel];
    return `Est. ${formatRange({ min: lo, max: hi })} / night`;
  }
  return `Est. ${formatRange(estimatedSpendRange(place.priceLevel, place.type))}`;
}

/** The price for cards and rows: like placePriceLabel, but null when nothing is known. */
export const PRICE_NOT_LISTED = "Price not listed";

export function cardPriceLabel(place: PricedPlace): string | null {
  const label = placePriceLabel(place);
  return label === PRICE_NOT_LISTED ? null : label;
}
