/**
 * Estimates what a trip costs from each stop's structured prices, the group, and transport.
 * Pure functions with type-only imports, so they can be tested without the app.
 */
import type { PlacePrice, PriceVerificationStatus } from "@/lib/api-client";
import type { DestinationType } from "@/lib/categories";
import { estimatedSpendRange, isMenuItem, priceRange, type CostRange } from "@/lib/pricing";
import type { TripCostSettings, TransportMode } from "@/types/app";

export const DEFAULT_COST_SETTINGS: TripCostSettings = {
  adults: 2,
  children: 0,
  visitor: "local",
  weekend: false,
  transportMode: "ride",
  customTransport: 0,
  hoursPerStop: 1,
  nights: 1,
};

export function withCostDefaults(settings?: Partial<TripCostSettings>): TripCostSettings {
  return { ...DEFAULT_COST_SETTINGS, ...settings };
}

/** The parts of a place the calculator needs. */
export interface CostPlace {
  id: string;
  name: string;
  type: DestinationType;
  priceLevel: 1 | 2 | 3 | 4;
  lat: number;
  lng: number;
  prices?: PlacePrice[];
}

export interface CostLine {
  label: string;
  /** How the amount was worked out, e.g. "2 × 350 ETB". */
  detail: string;
  min: number;
  max: number;
  optional: boolean;
  trust: PriceVerificationStatus | "stale" | "estimate";
}

export interface StopCost {
  placeId: string;
  name: string;
  /** Required costs, counted in the total. */
  lines: CostLine[];
  /** Optional extras, listed but not counted. */
  extras: CostLine[];
  min: number;
  max: number;
  /** "prices": from structured prices. "estimate": a typical dish, or a guess from the $–$$$$ level. */
  basis: "prices" | "estimate";
}

export interface TransportLeg {
  fromId: string;
  toId: string;
  km: number;
  min: number;
  max: number;
}

export interface TransportCost {
  mode: TransportMode;
  legs: TransportLeg[];
  min: number;
  max: number;
}

export interface TripCost {
  people: number;
  stops: StopCost[];
  transport: TransportCost;
  /** Everything except transport, divided by the number of people. */
  perPerson: CostRange;
  total: CostRange;
  /** True when any counted amount is unverified, stale or a level-based guess. */
  hasUncertainPrices: boolean;
}

/* ------------------------------------------------------------------ */
/* Transport: illustrative Addis Ababa fares, not live quotes.          */
/* ------------------------------------------------------------------ */

/** Straight-line distance is shorter than the road; this approximates city driving. */
const ROAD_FACTOR = 1.3;
/** Ride-hailing per car: base + per km. */
const RIDE_FARE = { baseMin: 80, baseMax: 120, perKmMin: 30, perKmMax: 45, seats: 4 };
/** Shared minibus per person, per leg. */
const MINIBUS_FARE = { baseMin: 10, baseMax: 15, perKmMin: 1.5, perKmMax: 2.5 };

export function roadKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6371;
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h)) * ROAD_FACTOR;
}

const roundTo10 = (n: number) => Math.round(n / 10) * 10;

export function estimateTransport(places: CostPlace[], settings: TripCostSettings): TransportCost {
  const people = Math.max(1, settings.adults + settings.children);
  const mode = settings.transportMode;
  if (mode === "custom") {
    const amount = Math.max(0, settings.customTransport);
    return { mode, legs: [], min: amount, max: amount };
  }
  const legs: TransportLeg[] = [];
  for (let i = 1; i < places.length; i++) {
    const from = places[i - 1];
    const to = places[i];
    const km = roadKm(from, to);
    let min = 0;
    let max = 0;
    if (mode === "ride") {
      const cars = Math.ceil(people / RIDE_FARE.seats);
      min = cars * roundTo10(RIDE_FARE.baseMin + RIDE_FARE.perKmMin * km);
      max = cars * roundTo10(RIDE_FARE.baseMax + RIDE_FARE.perKmMax * km);
    } else if (mode === "minibus") {
      min = people * Math.round(MINIBUS_FARE.baseMin + MINIBUS_FARE.perKmMin * km);
      max = people * Math.round(MINIBUS_FARE.baseMax + MINIBUS_FARE.perKmMax * km);
    }
    legs.push({ fromId: from.id, toId: to.id, km, min, max });
  }
  return {
    mode,
    legs,
    min: legs.reduce((s, l) => s + l.min, 0),
    max: legs.reduce((s, l) => s + l.max, 0),
  };
}

