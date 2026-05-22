import { Router } from "express";
import { z } from "zod";
import { repositories } from "../lib/repositories";
import { requireAuth, requireRole } from "../middleware/auth";
import { validateBody } from "../middleware/validate";

const router = Router();

const updateSchema = z.object({
  isOpen: z.boolean().optional(),
  crowd: z.enum(["quiet", "lively", "packed"]).optional(),
  powerStatus: z.enum(["on", "off", "unknown"]).optional(),
  wifiStatus: z.enum(["on", "off", "unknown"]).optional(),
});

router.use(requireAuth, requireRole("business", "admin"));

router.get("/listings", async (req, res) => {
  const listings = await repositories.businessListings.forUser(req.auth!.sub, req.auth?.role === "admin");
  return res.json({ listings });
});

router.patch("/listings/:placeId", validateBody(updateSchema), async (req, res) => {
  const listing = await repositories.businessListings.update(
    String(req.params.placeId),
    req.auth!.sub,
    req.auth?.role === "admin",
    req.body,
  );
  if (!listing) return res.status(404).json({ message: "Listing not found or not yours" });
  return res.json({ listing });
});

const trackSchema = z.object({
  metric: z.enum(["views", "navigations", "checkIns"]),
});

router.post("/listings/:placeId/track", validateBody(trackSchema), async (req, res) => {
  const listing = await repositories.businessListings.increment(
    String(req.params.placeId),
    req.body.metric,
  );
  if (!listing) return res.status(404).json({ message: "Listing not found" });
  return res.json({ listing });
});

export default router;
