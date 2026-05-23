import { Router } from "express";
import { z } from "zod";
import { repositories } from "../lib/repositories";
import { requireAuth } from "../middleware/auth";
import { validateBody } from "../middleware/validate";

const router = Router();

const createTripSchema = z.object({
  title: z.string().min(2),
  stopPlaceIds: z.array(z.string()).default([]),
});

const updateTripSchema = z.object({
  title: z.string().min(2).optional(),
  stopPlaceIds: z.array(z.string()).optional(),
});

router.use(requireAuth);

router.get("/", async (req, res) => {
  return res.json({ trips: await repositories.trips.forOwner(req.auth!.sub) });
});

router.post("/", validateBody(createTripSchema), async (req, res) => {
  const trip = await repositories.trips.create(req.auth!.sub, req.body.title, req.body.stopPlaceIds);
  return res.status(201).json({ trip });
});

router.patch("/:id", validateBody(updateTripSchema), async (req, res) => {
  const trip = await repositories.trips.update(String(req.params.id), req.auth!.sub, req.body);
  if (!trip) return res.status(404).json({ message: "Trip not found" });
  return res.json({ trip });
});

router.delete("/:id", async (req, res) => {
  const ok = await repositories.trips.delete(String(req.params.id), req.auth!.sub);
  if (!ok) return res.status(404).json({ message: "Trip not found" });
  return res.json({ ok: true });
});

export default router;
