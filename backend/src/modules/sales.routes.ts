/**
 * Ticket sales for organizers: box office (cash/transfer sales and complimentary
 * invitations), orders and refunds, door check-in, and the reports behind the
 * organizer dashboard. Online payment plugs into the same orders later.
 */
import { Router, type Request } from "express";
import { and, desc, eq, inArray, ne } from "drizzle-orm";
import { z } from "zod";
import { db } from "../db/client";
import { places } from "../db/schema";
import { assertOrgAccess, atLeast, isAdmin, membershipsOf } from "../lib/access";
import { forbidden, notFound } from "../lib/errors";
import { decodeCursor, pageQuerySchema } from "../lib/pagination";
import { requireAuth } from "../middleware/auth";
import { writeLimiter } from "../middleware/rate-limit";
import { parseQuery, validateBody } from "../middleware/validate";
import { MAX_TICKETS_PER_SALE, organizationsRepo, placesRepo, salesRepo, ticketsRepo, type SalesScope } from "../repositories";
import { toPlace } from "../repositories/mappers";
import type { MemberRole, Place } from "../types";

const router = Router();
router.use(requireAuth);

const uuid = z.string().uuid();
const phone = z
  .string()
  .trim()
  .max(30)
  .regex(/^[+\d][\d\s-]*$/, "Use digits, spaces, + or -");

const saleSchema = z.object({
  placeId: z.string().min(1).max(120),
  buyerName: z.string().trim().min(1).max(120),
  buyerPhone: phone.optional().or(z.literal("")),
  buyerEmail: z.string().trim().toLowerCase().email().max(200).optional().or(z.literal("")),
  items: z
    .array(z.object({ ticketTypeId: uuid, quantity: z.number().int().min(0).max(MAX_TICKETS_PER_SALE) }))
    .min(1)
    .max(20),
  paymentMethod: z.enum(["cash", "bank_transfer", "telebirr", "card", "complimentary"]),
  channel: z.enum(["door", "manual"]).default("door"),
  note: z.string().trim().max(500).optional(),
});

const ordersQuery = pageQuerySchema(25, 100).extend({
  placeId: z.string().max(120).optional(),
  status: z.enum(["paid", "refunded"]).optional(),
  paymentMethod: z.enum(["cash", "bank_transfer", "telebirr", "card", "complimentary"]).optional(),
  soldBy: uuid.optional(),
  q: z.string().trim().max(100).optional(),
});

/**
 * The organizations whose sales the caller may see. Cashiers only ever see their own
 * sales, so callers who are cashiers everywhere get `ownOnly`.
 */
async function salesScope(req: Request): Promise<{ scope: SalesScope; ownOnly: boolean }> {
  if (isAdmin(req)) return { scope: "all", ownOnly: false };
  const memberships = await membershipsOf(req);
  const full = memberships.filter((m) => m.role !== "cashier").map((m) => m.organizationId);
  if (full.length) return { scope: full, ownOnly: false };
  return { scope: memberships.map((m) => m.organizationId), ownOnly: true };
}

/** An event the caller may sell for or scan at, with at least `minimum` role in its organization. */
async function eventFor(req: Request, placeId: string, minimum: MemberRole): Promise<Place> {
  const place = await placesRepo.findById(placeId);
  if (!place || place.kind !== "event") throw notFound("Event");
  if (isAdmin(req)) return place;
  if (place.organizationId) {
    await assertOrgAccess(req, place.organizationId, minimum);
    return place;
  }
  if (place.ownerId && place.ownerId === req.auth!.sub) return place;
  throw forbidden("You can't sell tickets for this event");
}

/** Events the caller can sell for, with their ticket setup, soonest first. */
router.get("/events", async (req, res) => {
  const memberships = (await membershipsOf(req)).filter((m) => atLeast(m.role, "cashier"));
  const orgIds = memberships.map((m) => m.organizationId);
  const where = and(
    eq(places.kind, "event"),
    ne(places.status, "archived"),
    isAdmin(req) ? undefined : orgIds.length ? inArray(places.organizationId, orgIds) : eq(places.createdBy, req.auth!.sub),
  );
  const rows = await db().select().from(places).where(where).orderBy(desc(places.startsAt)).limit(200);
  const events = await Promise.all(
    rows.map(async (r) => ({ ...toPlace(r), ticketTypes: await ticketsRepo.forPlace(r.id) })),
  );
  res.json({ events });
});

router.get("/events/:placeId/summary", async (req, res) => {
  await eventFor(req, req.params.placeId as string, "viewer");
  res.json({ summary: await salesRepo.eventSummary(req.params.placeId as string) });
});

