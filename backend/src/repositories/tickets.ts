import { and, asc, eq, inArray, notInArray, sql } from "drizzle-orm";
import { db, type DbOrTx } from "../db/client";
import { places, ticketTypes, ticketWaves } from "../db/schema";
import { conflict } from "../lib/errors";
import { currentWaveId, priceSummary } from "../lib/tickets";
import type { TicketType, TicketWave, WaveTrigger } from "../types";

export interface TicketWaveInput {
  id?: string;
  name: string;
  description?: string;
  price: number;
  quantity: number;
  maxPerOrder?: number | null;
  trigger: WaveTrigger;
  startsAt?: string | null;
}

export interface TicketTypeInput {
  id?: string;
  name: string;
  description?: string;
  waves: TicketWaveInput[];
}

type WaveRow = typeof ticketWaves.$inferSelect;

const toWave = (r: WaveRow): TicketWave => ({
  id: r.id,
  name: r.name,
  description: r.description ?? undefined,
  price: r.price,
  currency: r.currency,
  quantity: r.quantity,
  maxPerOrder: r.maxPerOrder ?? undefined,
  trigger: r.trigger,
  startsAt: r.startsAt?.toISOString(),
  sold: r.sold,
});

export const ticketsRepo = {
  async forPlace(placeId: string, tx: DbOrTx = db()): Promise<TicketType[]> {
    const types = await tx
      .select()
      .from(ticketTypes)
      .where(eq(ticketTypes.placeId, placeId))
      .orderBy(asc(ticketTypes.position));
    if (types.length === 0) return [];
    const waves = await tx
      .select()
      .from(ticketWaves)
      .where(
        inArray(
          ticketWaves.ticketTypeId,
          types.map((t) => t.id),
        ),
      )
      .orderBy(asc(ticketWaves.position));
    const now = new Date();
    return types.map((t) => {
      const list = waves.filter((w) => w.ticketTypeId === t.id).map(toWave);
      return {
        id: t.id,
        name: t.name,
        description: t.description ?? undefined,
        waves: list,
        currentWaveId: currentWaveId(list, now),
      };
    });
  },

  /** Keeps the one-line price that cards and older clients show in step with the live waves. */
  async refreshPriceSummary(placeId: string, tx: DbOrTx = db()) {
    const live = (await ticketsRepo.forPlace(placeId, tx)).flatMap((t) => {
      const wave = t.waves.find((w) => w.id === t.currentWaveId) ?? t.waves[0];
      return wave ? [wave] : [];
    });
    await tx.update(places).set({ eventPrice: priceSummary(live) }).where(eq(places.id, placeId));
  },

  /**
   * Replaces an event's ticket setup with `input`, in one transaction. Items with an id
   * are updated in place (so sales history stays attached); items without one are added;
   * the rest are removed, unless tickets were already sold in them.
   */
  async replace(placeId: string, input: TicketTypeInput[]): Promise<TicketType[]> {
    return db().transaction(async (tx) => {
      const existingTypes = await tx.select().from(ticketTypes).where(eq(ticketTypes.placeId, placeId));
      const ownTypeIds = new Set(existingTypes.map((t) => t.id));
      const keepTypeIds = input.map((t) => t.id).filter((id): id is string => !!id && ownTypeIds.has(id));

      // Removed ticket types: refuse if anything was sold.
      const removed = existingTypes.filter((t) => !keepTypeIds.includes(t.id)).map((t) => t.id);
      if (removed.length) {
        const [{ sold }] = await tx
          .select({ sold: sql<number>`coalesce(sum(${ticketWaves.sold}), 0)::int` })
          .from(ticketWaves)
          .where(inArray(ticketWaves.ticketTypeId, removed));
        if (sold > 0) throw conflict("A ticket type that has sales can't be removed");
        await tx.delete(ticketTypes).where(inArray(ticketTypes.id, removed));
      }

      for (const [position, type] of input.entries()) {
        let typeId: string;
        if (type.id && ownTypeIds.has(type.id)) {
          typeId = type.id;
          await tx
            .update(ticketTypes)
            .set({ name: type.name, description: type.description ?? null, position })
            .where(eq(ticketTypes.id, typeId));
        } else {
          const [row] = await tx
            .insert(ticketTypes)
            .values({ placeId, name: type.name, description: type.description, position })
            .returning({ id: ticketTypes.id });
          typeId = row.id;
        }
        await replaceWaves(tx, typeId, type.waves);
      }

      await ticketsRepo.refreshPriceSummary(placeId, tx);
      return ticketsRepo.forPlace(placeId, tx);
    });
  },
};

async function replaceWaves(tx: DbOrTx, typeId: string, waves: TicketWaveInput[]) {
  const existing = await tx.select().from(ticketWaves).where(eq(ticketWaves.ticketTypeId, typeId));
  const ownIds = new Set(existing.map((w) => w.id));
  const keepIds = waves.map((w) => w.id).filter((id): id is string => !!id && ownIds.has(id));

  const removed = existing.filter((w) => !keepIds.includes(w.id));
  if (removed.some((w) => w.sold > 0)) throw conflict("A ticket wave that has sales can't be removed");
  await tx
    .delete(ticketWaves)
    .where(
      keepIds.length
        ? and(eq(ticketWaves.ticketTypeId, typeId), notInArray(ticketWaves.id, keepIds))
        : eq(ticketWaves.ticketTypeId, typeId),
    );
  // Park kept waves on negative positions so reordering can't collide with the unique index.
  if (keepIds.length) {
    await tx
      .update(ticketWaves)
      .set({ position: sql`-1 - ${ticketWaves.position}` })
      .where(inArray(ticketWaves.id, keepIds));
  }

  for (const [index, wave] of waves.entries()) {
    const values = {
      name: wave.name,
      description: wave.description ?? null,
      price: wave.price,
      quantity: wave.quantity,
      maxPerOrder: wave.maxPerOrder ?? null,
      trigger: wave.trigger,
      startsAt: wave.trigger === "date" && wave.startsAt ? new Date(wave.startsAt) : null,
      position: index + 1,
    };
    const current = wave.id ? existing.find((w) => w.id === wave.id) : undefined;
    if (current) {
      if (wave.quantity < current.sold) {
        throw conflict(`"${wave.name}" already sold ${current.sold}; its quantity can't go lower`);
      }
      await tx.update(ticketWaves).set(values).where(eq(ticketWaves.id, current.id));
    } else {
      await tx.insert(ticketWaves).values({ ...values, ticketTypeId: typeId });
    }
  }
}
