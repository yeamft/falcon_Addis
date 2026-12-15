import { Router, type Request, type Response } from "express";
import { z } from "zod";
import {
  canCreateListing,
  canManagePlace,
  initialStatusForRole,
  isEventKind,
  placeKind,
  slugifyId,
} from "../lib/place-permissions";
import { defaultUnit, normalizeAmounts, provenanceForRole, RANGE_PRICING_TYPES } from "../lib/pricing";
import { repositories, type PlacePriceInput } from "../lib/repositories";
import { requireAuth, requireRole } from "../middleware/auth";
import { validateBody } from "../middleware/validate";
import {
  EVENT_CATEGORIES,
  PLACE_CATEGORIES,
  PRICE_AUDIENCES,
  PRICING_TYPES,
  type Place,
  type PlaceWithPrices,
  type UserRole,
} from "../types";

const router = Router();

const reportSchema = z.object({
  type: z.string().min(2),
  message: z.string().min(3),
});

const trackSchema = z.object({
  metric: z.enum(["views", "navigations", "checkIns"]),
});

const categorySchema = z.enum([...PLACE_CATEGORIES, ...EVENT_CATEGORIES]);

const createPlaceSchema = z.object({
  name: z.string().min(2),
  neighborhood: z.string().min(2),
  category: categorySchema,
  description: z.string().optional(),
  kind: z.enum(["place", "event"]).optional(),
  eventDate: z.string().optional(),
  eventPrice: z.string().optional(),
});

const updatePlaceSchema = z.object({
  name: z.string().min(2).optional(),
  neighborhood: z.string().min(2).optional(),
  category: categorySchema.optional(),
  description: z.string().optional(),
  eventDate: z.string().optional(),
  eventPrice: z.string().optional(),
  status: z.enum(["active", "pending"]).optional(),
});

const amount = z.number().nonnegative().finite().nullable();

const priceFieldsSchema = z.object({
  label: z.string().trim().min(1).max(80),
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
  unit: z.string().trim().min(1).max(30).optional(),
  audience: z.enum(PRICE_AUDIENCES).optional(),
  groupSize: z.number().int().positive().nullable().optional(),
  isOptional: z.boolean().optional(),
  notes: z.string().max(500).optional(),
});

const createPriceSchema = priceFieldsSchema;
const updatePriceSchema = priceFieldsSchema.partial();

/** Checks the rules that depend on several fields; returns a message, or null when valid. */
function priceRuleError(p: Partial<PlacePriceInput>): string | null {
  if (p.pricingType === "FREE") return null;
  if (p.minPrice === null || p.minPrice === undefined) return `${p.pricingType} prices need a minPrice`;
  if (RANGE_PRICING_TYPES.includes(p.pricingType!) && (p.maxPrice === null || p.maxPrice === undefined)) {
    return `${p.pricingType} prices need both minPrice and maxPrice`;
  }
  if (p.maxPrice != null && p.maxPrice < p.minPrice) return "maxPrice cannot be lower than minPrice";
  if (p.weekendMinPrice != null && p.weekendMaxPrice != null && p.weekendMaxPrice < p.weekendMinPrice) {
    return "weekendMaxPrice cannot be lower than weekendMinPrice";
  }
  if (p.pricingType === "PER_GROUP" && !p.groupSize) return "PER_GROUP prices need a groupSize";
  return null;
}

async function withPrices(places: Place[]): Promise<PlaceWithPrices[]> {
  const byPlace = await repositories.placePrices.allByPlace();
  return places.map((p) => ({ ...p, prices: byPlace.get(p.id) ?? [] }));
}

/** Loads a place the caller may manage, or sends the error response and returns null. */
async function manageablePlace(req: Request, res: Response) {
  const place = await repositories.places.findById(String(req.params.id));
  if (!place) {
    res.status(404).json({ message: "Place not found" });
    return null;
  }
  if (!canManagePlace(req.auth!.role as UserRole, place, req.auth!.sub)) {
    res.status(403).json({ message: "You cannot edit prices for this listing" });
    return null;
  }
  return place;
}

router.get("/", async (_req, res) => {
  return res.json({ places: await withPrices(await repositories.places.allActive()) });
});

router.get("/mine", requireAuth, async (req, res) => {
  const role = req.auth!.role as UserRole;
  if (role === "admin") {
    return res.json({ places: await repositories.places.all() });
  }
  return res.json({ places: await repositories.places.listByOwner(req.auth!.sub) });
});

router.get(
  "/pending",
  requireAuth,
  requireRole("admin"),
  async (_req, res) => res.json({ places: await repositories.places.listPending() }),
);

