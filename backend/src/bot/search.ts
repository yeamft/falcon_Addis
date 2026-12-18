import { and, asc, eq, gte, ilike, isNotNull, isNull, lte, or, sql, type SQL } from "drizzle-orm";
import { db } from "../db/client";
import { organizations, places } from "../db/schema";
import { placesRepo } from "../repositories";
import { toPlace } from "../repositories/mappers";
import type { Place, PlacePrice } from "../types";
import type { BotQuery } from "./parse";

export interface BotPlace extends Place {
  prices: PlacePrice[];
  /** Typical spend per person in ETB, from listed per-person prices; null when unknown. */
  spend: { min: number; max: number } | null;
}

/** Listings anyone may see: live, public, and not from a suspended organization. */
const visible = (): SQL =>
  and(
    eq(places.status, "active"),
    eq(places.visibility, "public"),
    or(isNull(places.organizationId), isNull(organizations.suspendedAt)),
  )!;

async function select(where: SQL[], limit: number, orderBy: SQL[] = []): Promise<Place[]> {
  const rows = await db()
    .select({ place: places })
    .from(places)
    .leftJoin(organizations, eq(organizations.id, places.organizationId))
    .where(and(visible(), ...where))
    .orderBy(...orderBy)
    .limit(limit);
  return rows.map((r) => toPlace(r.place));
}

/** Per-person spend from required prices, as the app shows it ("120–350 ETB per person"). */
export function spendPerPerson(prices: PlacePrice[]): { min: number; max: number } | null {
  const required = prices.filter((p) => !p.isOptional);
  if (required.length && required.every((p) => p.pricingType === "FREE")) return { min: 0, max: 0 };
  const perPerson = required.filter(
    (p) => p.pricingType !== "FREE" && p.unit === "person" && p.minPrice != null && p.audience !== "child",
  );
  if (!perPerson.length) return null;
  return {
    min: Math.min(...perPerson.map((p) => p.minPrice!)),
    max: Math.max(...perPerson.map((p) => p.maxPrice ?? p.minPrice!)),
  };
}

/** "From 300 ETB" / "500 ETB" / "Free" → the lowest ticket price, or null. */
function eventFrom(p: Place): number | null {
  if (!p.eventPrice) return null;
  if (/free/i.test(p.eventPrice)) return 0;
  const n = /(\d[\d,]*)/.exec(p.eventPrice);
  return n ? Number(n[1].replace(/,/g, "")) : null;
}

async function withSpend(list: Place[]): Promise<BotPlace[]> {
  return (await placesRepo.withPrices(list)).map((p) => ({ ...p, spend: spendPerPerson(p.prices) }));
}

/** Better answers first: checked by the team, has a photo, has prices, well reviewed. */
function score(p: BotPlace): number {
  return (
    (p.lastVerifiedAt ? 4 : 0) +
    (p.images.length ? 2 : 0) +
    (p.spend ? 1.5 : 0) +
    (p.goodFor.length ? 0.5 : 0) +
    (p.rating ?? 0) / 2 +
    (p.source === "manual" ? 0.5 : 0)
  );
}

let neighborhoodCache: { at: number; list: string[] } | null = null;

/** The neighbourhood names in use, for reading them out of messages (cached 10 minutes). */
export async function knownNeighborhoods(): Promise<string[]> {
  if (neighborhoodCache && Date.now() - neighborhoodCache.at < 600_000) return neighborhoodCache.list;
  const rows = await db()
    .selectDistinct({ n: places.neighborhood })
    .from(places)
    .where(eq(places.status, "active"));
  neighborhoodCache = { at: Date.now(), list: rows.map((r) => r.n).filter((n) => n.length >= 3) };
  return neighborhoodCache.list;
}

export interface SearchResult {
  places: BotPlace[];
  /** Conditions dropped to find anything, e.g. ["romantic"], so the reply can say so. */
  relaxed: string[];
}

