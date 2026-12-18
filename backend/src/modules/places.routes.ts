import { Router, type Request } from "express";
import { z } from "zod";
import { isAdmin, manageablePlace, membershipsOf, resolveTargetOrg } from "../lib/access";
import { badRequest, forbidden, notFound } from "../lib/errors";
import { decodeCursor, pageQuerySchema } from "../lib/pagination";
import { canCreateListing, initialStatusForRole, placeKind, slugifyId } from "../lib/place-permissions";
import { defaultUnit, normalizeAmounts, provenanceForRole, RANGE_PRICING_TYPES } from "../lib/pricing";
import { optionalAuth, requireAuth } from "../middleware/auth";
import { trackLimiter, writeLimiter } from "../middleware/rate-limit";
import { parseQuery, validateBody } from "../middleware/validate";
import {
  activityRepo,
  listingsRepo,
  organizationsRepo,
  placesRepo,
  pricesRepo,
  reportsRepo,
  ticketsRepo,
  type PlacePriceInput,
} from "../repositories";
import { EVENT_CATEGORIES, GOOD_FOR, PARKING, PLACE_CATEGORIES, PRICE_AUDIENCES, PRICING_TYPES, WIFI } from "../types";

const router = Router();

// ── Schemas ──────────────────────────────────────────────────────────────────

const categorySchema = z.enum([...PLACE_CATEGORIES, ...EVENT_CATEGORIES]);
const text = (max: number) => z.string().trim().max(max);
const latitude = z.number().min(-90).max(90);
const longitude = z.number().min(-180).max(180);

const listQuerySchema = pageQuerySchema(200, 500).extend({
  q: text(100).optional(),
  category: text(60).optional(),
  neighborhood: text(60).optional(),
  kind: z.enum(["place", "event"]).optional(),
  organizationId: z.string().uuid().optional(),
  goodFor: z.enum(GOOD_FOR).optional(),
});

/** Uploaded images (served by this API) or other https images. */
const imageUrl = z
  .string()
  .trim()
  .max(500)
  .refine((u) => /^https?:\/\/\S+$/i.test(u) || /^\/uploads\/[\w./-]+$/.test(u), "Use an uploaded image or an https link");
const isoDate = z.string().datetime({ offset: true });
const optionalText = (max: number) => text(max).optional().nullable();

const createPlaceSchema = z.object({
  name: text(120).pipe(z.string().min(2)),
  neighborhood: text(60).pipe(z.string().min(2)),
  category: categorySchema,
  description: text(4000).optional(),
  kind: z.enum(["place", "event"]).optional(),
  eventDate: text(80).optional(),
  eventPrice: text(80).optional(),
  latitude: latitude.optional(),
  longitude: longitude.optional(),
  organizationId: z.string().uuid().optional(),
  visibility: z.enum(["public", "unlisted"]).optional(),
  images: z.array(imageUrl).max(10).optional(),
  tags: z.array(text(30).pipe(z.string().min(1))).max(10).optional(),
  startsAt: isoDate.optional().nullable(),
  endsAt: isoDate.optional().nullable(),
  venueName: optionalText(120),
  address: optionalText(240),
  city: optionalText(60),
  country: optionalText(60),
  mapUrl: z.string().trim().url().max(500).optional().nullable(),
  phone: z
    .string()
    .trim()
    .max(40)
    .regex(/^[+\d][\d\s()-]*$/, "Use digits, spaces, +, - or brackets")
    .optional()
    .nullable(),
  website: z.string().trim().url().max(300).optional().nullable(),
  goodFor: z.array(z.enum(GOOD_FOR)).max(GOOD_FOR.length).optional(),
  parking: z.enum(PARKING).optional().nullable(),
  wifi: z.enum(WIFI).optional().nullable(),
  capacity: z.number().int().positive().max(1_000_000).optional().nullable(),
  minAge: z.number().int().min(0).max(120).optional().nullable(),
  maxAge: z.number().int().min(0).max(120).optional().nullable(),
});

/** Rules across fields of a listing; returns a message, or null when valid. */
function listingRuleError(p: {
  startsAt?: string | null;
  endsAt?: string | null;
  minAge?: number | null;
  maxAge?: number | null;
}): string | null {
  if (p.startsAt && p.endsAt && new Date(p.endsAt) <= new Date(p.startsAt)) return "endsAt must be after startsAt";
  if (p.minAge != null && p.maxAge != null && p.maxAge < p.minAge) return "maxAge cannot be lower than minAge";
  return null;
}