/** Box office: records a paid (or complimentary) sale and issues its tickets. */
router.post("/orders", writeLimiter, validateBody(saleSchema), async (req, res) => {
  const body = req.body as z.infer<typeof saleSchema>;
  // Free invitations are a manager's call, not a cashier's.
  const place = await eventFor(req, body.placeId, body.paymentMethod === "complimentary" ? "editor" : "cashier");
  const order = await salesRepo.sell(
    {
      ...body,
      buyerPhone: body.buyerPhone || undefined,
      buyerEmail: body.buyerEmail || undefined,
    },
    req.auth!.sub,
    place.organizationId ?? null,
  );
  await organizationsRepo.audit({
    actorId: req.auth!.sub,
    organizationId: place.organizationId ?? null,
    action: body.paymentMethod === "complimentary" ? "order.invited" : "order.sold",
    entityType: "order",
    entityId: order.id,
  });
  res.status(201).json({ order });
});

router.get("/orders", async (req, res) => {
  const query = parseQuery(ordersQuery, req);
  if (query.placeId) await eventFor(req, query.placeId, "cashier");
  const { scope, ownOnly } = await salesScope(req);
  const page = await salesRepo.listOrders(
    scope,
    { ...query, soldBy: ownOnly ? req.auth!.sub : query.soldBy },
    { limit: query.limit, cursor: decodeCursor(query.cursor) },
  );
  res.json(page);
});

async function visibleOrder(req: Request, id: string) {
  const order = await salesRepo.findOrder(id);
  if (!order) throw notFound("Order");
  if (isAdmin(req)) return order;
  if (!order.organizationId) {
    if (order.soldBy === req.auth!.sub) return order;
    throw notFound("Order");
  }
  const role = (await membershipsOf(req)).find((m) => m.organizationId === order.organizationId)?.role;
  if (!role || (role === "cashier" && order.soldBy !== req.auth!.sub)) throw notFound("Order");
  return order;
}

router.get("/orders/:id", async (req, res) => {
  res.json({ order: await visibleOrder(req, uuid.parse(req.params.id)) });
});

router.post("/orders/:id/refund", writeLimiter, async (req, res) => {
  const existing = await visibleOrder(req, uuid.parse(req.params.id));
  await eventFor(req, existing.placeId, "editor");
  const order = await salesRepo.refund(existing.id, req.auth!.sub);
  await organizationsRepo.audit({
    actorId: req.auth!.sub,
    organizationId: order.organizationId ?? null,
    action: "order.refunded",
    entityType: "order",
    entityId: order.id,
  });
  res.json({ order });
});

/**
 * Door scan. Accepts the bare code or the ticket link the QR holds. Always answers with a
 * `result` so the scanner can show green or red: admitted, already_used, void or wrong_event.
 */
router.post(
  "/check-in",
  validateBody(z.object({ code: z.string().trim().min(4).max(300), placeId: z.string().max(120).optional() })),
  async (req, res) => {
    const raw = req.body.code as string;
    const code = (raw.includes("/") ? raw.split(/[/?#]/).filter(Boolean).pop() ?? raw : raw).trim();
    const found = await salesRepo.findTicket(code);
    if (!found) throw notFound("Ticket");
    await eventFor(req, found.ticket.placeId, "cashier");

    const base = { ticket: found.ticket, order: found.order, event: found.event };
    if (req.body.placeId && req.body.placeId !== found.ticket.placeId) {
      return res.json({ result: "wrong_event", ...base });
    }
    if (found.ticket.status === "void") return res.json({ result: "void", ...base });
    const admitted = await salesRepo.checkIn(found.ticket.id, req.auth!.sub);
    if (!admitted) return res.json({ result: "already_used", ...base });
    res.json({ result: "admitted", ...base, ticket: admitted });
  },
);

router.post("/tickets/:id/undo-check-in", async (req, res) => {
  const existing = await salesRepo.ticketById(uuid.parse(req.params.id));
  if (!existing) throw notFound("Ticket");
  await eventFor(req, existing.placeId, "editor");
  res.json({ ticket: await salesRepo.undoCheckIn(existing.id) });
});

const scopeQuery = z.object({ organizationId: uuid.optional(), placeId: z.string().max(120).optional() });

/** The organizer dashboard: optionally narrowed to one organization. */
async function reportScope(req: Request, organizationId?: string): Promise<SalesScope> {
  if (organizationId) {
    await assertOrgAccess(req, organizationId, "viewer");
    return [organizationId];
  }
  const { scope, ownOnly } = await salesScope(req);
  if (ownOnly) throw forbidden("Cashiers can't see organization reports");
  return scope;
}

router.get("/overview", async (req, res) => {
  const query = parseQuery(scopeQuery, req);
  res.json({ overview: await salesRepo.overview(await reportScope(req, query.organizationId)) });
});

router.get("/customers", async (req, res) => {
  const query = parseQuery(scopeQuery.extend({ q: z.string().trim().max(100).optional() }), req);
  res.json({ customers: await salesRepo.customers(await reportScope(req, query.organizationId), query.q) });
});

/** Takings per seller (cash vs other), for reconciling cashiers at the end of a night. */
router.get("/sellers", async (req, res) => {
  const query = parseQuery(scopeQuery, req);
  if (query.placeId) await eventFor(req, query.placeId, "viewer");
  res.json({ sellers: await salesRepo.sellerTotals(await reportScope(req, query.organizationId), query.placeId) });
});

export default router;
