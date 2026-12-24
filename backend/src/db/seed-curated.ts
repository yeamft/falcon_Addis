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
  family: "family",
  working: "working",
  romantic: "romantic",
  birthday: "birthday",
};

function hoursText(hours: Record<string, string> | null): string | null {
  if (!hours) return null;
  const parts = Object.entries(hours).map(([day, range]) => {
    const label = day === "daily" ? "Daily" : day[0].toUpperCase() + day.slice(1);
    return `${label} ${range.replace("-", "–")}`;
  });
  return parts.length ? `Hours: ${parts.join(", ")}.` : null;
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
    website: c.source === "Venue website" ? c.sourceUrl : null,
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