/** "Sat 21 Dec · 17:00" in Addis Ababa time, for clients that only show eventDate. */
function eventDateLabel(startsAt: string): string {
  const d = new Date(startsAt);
  const day = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Addis_Ababa",
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(d);
  const time = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Addis_Ababa",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
  return `${day.replace(",", "")} · ${time}`;
}

/** Turns validated body fields into column values (ISO strings → Dates, keep nulls). */
function listingColumns<T extends { startsAt?: string | null; endsAt?: string | null; eventDate?: string }>(body: T) {
  const { startsAt, endsAt, ...rest } = body;
  return {
    ...rest,
    ...(startsAt !== undefined ? { startsAt: startsAt ? new Date(startsAt) : null } : {}),
    ...(endsAt !== undefined ? { endsAt: endsAt ? new Date(endsAt) : null } : {}),
    ...(startsAt && !body.eventDate ? { eventDate: eventDateLabel(startsAt) } : {}),
  };
}

const waveSchema = z.object({
  id: z.string().uuid().optional(),
  name: text(60).pipe(z.string().min(1)),
  description: text(500).optional(),
  price: z.number().nonnegative().finite().max(10_000_000),
  quantity: z.number().int().positive().max(1_000_000),
  maxPerOrder: z.number().int().positive().max(1000).nullable().optional(),
  trigger: z.enum(["default", "date", "sell_out"]),
  startsAt: isoDate.nullable().optional(),
});
const ticketsSchema = z.object({
  ticketTypes: z
    .array(
      z.object({
        id: z.string().uuid().optional(),
        name: text(60).pipe(z.string().min(1)),
        description: text(500).optional(),
        waves: z.array(waveSchema).min(1).max(10),
      }),
    )
    .max(20),
});

/** Ticket rules the schema can't express; returns a message, or null when valid. */
function ticketRuleError(types: z.infer<typeof ticketsSchema>["ticketTypes"]): string | null {
  const names = new Set<string>();
  for (const t of types) {
    const key = t.name.trim().toLowerCase();
    if (names.has(key)) return `Ticket types need different names ("${t.name}" is used twice)`;
    names.add(key);
    const [first, ...rest] = t.waves;
    if (first.trigger !== "default") return `${t.name}: wave 1 is the default wave`;
    let lastDate = 0;
    for (const w of rest) {
      if (w.trigger === "default") return `${t.name}: only wave 1 can be the default wave`;
      if (w.trigger === "date") {
        if (!w.startsAt) return `${t.name}: "${w.name}" needs the date it starts`;
        const at = new Date(w.startsAt).getTime();
        if (at <= lastDate) return `${t.name}: dated waves must start in order`;
        lastDate = at;
      }
    }
  }
  return null;
}

const updatePlaceSchema = createPlaceSchema
  .omit({ kind: true, organizationId: true })
  .partial()
  .extend({
    status: z.enum(["active", "pending", "archived"]).optional(),
    /** Admins only: move the listing to another organization, or null for platform-curated. */
    organizationId: z.string().uuid().nullable().optional(),
  });

const amount = z.number().nonnegative().finite().max(100_000_000).nullable();
const priceFieldsSchema = z.object({
  label: text(80).pipe(z.string().min(1)),
  pricingType: z.enum(PRICING_TYPES),
  currency: z
    .string()
    .length(3)
    .transform((c) => c.toUpperCase())
    .optional(),
  minPrice: amount.optional(),
  maxPrice: amount.optional(),
  weekendMinPrice: amount.optional(),
  weekendMaxPrice: amount.optional(),
  unit: text(30).pipe(z.string().min(1)).optional(),
  audience: z.enum(PRICE_AUDIENCES).optional(),
  groupSize: z.number().int().positive().max(1000).nullable().optional(),
  isOptional: z.boolean().optional(),
  notes: text(500).optional(),
});

const reportSchema = z.object({ type: text(40).pipe(z.string().min(2)), message: text(1000).pipe(z.string().min(3)) });
const trackSchema = z.object({ metric: z.enum(["views", "navigations", "checkIns"]) });

/** Rules that depend on several fields; returns a message, or null when valid. */
function priceRuleError(p: Partial<PlacePriceInput>): string | null {
  if (p.pricingType === "FREE") return null;
  if (p.minPrice == null) return `${p.pricingType} prices need a minPrice`;
  if (RANGE_PRICING_TYPES.includes(p.pricingType!) && p.maxPrice == null) {
    return `${p.pricingType} prices need both minPrice and maxPrice`;
  }
  if (p.maxPrice != null && p.maxPrice < p.minPrice) return "maxPrice cannot be lower than minPrice";
  if (p.weekendMinPrice != null && p.weekendMaxPrice != null && p.weekendMaxPrice < p.weekendMinPrice) {
    return "weekendMaxPrice cannot be lower than weekendMinPrice";
  }
  if (p.pricingType === "PER_GROUP" && !p.groupSize) return "PER_GROUP prices need a groupSize";
  return null;
}