router.post("/", requireAuth, validateBody(createPlaceSchema), async (req, res) => {
  const role = req.auth!.role as UserRole;
  const body = req.body as z.infer<typeof createPlaceSchema>;
  const kind = placeKind(body.category, body.kind);

  if (!canCreateListing(role, body.category, kind)) {
    return res.status(403).json({
      message:
        role === "organizer"
          ? "Organizers can only create events"
          : role === "business"
            ? "Business accounts create venues (not events)"
            : "Your role cannot create this listing type",
    });
  }

  if (kind === "event" && role === "organizer" && !body.eventDate?.trim()) {
    return res.status(400).json({ message: "Event date is required for events" });
  }

  const place = await repositories.places.create({
    id: slugifyId(body.name),
    name: body.name,
    neighborhood: body.neighborhood,
    category: body.category,
    kind,
    description: body.description,
    ownerId: req.auth!.sub,
    status: initialStatusForRole(role),
    eventDate: body.eventDate,
    eventPrice: body.eventPrice,
  });

  if (role === "business" && !isEventKind(body.category, kind)) {
    await repositories.businessListings.ensureForOwner(place.id, req.auth!.sub);
  }

  return res.status(201).json({ place });
});

router.patch("/:id", requireAuth, validateBody(updatePlaceSchema), async (req, res) => {
  const role = req.auth!.role as UserRole;
  const placeId = String(req.params.id);
  const existing = await repositories.places.findById(placeId);
  if (!existing) return res.status(404).json({ message: "Place not found" });

  if (!canManagePlace(role, existing, req.auth!.sub)) {
    return res.status(403).json({ message: "You cannot edit this listing" });
  }

  const body = req.body as z.infer<typeof updatePlaceSchema>;
  if (body.status !== undefined && role !== "admin") {
    return res.status(403).json({ message: "Only admins can change listing status" });
  }

  const place = await repositories.places.update(placeId, body);
  return res.json({ place });
});

router.get("/:id", async (req, res) => {
  const place = await repositories.places.findById(String(req.params.id));
  if (!place) return res.status(404).json({ message: "Place not found" });
  const prices = await repositories.placePrices.listByPlace(place.id);
  return res.json({ place: { ...place, prices } });
});

router.get("/:id/prices", async (req, res) => {
  const place = await repositories.places.findById(String(req.params.id));
  if (!place) return res.status(404).json({ message: "Place not found" });
  return res.json({ prices: await repositories.placePrices.listByPlace(place.id) });
});

router.post("/:id/prices", requireAuth, validateBody(createPriceSchema), async (req, res) => {
  const place = await manageablePlace(req, res);
  if (!place) return;
  const body = req.body as z.infer<typeof createPriceSchema>;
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
  if (ruleError) return res.status(400).json({ message: ruleError });

  const price = await repositories.placePrices.create(place.id, input, {
    ...provenanceForRole(req.auth!.role as UserRole),
    updatedBy: req.auth!.sub,
  });
  return res.status(201).json({ price });
});

router.patch("/:id/prices/:priceId", requireAuth, validateBody(updatePriceSchema), async (req, res) => {
  const place = await manageablePlace(req, res);
  if (!place) return;
  const existing = await repositories.placePrices.findById(place.id, String(req.params.priceId));
  if (!existing) return res.status(404).json({ message: "Price not found" });

  const body = req.body as z.infer<typeof updatePriceSchema>;
  const patch: Partial<PlacePriceInput> = { ...body };
  if (body.pricingType && body.pricingType !== existing.pricingType && body.unit === undefined) {
    patch.unit = defaultUnit(body.pricingType);
  }
  // Validate the price as it will be after the edit, not just the fields sent.
  const merged = normalizeAmounts({ ...existing, ...patch });
  const ruleError = priceRuleError(merged);
  if (ruleError) return res.status(400).json({ message: ruleError });
  if (merged.pricingType === "FREE") Object.assign(patch, { minPrice: 0, maxPrice: 0 });

  const price = await repositories.placePrices.update(place.id, existing.id, patch, {
    ...provenanceForRole(req.auth!.role as UserRole),
    updatedBy: req.auth!.sub,
  });
  return res.json({ price });
});

router.delete("/:id/prices/:priceId", requireAuth, async (req, res) => {
  const place = await manageablePlace(req, res);
  if (!place) return;
  const removed = await repositories.placePrices.remove(place.id, String(req.params.priceId));
  if (!removed) return res.status(404).json({ message: "Price not found" });
  return res.status(204).end();
});

router.post("/:id/reports", requireAuth, validateBody(reportSchema), async (req, res) => {
  const placeId = String(req.params.id);
  const place = await repositories.places.findById(placeId);
  if (!place) return res.status(404).json({ message: "Place not found" });
  const report = await repositories.reports.create(place.id, req.auth?.sub, req.body.type, req.body.message);
  return res.status(201).json({ report });
});

router.post("/:id/track", validateBody(trackSchema), async (req, res) => {
  const listing = await repositories.businessListings.increment(
    String(req.params.id),
    req.body.metric,
  );
  return res.json({ ok: !!listing, listing });
});

export default router;
