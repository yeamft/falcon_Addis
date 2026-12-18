import { randomInt } from "node:crypto";
import { and, asc, count, desc, eq, getTableColumns, gte, ilike, inArray, isNotNull, lt, or, sql, type SQL } from "drizzle-orm";
import { db, type DbOrTx } from "../db/client";
import { issuedTickets, orders, places, ticketTypes, ticketWaves, users } from "../db/schema";
import { badRequest, conflict, notFound } from "../lib/errors";
import type { Cursor } from "../lib/pagination";
import { toPage } from "../lib/pagination";
import { currentWaveId } from "../lib/tickets";
import type { IssuedTicket, Order, OrderChannel, OrderStatus, PaymentMethod } from "../types";
import { ticketsRepo } from "./tickets";

/** No 0/O, 1/I/L: codes get read out loud and typed at the door. */
const ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
const randomCode = (length: number) => Array.from({ length }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");

/** Most tickets one sale may issue, whatever the waves allow. */
export const MAX_TICKETS_PER_SALE = 50;

export interface SaleInput {
  placeId: string;
  buyerName: string;
  buyerPhone?: string;
  buyerEmail?: string;
  items: { ticketTypeId: string; quantity: number }[];
  paymentMethod: PaymentMethod;
  channel: OrderChannel;
  note?: string;
}

/** Who may see which orders: a list of organization ids, or "all" for platform admins. */
export type SalesScope = string[] | "all";

export interface OrderFilters {
  placeId?: string;
  status?: OrderStatus;
  soldBy?: string;
  paymentMethod?: PaymentMethod;
  q?: string;
}

type OrderRow = typeof orders.$inferSelect;
type TicketRow = typeof issuedTickets.$inferSelect;

const toTicket = (r: TicketRow): IssuedTicket => ({
  id: r.id,
  orderId: r.orderId,
  placeId: r.placeId,
  ticketTypeId: r.ticketTypeId ?? undefined,
  waveId: r.waveId ?? undefined,
  ticketTypeName: r.ticketTypeName,
  waveName: r.waveName,
  price: r.price,
  code: r.code,
  status: r.status,
  checkedInAt: r.checkedInAt?.toISOString(),
  checkedInBy: r.checkedInBy ?? undefined,
  createdAt: r.createdAt.toISOString(),
});

const toOrder = (
  r: OrderRow & { placeName?: string | null; soldByName?: string | null },
  tickets: TicketRow[],
): Order => ({
  id: r.id,
  number: r.number,
  placeId: r.placeId,
  placeName: r.placeName ?? undefined,
  organizationId: r.organizationId ?? undefined,
  buyerName: r.buyerName,
  buyerPhone: r.buyerPhone ?? undefined,
  buyerEmail: r.buyerEmail ?? undefined,
  channel: r.channel,
  paymentMethod: r.paymentMethod,
  status: r.status,
  total: r.total,
  currency: r.currency,
  soldBy: r.soldBy ?? undefined,
  soldByName: r.soldByName ?? undefined,
  note: r.note ?? undefined,
  refundedAt: r.refundedAt?.toISOString(),
  createdAt: r.createdAt.toISOString(),
  tickets: tickets.filter((t) => t.orderId === r.id).map(toTicket),
});

function scopeFilter(scope: SalesScope): SQL | undefined {
  if (scope === "all") return undefined;
  if (scope.length === 0) return sql`false`;
  return inArray(orders.organizationId, scope);
}

async function withTickets(rows: (OrderRow & { placeName: string | null; soldByName: string | null })[], tx: DbOrTx) {
  const tickets = rows.length
    ? await tx
        .select()
        .from(issuedTickets)
        .where(
          inArray(
            issuedTickets.orderId,
            rows.map((r) => r.id),
          ),
        )
        .orderBy(asc(issuedTickets.createdAt), asc(issuedTickets.position))
    : [];
  return rows.map((r) => toOrder(r, tickets));
}

/** Valid tickets per order, to join into the per-buyer and per-seller reports. */
function ticketCounts() {
  return db()
    .select({ orderId: issuedTickets.orderId, n: sql<number>`count(*)`.as("n") })
    .from(issuedTickets)
    .where(eq(issuedTickets.status, "valid"))
    .groupBy(issuedTickets.orderId)
    .as("tc");
}

function selectOrders(tx: DbOrTx) {
  return tx
    .select({ ...getTableColumns(orders), placeName: places.name, soldByName: users.name })
    .from(orders)
    .innerJoin(places, eq(places.id, orders.placeId))
    .leftJoin(users, eq(users.id, orders.soldBy));
}

export const salesRepo = {
  /**
   * Records a sale and issues one ticket per admission, all in one transaction. Each ticket
   * is taken from whichever wave is live at that moment, so a large order that empties a
   * wave carries on into the next "sell out" wave at its price.
   */
  async sell(input: SaleInput, soldBy: string | null, organizationId: string | null): Promise<Order> {
    const wanted = input.items.filter((i) => i.quantity > 0);
    const totalQuantity = wanted.reduce((n, i) => n + i.quantity, 0);
    if (totalQuantity === 0) throw badRequest("Choose at least one ticket");
    if (totalQuantity > MAX_TICKETS_PER_SALE) throw badRequest(`At most ${MAX_TICKETS_PER_SALE} tickets per sale`);

    return db().transaction(async (tx) => {
      const [place] = await tx
        .select({ id: places.id, capacity: places.capacity, status: places.status, kind: places.kind })
        .from(places)
        .where(eq(places.id, input.placeId))
        .for("update");
      if (!place || place.kind !== "event") throw notFound("Event");
      if (place.status === "archived") throw conflict("This event is archived");

      const types = await tx.select().from(ticketTypes).where(eq(ticketTypes.placeId, input.placeId));
      const typeIds = types.map((t) => t.id);
      const waves = typeIds.length
        ? await tx
            .select()
            .from(ticketWaves)
            .where(inArray(ticketWaves.ticketTypeId, typeIds))
            .orderBy(asc(ticketWaves.position))
            .for("update")
        : [];

      if (place.capacity) {
        const [{ issued }] = await tx
          .select({ issued: count() })
          .from(issuedTickets)
          .where(and(eq(issuedTickets.placeId, input.placeId), eq(issuedTickets.status, "valid")));
        const left = place.capacity - issued;
        if (totalQuantity > left) {
          throw conflict(left > 0 ? `Only ${left} places left at this event` : "This event is at capacity");
        }
      }

      const now = new Date();
      const complimentary = input.paymentMethod === "complimentary";
      const lines: { type: (typeof types)[number]; wave: (typeof waves)[number] }[] = [];
      for (const item of wanted) {
        const type = types.find((t) => t.id === item.ticketTypeId);
        if (!type) throw badRequest("That ticket type isn't on sale for this event");
        const typeWaves = waves.filter((w) => w.ticketTypeId === type.id);
        for (let n = 0; n < item.quantity; n++) {
          const liveId = currentWaveId(
            typeWaves.map((w) => ({ ...w, startsAt: w.startsAt?.toISOString() })),
            now,
          );
          const wave = typeWaves.find((w) => w.id === liveId);
          if (!wave) {
            throw conflict(
              n === 0 ? `${type.name} tickets are sold out` : `Only ${n} ${type.name} tickets are available right now`,
            );
          }
          if (n === 0 && wave.maxPerOrder && item.quantity > wave.maxPerOrder) {
            throw badRequest(`At most ${wave.maxPerOrder} ${type.name} tickets per order`);
          }
          wave.sold += 1;
          lines.push({ type, wave });
        }
      }

      for (const wave of new Set(lines.map((l) => l.wave))) {
        await tx.update(ticketWaves).set({ sold: wave.sold }).where(eq(ticketWaves.id, wave.id));
      }

      const total = complimentary ? 0 : lines.reduce((sum, l) => sum + Number(l.wave.price), 0);
      const [order] = await tx
        .insert(orders)
        .values({
          number: `FA-${randomCode(7)}`,
          placeId: input.placeId,
          organizationId,
          buyerName: input.buyerName,
          buyerPhone: input.buyerPhone || null,
          buyerEmail: input.buyerEmail?.toLowerCase() || null,
          channel: input.channel,
          paymentMethod: input.paymentMethod,
          total,
          soldBy,
          note: input.note || null,
        })
        .returning();
      await tx.insert(issuedTickets).values(
        lines.map((l, position) => ({
          orderId: order.id,
          position,
          placeId: input.placeId,
          ticketTypeId: l.type.id,
          waveId: l.wave.id,
          ticketTypeName: l.type.name,
          waveName: l.wave.name,
          price: complimentary ? 0 : l.wave.price,
          code: randomCode(12),
        })),
      );
      await ticketsRepo.refreshPriceSummary(input.placeId, tx);
      return (await salesRepo.findOrder(order.id, tx))!;
    });
  },

  async findOrder(id: string, tx: DbOrTx = db()): Promise<Order | null> {
    const rows = await selectOrders(tx).where(eq(orders.id, id));
    return rows.length ? (await withTickets(rows, tx))[0] : null;
  },

  async listOrders(scope: SalesScope, filters: OrderFilters, page: { limit: number; cursor: Cursor | null }) {
    const term = filters.q ? `%${filters.q.replace(/[\\%_]/g, (c) => `\\${c}`)}%` : null;
    const { cursor } = page;
    const rows = await selectOrders(db())
      .where(
        and(
          scopeFilter(scope),
          filters.placeId ? eq(orders.placeId, filters.placeId) : undefined,
          filters.status ? eq(orders.status, filters.status) : undefined,
          filters.soldBy ? eq(orders.soldBy, filters.soldBy) : undefined,
          filters.paymentMethod ? eq(orders.paymentMethod, filters.paymentMethod) : undefined,
          term
            ? or(
                ilike(orders.number, term),
                ilike(orders.buyerName, term),
                ilike(orders.buyerPhone, term),
                ilike(orders.buyerEmail, term),
                ilike(places.name, term),
              )
            : undefined,
          cursor
            ? or(
                lt(orders.createdAt, cursor.createdAt),
                and(eq(orders.createdAt, cursor.createdAt), lt(orders.id, cursor.id)),
              )
            : undefined,
        ),
      )
      .orderBy(desc(orders.createdAt), desc(orders.id))
      .limit(page.limit + 1);
    const pageRows = toPage(rows, page.limit, (r) => r);
    return { items: await withTickets(pageRows.items, db()), nextCursor: pageRows.nextCursor };
  },

  /** Refunds a whole order: its tickets stop working and go back on sale. */
  async refund(id: string, by: string): Promise<Order> {
    return db().transaction(async (tx) => {
      const [order] = await tx.select().from(orders).where(eq(orders.id, id)).for("update");
      if (!order) throw notFound("Order");
      if (order.status === "refunded") throw conflict("This order is already refunded");
      const tickets = await tx.select().from(issuedTickets).where(eq(issuedTickets.orderId, id));
      if (tickets.some((t) => t.checkedInAt)) throw conflict("A ticket in this order was already used at the door");

      const perWave = new Map<string, number>();
      for (const t of tickets) if (t.waveId) perWave.set(t.waveId, (perWave.get(t.waveId) ?? 0) + 1);
      for (const [waveId, n] of perWave) {
        await tx
          .update(ticketWaves)
          .set({ sold: sql`greatest(${ticketWaves.sold} - ${n}, 0)` })
          .where(eq(ticketWaves.id, waveId));
      }
      await tx.update(issuedTickets).set({ status: "void" }).where(eq(issuedTickets.orderId, id));
      await tx
        .update(orders)
        .set({ status: "refunded", refundedAt: new Date(), refundedBy: by })
        .where(eq(orders.id, id));
      await ticketsRepo.refreshPriceSummary(order.placeId, tx);
      return (await salesRepo.findOrder(id, tx))!;
    });
  },

  /** A ticket by the code on its QR, with its order and event, for the door and the ticket page. */
  async findTicket(code: string) {
    const [row] = await db()
      .select({
        ticket: issuedTickets,
        order: orders,
        place: {
          id: places.id,
          name: places.name,
          startsAt: places.startsAt,
          venueName: places.venueName,
          neighborhood: places.neighborhood,
          image: sql<string | null>`${places.images}[1]`,
        },
      })
      .from(issuedTickets)
      .innerJoin(orders, eq(orders.id, issuedTickets.orderId))
      .innerJoin(places, eq(places.id, issuedTickets.placeId))
      .where(eq(issuedTickets.code, code.trim().toUpperCase()));
    if (!row) return null;
    return {
      ticket: toTicket(row.ticket),
      order: toOrder({ ...row.order, placeName: row.place.name, soldByName: null }, []),
      event: { ...row.place, startsAt: row.place.startsAt?.toISOString(), image: row.place.image ?? undefined },
    };
  },

  /**
   * Admits a ticket once. Returns the ticket and whether this call admitted it; the
   * update only matches an unused, valid ticket, so two scanners can't both let it in.
   */
  async checkIn(ticketId: string, by: string) {
    const [row] = await db()
      .update(issuedTickets)
      .set({ checkedInAt: new Date(), checkedInBy: by })
      .where(
        and(eq(issuedTickets.id, ticketId), eq(issuedTickets.status, "valid"), sql`${issuedTickets.checkedInAt} is null`),
      )
      .returning();
    return row ? toTicket(row) : null;
  },

  async ticketById(id: string) {
    const [row] = await db().select().from(issuedTickets).where(eq(issuedTickets.id, id));
    return row ? toTicket(row) : null;
  },

  async undoCheckIn(ticketId: string) {
    const [row] = await db()
      .update(issuedTickets)
      .set({ checkedInAt: null, checkedInBy: null })
      .where(eq(issuedTickets.id, ticketId))
      .returning();
    return row ? toTicket(row) : null;
  },

  /** Sales, revenue and door numbers for one event. */
  async eventSummary(placeId: string) {
    const [types, byType, byMethod, totals, recent] = await Promise.all([
      ticketsRepo.forPlace(placeId),
      db()
        .select({
          ticketTypeName: issuedTickets.ticketTypeName,
          sold: count(),
          revenue: sql<number>`coalesce(sum(${issuedTickets.price}), 0)::float`,
          checkedIn: sql<number>`count(${issuedTickets.checkedInAt})::int`,
        })
        .from(issuedTickets)
        .where(and(eq(issuedTickets.placeId, placeId), eq(issuedTickets.status, "valid")))
        .groupBy(issuedTickets.ticketTypeName),
      db()
        .select({
          paymentMethod: orders.paymentMethod,
          orders: count(),
          revenue: sql<number>`coalesce(sum(${orders.total}), 0)::float`,
        })
        .from(orders)
        .where(and(eq(orders.placeId, placeId), eq(orders.status, "paid")))
        .groupBy(orders.paymentMethod),
      db()
        .select({
          paidOrders: sql<number>`count(*) filter (where ${orders.status} = 'paid')::int`,
          refundedOrders: sql<number>`count(*) filter (where ${orders.status} = 'refunded')::int`,
          revenue: sql<number>`coalesce(sum(${orders.total}) filter (where ${orders.status} = 'paid'), 0)::float`,
        })
        .from(orders)
        .where(eq(orders.placeId, placeId)),
      db()
        .select({ checkedInAt: issuedTickets.checkedInAt, ticketTypeName: issuedTickets.ticketTypeName, code: issuedTickets.code })
        .from(issuedTickets)
        .where(and(eq(issuedTickets.placeId, placeId), isNotNull(issuedTickets.checkedInAt)))
        .orderBy(desc(issuedTickets.checkedInAt))
        .limit(10),
    ]);
    const sold = byType.reduce((n, t) => n + t.sold, 0);
    const checkedIn = byType.reduce((n, t) => n + t.checkedIn, 0);
    return {
      ticketTypes: types,
      byType,
      byMethod,
      sold,
      checkedIn,
      ...totals[0],
      recentCheckIns: recent.map((r) => ({ ...r, checkedInAt: r.checkedInAt!.toISOString() })),
    };
  },

  /** Headline numbers, per-event rows and daily sales for an organizer's dashboard. */
  async overview(scope: SalesScope, days = 30) {
    const since = new Date(Date.now() - days * 86_400_000);
    const ticketScope =
      scope === "all"
        ? undefined
        : scope.length
          ? inArray(orders.organizationId, scope)
          : sql`false`;
    const [totals, perEvent, daily, byMethod] = await Promise.all([
      db()
        .select({
          revenue: sql<number>`coalesce(sum(${orders.total}) filter (where ${orders.status} = 'paid'), 0)::float`,
          paidOrders: sql<number>`count(*) filter (where ${orders.status} = 'paid')::int`,
          refundedOrders: sql<number>`count(*) filter (where ${orders.status} = 'refunded')::int`,
          customers: sql<number>`count(distinct coalesce(${orders.buyerPhone}, ${orders.buyerEmail}, ${orders.buyerName})) filter (where ${orders.status} = 'paid')::int`,
        })
        .from(orders)
        .where(scopeFilter(scope)),
      db()
        .select({
          placeId: issuedTickets.placeId,
          sold: sql<number>`count(*) filter (where ${issuedTickets.status} = 'valid')::int`,
          checkedIn: sql<number>`count(${issuedTickets.checkedInAt}) filter (where ${issuedTickets.status} = 'valid')::int`,
          revenue: sql<number>`coalesce(sum(${issuedTickets.price}) filter (where ${issuedTickets.status} = 'valid'), 0)::float`,
        })
        .from(issuedTickets)
        .innerJoin(orders, eq(orders.id, issuedTickets.orderId))
        .where(ticketScope)
        .groupBy(issuedTickets.placeId),
      db()
        .select({
          day: sql<string>`to_char(${orders.createdAt} at time zone 'Africa/Addis_Ababa', 'YYYY-MM-DD')`,
          revenue: sql<number>`coalesce(sum(${orders.total}), 0)::float`,
          orders: count(),
        })
        .from(orders)
        .where(and(scopeFilter(scope), eq(orders.status, "paid"), gte(orders.createdAt, since)))
        .groupBy(sql`1`)
        .orderBy(sql`1`),
      db()
        .select({
          paymentMethod: orders.paymentMethod,
          orders: count(),
          revenue: sql<number>`coalesce(sum(${orders.total}), 0)::float`,
        })
        .from(orders)
        .where(and(scopeFilter(scope), eq(orders.status, "paid")))
        .groupBy(orders.paymentMethod),
    ]);
    const ticketsSold = perEvent.reduce((n, e) => n + e.sold, 0);
    const checkedIn = perEvent.reduce((n, e) => n + e.checkedIn, 0);
    return { ...totals[0], ticketsSold, checkedIn, perEvent, daily, byMethod };
  },

  /** Everyone who bought from the organization, one row per phone (or email, or name). */
  async customers(scope: SalesScope, q?: string, limit = 500) {
    const term = q ? `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%` : null;
    const key = sql`coalesce(${orders.buyerPhone}, ${orders.buyerEmail}, lower(${orders.buyerName}))`;
    const tc = ticketCounts();
    return db()
      .select({
        key: sql<string>`${key}`,
        name: sql<string>`(array_agg(${orders.buyerName} order by ${orders.createdAt} desc))[1]`,
        phone: sql<string | null>`max(${orders.buyerPhone})`,
        email: sql<string | null>`max(${orders.buyerEmail})`,
        orders: sql<number>`count(*)::int`,
        tickets: sql<number>`coalesce(sum(${tc.n}), 0)::int`,
        spent: sql<number>`coalesce(sum(${orders.total}), 0)::float`,
        events: sql<number>`count(distinct ${orders.placeId})::int`,
        lastOrderAt: sql<string>`max(${orders.createdAt})`,
      })
      .from(orders)
      .leftJoin(tc, eq(tc.orderId, orders.id))
      .where(
        and(
          scopeFilter(scope),
          eq(orders.status, "paid"),
          term
            ? or(ilike(orders.buyerName, term), ilike(orders.buyerPhone, term), ilike(orders.buyerEmail, term))
            : undefined,
        ),
      )
      .groupBy(key)
      .orderBy(sql`max(${orders.createdAt}) desc`)
      .limit(limit)
      .then((rows) => rows.map((r) => ({ ...r, lastOrderAt: new Date(r.lastOrderAt).toISOString() })));
  },

  /** What each seller took, split by payment method: the cash count at the end of a night. */
  async sellerTotals(scope: SalesScope, placeId?: string) {
    const tc = ticketCounts();
    return db()
      .select({
        userId: orders.soldBy,
        name: users.name,
        email: users.email,
        orders: count(),
        tickets: sql<number>`coalesce(sum(${tc.n}), 0)::int`,
        revenue: sql<number>`coalesce(sum(${orders.total}), 0)::float`,
        cash: sql<number>`coalesce(sum(${orders.total}) filter (where ${orders.paymentMethod} = 'cash'), 0)::float`,
        other: sql<number>`coalesce(sum(${orders.total}) filter (where ${orders.paymentMethod} <> 'cash'), 0)::float`,
        lastSaleAt: sql<string>`max(${orders.createdAt})`,
      })
      .from(orders)
      .leftJoin(users, eq(users.id, orders.soldBy))
      .leftJoin(tc, eq(tc.orderId, orders.id))
      .where(and(scopeFilter(scope), eq(orders.status, "paid"), placeId ? eq(orders.placeId, placeId) : undefined))
      .groupBy(orders.soldBy, users.name, users.email)
      .orderBy(sql`sum(${orders.total}) desc`)
      .then((rows) => rows.map((r) => ({ ...r, lastSaleAt: new Date(r.lastSaleAt).toISOString() })));
  },

  /** Events that have sales can't be deleted (orders keep them); archive them instead. */
  async hasSales(placeId: string, tx: DbOrTx = db()) {
    const [row] = await tx.select({ id: orders.id }).from(orders).where(eq(orders.placeId, placeId)).limit(1);
    return !!row;
  },
};