const provenance = (req: Request) => ({ ...provenanceForRole(req.auth!.role), updatedBy: req.auth!.sub });

/** Non-active listings are visible only to people who can manage them. */
async function canSee(req: Request, place: { status: string; organizationId?: string; ownerId?: string }) {
  if (place.status === "active") return true;
  if (!req.auth) return false;
  if (isAdmin(req) || place.ownerId === req.auth.sub) return true;
  return !!place.organizationId && (await membershipsOf(req)).some((m) => m.organizationId === place.organizationId);
}

// ── Discovery (public) ───────────────────────────────────────────────────────

/**
 * Active places with their prices, newest first. Paginated: pass `nextCursor` back as
 * `cursor` for the next page. Cacheable by CDNs for a short while.
 */
router.get("/", async (req, res) => {
  const { limit, cursor, ...filters } = parseQuery(listQuerySchema, req);
  const page = await placesRepo.listActive(filters, { limit, cursor: decodeCursor(cursor) });
  res.set("Cache-Control", "public, max-age=30, stale-while-revalidate=120");
  res.json({ places: await placesRepo.withPrices(page.items), nextCursor: page.nextCursor });
});

/** Listings the caller manages: their organizations' places and their own submissions. */
router.get("/mine", requireAuth, async (req, res) => {
  if (isAdmin(req)) {
    // Every listing (imported open data included); the admin tables page through it.
    const page = await placesRepo.list({}, { limit: 5000, cursor: null });
    return res.json({ places: await placesRepo.withPrices(page.items) });
  }
  const orgIds = (await membershipsOf(req)).map((m) => m.organizationId);
  res.json({ places: await placesRepo.withPrices(await placesRepo.listManagedBy(req.auth!.sub, orgIds, 500)) });
});

router.get("/pending", requireAuth, async (req, res) => {
  if (!isAdmin(req)) throw forbidden("Forbidden for this role");
  const page = await placesRepo.list({ status: "pending" }, { limit: 200, cursor: null });
  res.json({ places: page.items });
});

router.get("/:id", optionalAuth, async (req, res) => {
  const place = await placesRepo.findById(req.params.id as string);
  if (!place || !(await canSee(req, place))) throw notFound("Place");
  const [prices, reviews, ticketTypes] = await Promise.all([
    pricesRepo.listByPlace(place.id),
    activityRepo.reviewsForPlace(place.id, 20),
    place.kind === "event" ? ticketsRepo.forPlace(place.id) : Promise.resolve([]),
  ]);
  if (place.status === "active") res.set("Cache-Control", "public, max-age=30, stale-while-revalidate=120");
  res.json({ place: { ...place, prices, ticketTypes }, reviews });
});

/** All of a place's reviews, newest first, paginated. */
router.get("/:id/reviews", optionalAuth, async (req, res) => {
  const { limit, cursor } = parseQuery(pageQuerySchema(20, 100), req);
  const page = await activityRepo.reviewPage(req.params.id as string, { limit, cursor: decodeCursor(cursor) });
  res.json({ reviews: page.items, nextCursor: page.nextCursor });
});

router.get("/:id/prices", optionalAuth, async (req, res) => {
  const place = await placesRepo.findById(req.params.id as string);
  if (!place || !(await canSee(req, place))) throw notFound("Place");
  res.json({ prices: await pricesRepo.listByPlace(place.id) });
});

// ── Listings (tenant-scoped writes) ──────────────────────────────────────────

