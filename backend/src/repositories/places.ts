import { and, arrayContains, asc, count, desc, eq, ilike, inArray, isNull, lt, or, sql, type SQL } from "drizzle-orm";
import { db, type DbOrTx } from "../db/client";
import { businessListings, organizations, placePrices, places } from "../db/schema";
import type { Cursor } from "../lib/pagination";
import { toPage } from "../lib/pagination";
import type { Place, PlaceKind, PlacePrice, PlaceStatus, PlaceWithPrices } from "../types";
import { toPlace, toPrice } from "./mappers";

export interface PlaceFilters {
  q?: string;
  category?: string;
  neighborhood?: string;
  kind?: PlaceKind;
  organizationId?: string;
  /** Only places marked as good for this occasion. */
  goodFor?: string;
}

/** Escapes LIKE wildcards so a search for "100%" matches literally. */
const likeTerm = (q: string) => `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;

function filterConditions(f: PlaceFilters): SQL[] {
  const out: SQL[] = [];
  if (f.q) {
    const term = likeTerm(f.q);
    out.push(or(ilike(places.name, term), ilike(places.description, term), ilike(places.category, term))!);
  }
  if (f.category) out.push(eq(places.category, f.category));
  if (f.neighborhood) out.push(eq(places.neighborhood, f.neighborhood));
  if (f.kind) out.push(eq(places.kind, f.kind));
  if (f.organizationId) out.push(eq(places.organizationId, f.organizationId));
  if (f.goodFor) out.push(arrayContains(places.goodFor, [f.goodFor]));
  return out;
}

const afterCursor = (c: Cursor) =>
  or(lt(places.createdAt, c.createdAt), and(eq(places.createdAt, c.createdAt), lt(places.id, c.id)))!;

export type PlaceInsert = typeof places.$inferInsert;

export const placesRepo = {
  /**
   * Public discovery: active places whose organization (if any) is not suspended, newest
   * first, one page at a time.
   */
  async listActive(filters: PlaceFilters, page: { limit: number; cursor: Cursor | null }) {
    const where = and(
      eq(places.status, "active"),
      eq(places.visibility, "public"),
      or(isNull(places.organizationId), isNull(organizations.suspendedAt)),
      ...filterConditions(filters),
      page.cursor ? afterCursor(page.cursor) : undefined,
    );
    const rows = await db()
      .select({ place: places })
      .from(places)
      .leftJoin(organizations, eq(organizations.id, places.organizationId))
      .where(where)
      .orderBy(desc(places.createdAt), desc(places.id))
      .limit(page.limit + 1);
    return toPage(
      rows.map((r) => r.place),
      page.limit,
      toPlace,
    );
  },

  async list(
    scope: { status?: PlaceStatus; organizationId?: string; createdBy?: string },
    page: { limit: number; cursor: Cursor | null },
  ) {
    const where = and(
      scope.status ? eq(places.status, scope.status) : undefined,
      scope.organizationId ? eq(places.organizationId, scope.organizationId) : undefined,
      scope.createdBy ? eq(places.createdBy, scope.createdBy) : undefined,
      page.cursor ? afterCursor(page.cursor) : undefined,
    );
    const rows = await db()
      .select()
      .from(places)
      .where(where)
      .orderBy(desc(places.createdAt), desc(places.id))
      .limit(page.limit + 1);
    return toPage(rows, page.limit, toPlace);
  },

  /** Places the user manages: their organizations' listings plus what they created themselves. */
  async listManagedBy(userId: string, organizationIds: string[], limit: number) {
    const rows = await db()
      .select()
      .from(places)
      .where(
        organizationIds.length
          ? or(inArray(places.organizationId, organizationIds), eq(places.createdBy, userId))
          : eq(places.createdBy, userId),
      )
      .orderBy(desc(places.createdAt))
      .limit(limit);
    return rows.map(toPlace);
  },

  async findById(id: string, tx: DbOrTx = db()): Promise<Place | null> {
    const [row] = await tx.select().from(places).where(eq(places.id, id)).limit(1);
    return row ? toPlace(row) : null;
  },

  async create(input: PlaceInsert, tx: DbOrTx = db()) {
    const [row] = await tx.insert(places).values(input).returning();
    return toPlace(row);
  },

  async update(id: string, patch: Partial<PlaceInsert>) {
    const [row] = await db().update(places).set(patch).where(eq(places.id, id)).returning();
    return row ? toPlace(row) : null;
  },

  async approve(id: string) {
    const [row] = await db()
      .update(places)
      .set({ status: "active" })
      .where(and(eq(places.id, id), eq(places.status, "pending")))
      .returning();
    return row ? toPlace(row) : null;
  },

  /** Pending → archived. Returns null unless the place was pending. */
  async reject(id: string) {
    const [row] = await db()
      .update(places)
      .set({ status: "archived" })
      .where(and(eq(places.id, id), eq(places.status, "pending")))
      .returning();
    return row ? toPlace(row) : null;
  },

  /** Removes the place for good, with its prices, live status and reports (cascade). */
  async delete(id: string) {
    const [row] = await db().delete(places).where(eq(places.id, id)).returning();
    return row ? toPlace(row) : null;
  },

  async count(status?: PlaceStatus) {
    const [row] = await db()
      .select({ n: count() })
      .from(places)
      .where(status ? eq(places.status, status) : undefined);
    return row.n;
  },

  /** Adds each place's prices with one query for the whole page (no N+1). */
  async withPrices(list: Place[]): Promise<PlaceWithPrices[]> {
    if (list.length === 0) return [];
    const rows = await db()
      .select()
      .from(placePrices)
      .where(
        inArray(
          placePrices.placeId,
          list.map((p) => p.id),
        ),
      )
      .orderBy(asc(placePrices.createdAt));
    const byPlace = new Map<string, PlacePrice[]>();
    for (const r of rows) {
      const arr = byPlace.get(r.placeId) ?? [];
      arr.push(toPrice(r));
      byPlace.set(r.placeId, arr);
    }
    return list.map((p) => ({ ...p, prices: byPlace.get(p.id) ?? [] }));
  },

  /** Keeps the denormalised rating in step with a review being added or changed. */
  async applyRatingDelta(placeId: string, sumDelta: number, countDelta: number, tx: DbOrTx) {
    await tx
      .update(places)
      .set({
        ratingSum: sql`${places.ratingSum} + ${sumDelta}`,
        reviewCount: sql`${places.reviewCount} + ${countDelta}`,
      })
      .where(eq(places.id, placeId));
  },

  async ensureListing(placeId: string, organizationId: string, tx: DbOrTx = db()) {
    await tx.insert(businessListings).values({ placeId, organizationId }).onConflictDoNothing();
  },
};