/* ------------------------------------------------------------------ */
/* Place costs                                                          */
/* ------------------------------------------------------------------ */

function trustOf(price: PlacePrice): CostLine["trust"] {
  return price.isStale ? "stale" : price.verificationStatus;
}

/** How many times a price is charged for `heads` people. See backend/src/types.ts PRICING_TYPES. */
function multiplier(
  price: PlacePrice,
  heads: number,
  totalPeople: number,
  s: TripCostSettings,
): { times: number; how: string } {
  const people = (n: number) => `${n} ${n === 1 ? "person" : "people"}`;
  switch (price.pricingType) {
    case "FREE":
      return { times: 0, how: "" };
    case "PER_PERSON":
    case "MENU_BASED":
      return { times: heads, how: people(heads) };
    case "PER_GROUP": {
      const groups = Math.ceil(totalPeople / Math.max(1, price.groupSize ?? totalPeople));
      return { times: groups, how: `${groups} ${groups === 1 ? "group" : "groups"}` };
    }
    case "PER_HOUR": {
      const hours = `${s.hoursPerStop} h`;
      return price.unit === "person"
        ? { times: s.hoursPerStop * heads, how: `${hours} × ${people(heads)}` }
        : { times: s.hoursPerStop, how: hours };
    }
    case "PER_NIGHT": {
      const nights = `${s.nights} ${s.nights === 1 ? "night" : "nights"}`;
      if (price.unit === "person")
        return { times: s.nights * heads, how: `${nights} × ${people(heads)}` };
      // One room per two people.
      const rooms = Math.ceil(totalPeople / 2);
      return {
        times: s.nights * rooms,
        how: `${nights} × ${rooms} ${rooms === 1 ? "room" : "rooms"}`,
      };
    }
    default:
      // FIXED, RANGE, VARIABLE: per person when the unit says so, otherwise once.
      return price.unit === "person"
        ? { times: heads, how: people(heads) }
        : { times: 1, how: "1" };
  }
}

function lineFor(
  price: PlacePrice,
  heads: number,
  totalPeople: number,
  s: TripCostSettings,
  who?: string,
): CostLine {
  const { times, how } = multiplier(price, heads, totalPeople, s);
  const range = priceRange(price, s.weekend);
  const each = range.min === range.max ? `${range.min}` : `${range.min}–${range.max}`;
  const label = who ? `${price.label} (${who})` : price.label;
  return {
    label,
    detail: price.pricingType === "FREE" ? "Free" : `${how} × ${each} ETB`,
    min: times * range.min,
    max: times * range.max,
    optional: price.isOptional,
    trust: trustOf(price),
  };
}

/**
 * Turns one label's price rows (e.g. "Entrance" for adults and children) into cost lines,
 * picking the rows that match the group: local or foreign rate, adult and child rates.
 */
function linesForLabel(rows: PlacePrice[], s: TripCostSettings): CostLine[] {
  const total = Math.max(1, s.adults + s.children);
  const by = (a: PlacePrice["audience"]) => rows.find((r) => r.audience === a);
  const general = by("all");

  const local = by("local");
  const foreign = by("foreign");
  if (local || foreign) {
    const row = (s.visitor === "foreign" ? foreign : local) ?? general ?? local ?? foreign!;
    return [lineFor(row, total, total, s)];
  }

  const adult = by("adult");
  const child = by("child");
  if ((adult || child) && rows[0].pricingType !== "PER_GROUP") {
    const lines: CostLine[] = [];
    const adultRow = adult ?? general ?? child!;
    const childRow = child ?? general ?? adultRow;
    if (s.adults > 0)
      lines.push(lineFor(adultRow, s.adults, total, s, s.children > 0 ? "adults" : undefined));
    if (s.children > 0) lines.push(lineFor(childRow, s.children, total, s, "children"));
    return lines;
  }

  return [lineFor(general ?? rows[0], total, total, s)];
}