router.post("/", requireAuth, writeLimiter, validateBody(createPlaceSchema), async (req, res) => {
  const role = req.auth!.role;
  const body = req.body as z.infer<typeof createPlaceSchema>;
  const kind = placeKind(body.category, body.kind);

  if (!canCreateListing(role, body.category, kind)) {
    throw forbidden(
      role === "organizer"
        ? "Organizers can only create events"
        : role === "business"
          ? "Business accounts create venues (not events)"
          : "Your role cannot create this listing type",
    );
  }
  if (kind === "event" && role === "organizer" && !body.eventDate && !body.startsAt) {
    throw badRequest("Add when the event starts");
  }
  const ruleError = listingRuleError(body);
  if (ruleError) throw badRequest(ruleError);

  // Business and organizer listings always belong to one of the caller's organizations.
  const organizationId = await resolveTargetOrg(req, body.organizationId);
  if ((role === "business" || role === "organizer") && !organizationId) {
    throw forbidden("Your account is not a member of any organization yet");
  }

  const { organizationId: _o, kind: _k, ...fields } = body;
  const place = await placesRepo.create({
    ...listingColumns(fields),
    id: slugifyId(body.name),
    kind,
    organizationId,
    createdBy: req.auth!.sub,
    status: initialStatusForRole(role),
  });
  if (organizationId && kind === "place") await placesRepo.ensureListing(place.id, organizationId);
  await organizationsRepo.audit({
    actorId: req.auth!.sub,
    organizationId,
    action: "place.created",
    entityType: "place",
    entityId: place.id,
  });
  res.status(201).json({ place });
});

/**
 * Records that the team checked a listing (admins, and scouts in the field): sets the
 * "last verified" date, and the phone's when the number was confirmed by calling it.
 */
router.post(
  "/:id/verify",
  requireAuth,
  writeLimiter,
  validateBody(z.object({ phoneConfirmed: z.boolean().optional() })),
  async (req, res) => {
    if (!isAdmin(req) && req.auth!.role !== "scout") throw forbidden("Only admins and scouts can verify listings");
    const existing = await placesRepo.findById(req.params.id as string);
    if (!existing) throw notFound("Place");
    const now = new Date();
    const { phoneConfirmed } = req.body as { phoneConfirmed?: boolean };
    if (phoneConfirmed && !existing.phone) throw badRequest("This listing has no phone number to confirm");
    const place = await placesRepo.update(existing.id, {
      lastVerifiedAt: now,
      lastVerifiedBy: req.auth!.sub,
      ...(phoneConfirmed ? { phoneVerifiedAt: now } : {}),
    });
    await organizationsRepo.audit({
      actorId: req.auth!.sub,
      organizationId: existing.organizationId,
      action: "place.verified",
      entityType: "place",
      entityId: existing.id,
    });
    res.json({ place });
  },
);

router.patch("/:id", requireAuth, validateBody(updatePlaceSchema), async (req, res) => {
  const existing = await manageablePlace(req, req.params.id as string);
  const body = req.body as z.infer<typeof updatePlaceSchema>;
  if (body.status !== undefined && !isAdmin(req)) {
    // Owners may archive their own listing, but only admins publish or un-publish.
    const ownerArchiving = body.status === "archived" && existing.status !== "pending";
    if (!ownerArchiving) throw forbidden("Only admins can change listing status");
  }
  if (body.organizationId !== undefined) {
    if (!isAdmin(req)) throw forbidden("Only admins can move a listing to another organization");
    if (body.organizationId && !(await organizationsRepo.findById(body.organizationId))) {
      throw badRequest("Unknown organizationId");
    }
  }
  const ruleError = listingRuleError({
    startsAt: body.startsAt !== undefined ? body.startsAt : existing.startsAt,
    endsAt: body.endsAt !== undefined ? body.endsAt : existing.endsAt,
    minAge: body.minAge !== undefined ? body.minAge : existing.minAge,
    maxAge: body.maxAge !== undefined ? body.maxAge : existing.maxAge,
  });
  if (ruleError) throw badRequest(ruleError);
  const columns = {
    ...listingColumns(body),
    ...(body.goodFor ? { goodFor: [...new Set(body.goodFor)] } : {}),
    // A new phone number needs confirming again.
    ...(body.phone !== undefined && body.phone !== (existing.phone ?? null) ? { phoneVerifiedAt: null } : {}),
  };
  const place = await placesRepo.update(existing.id, columns);
  if (body.organizationId && place?.kind === "place") await placesRepo.ensureListing(place.id, body.organizationId);
  await organizationsRepo.audit({
    actorId: req.auth!.sub,
    organizationId: existing.organizationId,
    action: "place.updated",
    entityType: "place",
    entityId: existing.id,
  });
  res.json({ place });
});

// ── Prices ───────────────────────────────────────────────────────────────────

