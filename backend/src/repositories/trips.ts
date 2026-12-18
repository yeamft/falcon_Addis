import { and, asc, desc, eq, inArray } from "drizzle-orm";
import { db, type DbOrTx } from "../db/client";
import { tripStops, trips } from "../db/schema";
import type { Trip } from "../types";

type TripRow = typeof trips.$inferSelect;

async function withStops(rows: TripRow[], tx: DbOrTx = db()): Promise<Trip[]> {
  if (rows.length === 0) return [];
  const stops = await tx
    .select()
    .from(tripStops)
    .where(
      inArray(
        tripStops.tripId,
        rows.map((r) => r.id),
      ),
    )
    .orderBy(asc(tripStops.position));
  const byTrip = new Map<string, string[]>();
  for (const s of stops) byTrip.set(s.tripId, [...(byTrip.get(s.tripId) ?? []), s.placeId]);
  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    ownerId: r.ownerId,
    stopPlaceIds: byTrip.get(r.id) ?? [],
    templateId: r.templateId ?? undefined,
    budget: r.budget ?? undefined,
    costSettings: r.costSettings ?? undefined,
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt.toISOString(),
  }));
}

async function replaceStops(tripId: string, placeIds: string[], tx: DbOrTx) {
  await tx.delete(tripStops).where(eq(tripStops.tripId, tripId));
  if (placeIds.length) {
    await tx.insert(tripStops).values(placeIds.map((placeId, position) => ({ tripId, placeId, position })));
  }
}

export interface TripInput {
  title: string;
  stopPlaceIds: string[];
  templateId?: string | null;
  budget?: number | null;
  costSettings?: Record<string, unknown> | null;
}

export const tripsRepo = {
  async forOwner(ownerId: string, limit = 200) {
    const rows = await db()
      .select()
      .from(trips)
      .where(eq(trips.ownerId, ownerId))
      .orderBy(desc(trips.createdAt))
      .limit(limit);
    return withStops(rows);
  },

  async findById(id: string, ownerId: string) {
    const rows = await db()
      .select()
      .from(trips)
      .where(and(eq(trips.id, id), eq(trips.ownerId, ownerId)))
      .limit(1);
    return (await withStops(rows))[0] ?? null;
  },

  async create(ownerId: string, input: TripInput) {
    const { stopPlaceIds, ...fields } = input;
    return db().transaction(async (tx) => {
      const [row] = await tx.insert(trips).values({ ownerId, ...fields }).returning();
      await replaceStops(row.id, stopPlaceIds, tx);
      return (await withStops([row], tx))[0];
    });
  },

  async update(id: string, ownerId: string, patch: Partial<TripInput>) {
    const { stopPlaceIds: _stops, ...fields } = patch;
    return db().transaction(async (tx) => {
      const [row] = await tx
        .update(trips)
        // Always touch the row so updatedAt moves even when only stops changed.
        .set({ ...fields, updatedAt: new Date() })
        .where(and(eq(trips.id, id), eq(trips.ownerId, ownerId)))
        .returning();
      if (!row) return null;
      if (patch.stopPlaceIds) await replaceStops(id, patch.stopPlaceIds, tx);
      return (await withStops([row], tx))[0];
    });
  },

  async delete(id: string, ownerId: string) {
    const rows = await db()
      .delete(trips)
      .where(and(eq(trips.id, id), eq(trips.ownerId, ownerId)))
      .returning({ id: trips.id });
    return rows.length > 0;
  },
};