async function findPlaces(q: BotQuery, limit: number): Promise<BotPlace[]> {
  const where: SQL[] = [eq(places.kind, "place")];
  if (q.category) where.push(eq(places.category, q.category));
  if (q.neighborhood) where.push(eq(places.neighborhood, q.neighborhood));
  if (q.goodFor) where.push(sql`${places.goodFor} @> array[${q.goodFor}]::text[]`);
  if (q.text) {
    const term = `%${q.text.replace(/[%_\\]/g, (c) => `\\${c}`)}%`;
    where.push(or(ilike(places.name, term), ilike(places.description, term))!);
  }
  let found = await withSpend(await select(where, 300));
  if (q.maxBudget != null) found = found.filter((p) => p.spend && p.spend.min <= q.maxBudget!);
  return found.sort((a, b) => score(b) - score(a)).slice(0, limit);
}

/**
 * Places matching what someone asked for, best first. When nothing matches every
 * condition, drops the least important one at a time (name words, then "good for", then
 * the area) and reports what it dropped.
 */
export async function searchPlaces(q: BotQuery, limit = 3): Promise<SearchResult> {
  if (q.category === "event") {
    return { places: await upcomingEvents({ neighborhood: q.neighborhood, maxBudget: q.maxBudget }, limit), relaxed: [] };
  }
  const attempts: [BotQuery, string[]][] = [
    [q, []],
    [{ ...q, text: undefined }, q.text ? [`"${q.text}"`] : []],
    [{ ...q, text: undefined, goodFor: undefined }, [q.text && `"${q.text}"`, q.goodFor].filter(Boolean) as string[]],
    [
      { ...q, text: undefined, goodFor: undefined, neighborhood: undefined },
      [q.text && `"${q.text}"`, q.goodFor, q.neighborhood].filter(Boolean) as string[],
    ],
  ];
  const seen = new Set<string>();
  for (const [attempt, relaxed] of attempts) {
    const key = JSON.stringify(attempt);
    if (seen.has(key)) continue;
    seen.add(key);
    const found = await findPlaces(attempt, limit);
    if (found.length) return { places: found, relaxed };
  }
  return { places: [], relaxed: [] };
}

/** Events that haven't ended, soonest first; `withinHours` limits how far ahead to look. */
export async function upcomingEvents(
  opts: { withinHours?: number; neighborhood?: string; maxBudget?: number } = {},
  limit = 5,
): Promise<BotPlace[]> {
  const now = new Date();
  const where: SQL[] = [
    eq(places.kind, "event"),
    isNotNull(places.startsAt),
    or(gte(places.endsAt, now), and(isNull(places.endsAt), gte(places.startsAt, new Date(now.getTime() - 3 * 3600_000))))!,
  ];
  if (opts.withinHours) where.push(lte(places.startsAt, new Date(now.getTime() + opts.withinHours * 3600_000)));
  if (opts.neighborhood) where.push(eq(places.neighborhood, opts.neighborhood));
  let found = await select(where, 50, [asc(places.startsAt)]);
  if (opts.maxBudget != null) found = found.filter((p) => (eventFrom(p) ?? Infinity) <= opts.maxBudget!);
  return withSpend(found.slice(0, limit));
}

/** The closest places to a point, optionally of one category. */
export async function nearbyPlaces(lat: number, lng: number, limit = 3, category?: string): Promise<(BotPlace & { km: number })[]> {
  const where: SQL[] = [eq(places.kind, "place"), isNotNull(places.latitude), isNotNull(places.longitude)];
  if (category) where.push(eq(places.category, category));
  // A ~3 km box first, so the distance sort only sees nearby rows; widen if it's empty.
  for (const box of [0.03, 0.08, 0.3]) {
    const inBox = await select(
      [
        ...where,
        gte(places.latitude, lat - box),
        lte(places.latitude, lat + box),
        gte(places.longitude, lng - box),
        lte(places.longitude, lng + box),
      ],
      500,
    );
    if (inBox.length === 0) continue;
    const ranked = inBox
      .map((p) => ({ p, km: Math.hypot((p.latitude! - lat) * 111, (p.longitude! - lng) * 110) }))
      .sort((a, b) => a.km - b.km)
      .slice(0, limit);
    const priced = await withSpend(ranked.map((r) => r.p));
    return priced.map((p, i) => ({ ...p, km: ranked[i].km }));
  }
  return [];
}

export async function findPlace(id: string): Promise<BotPlace | null> {
  const [p] = await select([eq(places.id, id)], 1);
  return p ? (await withSpend([p]))[0] : null;
}