router.post("/:id/prices", requireAuth, validateBody(priceFieldsSchema), async (req, res) => {
  const place = await manageablePlace(req, req.params.id as string);
  const body = req.body as z.infer<typeof priceFieldsSchema>;
  const input: PlacePriceInput = normalizeAmounts({
    ...body,
    currency: body.currency ?? "ETB",
    minPrice: body.minPrice ?? null,
    // A single-amount price has max = min; range types must state their max explicitly.
    maxPrice: body.maxPrice ?? (RANGE_PRICING_TYPES.includes(body.pricingType) ? null : (body.minPrice ?? null)),
    unit: body.unit ?? defaultUnit(body.pricingType),
    audience: body.audience ?? "all",
    isOptional: body.isOptional ?? false,
  });
  const ruleError = priceRuleError(input);
  if (ruleError) throw badRequest(ruleError);
  const price = await pricesRepo.create(place.id, input, provenance(req));
  await organizationsRepo.audit({
    actorId: req.auth!.sub,
    organizationId: place.organizationId,
    action: "price.created",
    entityType: "price",
    entityId: price.id,
  });
  res.status(201).json({ price });
});

router.patch("/:id/prices/:priceId", requireAuth, validateBody(priceFieldsSchema.partial()), async (req, res) => {
  const place = await manageablePlace(req, req.params.id as string);
  const existing = await pricesRepo.findById(place.id, req.params.priceId as string);
  if (!existing) throw notFound("Price");

  const patch: Partial<PlacePriceInput> = { ...req.body };
  if (patch.pricingType && patch.pricingType !== existing.pricingType && patch.unit === undefined) {
    patch.unit = defaultUnit(patch.pricingType);
  }
  // Validate the price as it will be after the edit, not just the fields sent.
  const merged = normalizeAmounts({ ...existing, ...patch });
  const ruleError = priceRuleError(merged);
  if (ruleError) throw badRequest(ruleError);
  if (merged.pricingType === "FREE") Object.assign(patch, { minPrice: 0, maxPrice: 0 });

  const price = await pricesRepo.update(place.id, existing.id, patch, provenance(req));
  await organizationsRepo.audit({
    actorId: req.auth!.sub,
    organizationId: place.organizationId,
    action: "price.updated",
    entityType: "price",
    entityId: existing.id,
  });
  res.json({ price });
});

router.delete("/:id/prices/:priceId", requireAuth, async (req, res) => {
  const place = await manageablePlace(req, req.params.id as string);
  if (!(await pricesRepo.remove(place.id, req.params.priceId as string))) throw notFound("Price");
  await organizationsRepo.audit({
    actorId: req.auth!.sub,
    organizationId: place.organizationId,
    action: "price.deleted",
    entityType: "price",
    entityId: req.params.priceId as string,
  });
  res.status(204).end();
});

// ── Tickets (events) ─────────────────────────────────────────────────────────

router.get("/:id/tickets", optionalAuth, async (req, res) => {
  const place = await placesRepo.findById(req.params.id as string);
  if (!place || !(await canSee(req, place))) throw notFound("Place");
  res.json({ ticketTypes: await ticketsRepo.forPlace(place.id) });
});

/** Saves an event's whole ticket setup (types and their price waves) in one go. */
router.put("/:id/tickets", requireAuth, writeLimiter, validateBody(ticketsSchema), async (req, res) => {
  const place = await manageablePlace(req, req.params.id as string);
  if (place.kind !== "event") throw badRequest("Only events sell tickets");
  const types = (req.body as z.infer<typeof ticketsSchema>).ticketTypes;
  const ruleError = ticketRuleError(types);
  if (ruleError) throw badRequest(ruleError);
  const ticketTypes = await ticketsRepo.replace(place.id, types);
  await organizationsRepo.audit({
    actorId: req.auth!.sub,
    organizationId: place.organizationId ?? null,
    action: "tickets.updated",
    entityType: "place",
    entityId: place.id,
  });
  res.json({ ticketTypes });
});

// ── Community ────────────────────────────────────────────────────────────────

router.post("/:id/reports", requireAuth, writeLimiter, validateBody(reportSchema), async (req, res) => {
  const place = await placesRepo.findById(req.params.id as string);
  if (!place) throw notFound("Place");
  const report = await reportsRepo.create(place.id, req.auth!.sub, req.body.type, req.body.message);
  res.status(201).json({ report });
});

/**
 * Engagement ping (views, navigation starts, check-ins). Anonymous is fine; a signed-in
 * view also goes into the user's "recently viewed".
 */
router.post("/:id/track", trackLimiter, optionalAuth, validateBody(trackSchema), async (req, res) => {
  const id = req.params.id as string;
  if (req.auth && req.body.metric === "views" && id.length <= 120) await activityRepo.recordView(req.auth.sub, id);
  const listing = await listingsRepo.increment(id, req.body.metric);
  res.json({ ok: !!listing, listing });
});

export default router;
