/**
 * Hand-collected Addis Ababa restaurants and cafés with menu prices
 * (src/db/data/curated-places.json, one entry per venue). Runs with the catalog seed on start:
 * adds venues that aren't in the database yet, and menu prices to venues that have none, so
 * edits made in the app are never overwritten. Prices are stored as unverified.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { eq, inArray, sql } from "drizzle-orm";
import { logger } from "../lib/logger";
import type { Database } from "./client";
import * as s from "./schema";

export const CURATED_FILE = path.resolve(import.meta.dirname, "data/curated-places.json");

interface MenuItem {
  name: string;
  priceMin: number;
  priceMax: number | null;
  /** listed: one price · range: min–max · from: a starting price */
  priceType: "listed" | "range" | "from";
}

export interface CuratedPlace {
  slug: string;
  name: string;
  description: string | null;
  category: string;
  subcategory: string | null;
  city: string;
  area: string | null;
  locationText: string | null;
  latitude: number | null;
  longitude: number | null;
  googleMapsUrl: string | null;
  phones: string[] | null;
  imageUrls: string[] | null;
  currency: string;
  menuItems: MenuItem[] | null;
  priceNote: string | null;
  openingHours: Record<string, string> | null;
  event: { name: string; weekday: string; start: string; end: string; bookingByPhone?: boolean } | null;
  amenities: string[] | null;
  tags: string[] | null;
  bestFor: string[] | null;
  source: string;
  sourceUrl: string | null;
}

/** The app's "good for" values; "Friends" reads best as groups. */
const GOOD_FOR: Record<string, string> = {
  couples: "couples",
  groups: "groups",
  friends: "groups",
  "business meetings": "working",
  family: "family",
  working: "working",
  romantic: "romantic",
  birthday: "birthday",
};

const DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
const DAY_SHORT = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** "Hours: Mon–Sat 08:00–22:00, Sun 09:00–22:00." — consecutive days with the same hours are grouped. */
function hoursText(hours: Record<string, string> | null): string | null {
  if (!hours) return null;
  const range = (r: string) => r.replace("-", "–");
  if (hours.daily) return `Hours: Daily ${range(hours.daily)}.`;
  const parts: string[] = [];
  for (let i = 0; i < DAYS.length; ) {
    const r = hours[DAYS[i]];
    if (!r) {
      i++;
      continue;
    }
    let j = i;
    while (j + 1 < DAYS.length && hours[DAYS[j + 1]] === r) j++;
    const days = i === j ? DAY_SHORT[i] : `${DAY_SHORT[i]}–${DAY_SHORT[j]}`;
    parts.push(`${i === 0 && j === 6 ? "Daily" : days} ${range(r)}`);
    i = j + 1;
  }
  return parts.length ? `Hours: ${parts.join(", ")}.` : null;
}

/** Listing, map and delivery sites: a source link there isn't the venue's own website. */
const NOT_A_VENUE_SITE = /(^|\.)(google\.[a-z.]+|goo\.gl|orderaddisbites\.com|foodyas\.com|restaurantguru\.com)$/i;

function venueWebsite(url: string | null): string | null {
  if (!url) return null;
  try {
    const { hostname, protocol } = new URL(url);
    return protocol === "https:" && !NOT_A_VENUE_SITE.test(hostname) ? url : null;
  } catch {
    return null;
  }
}

function toPlace(c: CuratedPlace): typeof s.places.$inferInsert {
  const eventText = c.event
    ? `${c.event.name} every ${c.event.weekday}, ${c.event.start}–${c.event.end}${c.event.bookingByPhone ? " (book by phone)" : ""}.`
    : null;
  const extraPhones = (c.phones ?? []).slice(1);
  const description = [
    c.description,
    eventText,
    hoursText(c.openingHours),
    extraPhones.length ? `Also: ${extraPhones.join(", ")}.` : null,
  ]
    .filter(Boolean)
    .join(" ");
  const tags = [
    ...new Set(
      [c.subcategory, ...(c.tags ?? []), ...(c.amenities ?? []), c.event?.name]
        .filter((t): t is string => Boolean(t))
        .map((t) => t.toLowerCase().slice(0, 30)),
    ),
  ].slice(0, 10);
  const goodFor = [
    ...new Set((c.bestFor ?? []).map((b) => GOOD_FOR[b.toLowerCase()]).filter(Boolean)),
  ];
  return {
    id: c.slug,
    name: c.name,
    neighborhood: c.area ?? c.city,
    category: c.category,
    kind: "place",
    status: "active",
    description: description || null,
    latitude: c.latitude,
    longitude: c.longitude,
    address: c.locationText,
    city: c.city,
    country: "Ethiopia",
    mapUrl: c.googleMapsUrl,
    phone: c.phones?.[0] ?? null,
    website: venueWebsite(c.sourceUrl),
    images: c.imageUrls ?? [],
    tags,
    goodFor,
    source: "manual",
  };
}

function toPrices(c: CuratedPlace): (typeof s.placePrices.$inferInsert)[] {
  return (c.menuItems ?? []).map((m) => {
    const range = m.priceType === "range" && m.priceMax !== null && m.priceMax > m.priceMin;
    return {
      placeId: c.slug,
      label: (m.priceType === "from" ? `${m.name} (from)` : m.name).slice(0, 80),
      pricingType: range ? "RANGE" : "FIXED",
      currency: c.currency,
      minPrice: m.priceMin,
      maxPrice: m.priceType === "from" ? null : (m.priceMax ?? m.priceMin),
      unit: /per person/i.test(m.name) || c.event ? "person" : "item",
      // Kids' prices mustn't become the "From" headline.
      audience: /\bkids?\b|children/i.test(m.name) ? "child" : "all",
      notes: c.priceNote,
      verificationStatus: "unverified",
      source: "admin",
    };
  });
}

export function loadCuratedPlaces(): CuratedPlace[] {
  return JSON.parse(readFileSync(CURATED_FILE, "utf8")) as CuratedPlace[];
}

export async function seedCuratedPlaces(db: Database, curated = loadCuratedPlaces()) {
  if (curated.length === 0) return;
  const counts = await db.transaction(async (tx) => {
    const ids = curated.map((c) => c.slug);
    const existing = new Set(
      (await tx.select({ id: s.places.id }).from(s.places).where(inArray(s.places.id, ids))).map((r) => r.id),
    );
    let added = 0;
    let prices = 0;
    for (const c of curated) {
      if (!existing.has(c.slug)) {
        await tx.insert(s.places).values(toPlace(c));
        added++;
      }
      const rows = toPrices(c);
      if (rows.length === 0) continue;
      const [{ n }] = await tx
        .select({ n: sql<number>`count(*)::int` })
        .from(s.placePrices)
        .where(eq(s.placePrices.placeId, c.slug));
      if (n === 0) {
        await tx.insert(s.placePrices).values(rows);
        prices += rows.length;
      }
    }
    return { added, prices };
  });
  if (counts.added || counts.prices) logger.info(counts, "Seeded curated restaurants and cafés");
}