/**
 * The middle-priced dish, so cheap drinks and 1 kg platters don't skew the estimate.
 * With an even number of dishes, the cheaper of the two in the middle.
 */
function typicalDish(menu: PlacePrice[]): PlacePrice {
  const forAdults = menu.filter((p) => p.audience !== "child");
  const middle = (p: PlacePrice) => {
    const { min, max } = priceRange(p);
    return (min + max) / 2;
  };
  const sorted = [...(forAdults.length ? forAdults : menu)].sort((a, b) => middle(a) - middle(b));
  return sorted[Math.floor((sorted.length - 1) / 2)];
}

/** One typical dish for each person. */
function menuLine(menu: PlacePrice[], people: number, s: TripCostSettings): CostLine {
  const dish = typicalDish(menu);
  return {
    ...lineFor({ ...dish, pricingType: "MENU_BASED" }, people, people, s),
    label: `Typical dish (${dish.label})`,
  };
}

export function estimateStop(place: CostPlace, s: TripCostSettings): StopCost {
  const people = Math.max(1, s.adults + s.children);
  const prices = place.prices ?? [];

  if (prices.length === 0) {
    const range = estimatedSpendRange(place.priceLevel, place.type);
    const line: CostLine = {
      label: "Typical spend",
      detail: `${people} × ${range.min}–${range.max} ETB (rough guess from price level)`,
      min: people * range.min,
      max: people * range.max,
      optional: false,
      trust: "estimate",
    };
    return {
      placeId: place.id,
      name: place.name,
      lines: [line],
      extras: [],
      min: line.min,
      max: line.max,
      basis: "estimate",
    };
  }

  // Group rows that describe the same thing, keeping their original order.
  const groups = new Map<string, PlacePrice[]>();
  const menu = prices.filter(isMenuItem);
  for (const p of prices) {
    if (isMenuItem(p)) continue;
    const key = `${p.label}\u0000${p.isOptional}`;
    groups.set(key, [...(groups.get(key) ?? []), p]);
  }
  const all = [...groups.values()].flatMap((rows) => linesForLabel(rows, s));
  const lines = all.filter((l) => !l.optional);
  if (menu.length > 0) lines.push(menuLine(menu, people, s));
  const extras = all.filter((l) => l.optional);
  return {
    placeId: place.id,
    name: place.name,
    lines,
    extras,
    min: lines.reduce((sum, l) => sum + l.min, 0),
    max: lines.reduce((sum, l) => sum + l.max, 0),
    basis: menu.length > 0 ? "estimate" : "prices",
  };
}

export function estimateTrip(places: CostPlace[], settings: TripCostSettings): TripCost {
  const people = Math.max(1, settings.adults + settings.children);
  const stops = places.map((p) => estimateStop(p, settings));
  const transport = estimateTransport(places, settings);
  const placesMin = stops.reduce((s, st) => s + st.min, 0);
  const placesMax = stops.reduce((s, st) => s + st.max, 0);
  return {
    people,
    stops,
    transport,
    perPerson: { min: placesMin / people, max: placesMax / people },
    total: { min: placesMin + transport.min, max: placesMax + transport.max },
    // Ride and minibus fares are estimates; walking and a custom amount are not.
    hasUncertainPrices:
      ((settings.transportMode === "ride" || settings.transportMode === "minibus") &&
        transport.legs.length > 0) ||
      stops.some((st) => st.lines.some((l) => l.trust !== "verified")),
  };
}
