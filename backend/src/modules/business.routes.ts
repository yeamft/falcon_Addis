import { Router } from "express";
import { z } from "zod";
import { editableOrgIds, isAdmin, membershipsOf } from "../lib/access";
import { notFound } from "../lib/errors";
import { requireAuth } from "../middleware/auth";
import { trackLimiter } from "../middleware/rate-limit";
import { validateBody } from "../middleware/validate";
import { listingsRepo, organizationsRepo } from "../repositories";

const router = Router();

const updateSchema = z.object({
  isOpen: z.boolean().optional(),
  crowd: z.enum(["quiet", "lively", "packed"]).optional(),
  powerStatus: z.enum(["on", "off", "unknown"]).optional(),
  wifiStatus: z.enum(["on", "off", "unknown"]).optional(),
});
const trackSchema = z.object({ metric: z.enum(["views", "navigations", "checkIns"]) });

/** Anonymous engagement ping; kept here for older clients (same as POST /places/:id/track). */
router.post("/listings/:placeId/track", trackLimiter, validateBody(trackSchema), async (req, res) => {
  const listing = await listingsRepo.increment(req.params.placeId as string, req.body.metric);
  if (!listing) throw notFound("Listing");
  res.json({ listing });
});

router.use(requireAuth);

/** Live-status listings for every organization the caller belongs to (any member role). */
router.get("/listings", async (req, res) => {
  const scope = isAdmin(req) ? ("all" as const) : (await membershipsOf(req)).map((m) => m.organizationId);
  res.json({ listings: scope === "all" || scope.length ? await listingsRepo.forOrganizations(scope) : [] });
});

router.patch("/listings/:placeId", validateBody(updateSchema), async (req, res) => {
  const scope = await editableOrgIds(req);
  const listing = scope === "all" || scope.length ? await listingsRepo.update(req.params.placeId as string, scope, req.body) : null;
  if (!listing) throw notFound("Listing");
  await organizationsRepo.audit({
    actorId: req.auth!.sub,
    organizationId: listing.organizationId,
    action: "listing.status_updated",
    entityType: "place",
    entityId: listing.placeId,
  });
  res.json({ listing });
});

export default router;
