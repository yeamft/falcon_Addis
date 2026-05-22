import { Router } from "express";
import { z } from "zod";
import {
  canCreateListing,
  canManagePlace,
  initialStatusForRole,
  isEventKind,
  placeKind,
  slugifyId,
} from "../lib/place-permissions";
import { repositories } from "../lib/repositories";
import { requireAuth, requireRole } from "../middleware/auth";
import { validateBody } from "../middleware/validate";
import type { UserRole } from "../types";

const router = Router();

const reportSchema = z.object({
  type: z.string().min(2),
  message: z.string().min(3),
});

const trackSchema = z.object({
  metric: z.enum(["views", "navigations", "checkIns"]),
});

const createPlaceSchema = z.object({
  name: z.string().min(2),
  neighborhood: z.string().min(2),
  category: z.string().min(2),
  description: z.string().optional(),
  kind: z.enum(["place", "event"]).optional(),
  eventDate: z.string().optional(),
  eventPrice: z.string().optional(),
});

const updatePlaceSchema = z.object({
  name: z.string().min(2).optional(),
  neighborhood: z.string().min(2).optional(),
  category: z.string().min(2).optional(),
  description: z.string().optional(),
  eventDate: z.string().optional(),
  eventPrice: z.string().optional(),
  status: z.enum(["active", "pending"]).optional(),
});

router.get("/", async (_req, res) => {
  return res.json({ places: await repositories.places.allActive() });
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
  return res.json({ place });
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
