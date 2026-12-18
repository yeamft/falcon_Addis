import { Router } from "express";
import { z } from "zod";
import { notFound } from "../lib/errors";
import { requireAuth } from "../middleware/auth";
import { writeLimiter } from "../middleware/rate-limit";
import { validateBody } from "../middleware/validate";
import { tripsRepo } from "../repositories";

const router = Router();

const title = z.string().trim().min(2).max(120);
const stops = z.array(z.string().trim().min(1).max(120)).max(50);
/** Calculator settings are the client's to shape; only their size is limited here. */
const costSettings = z
  .record(z.unknown())
  .refine((v) => JSON.stringify(v).length <= 4000, "Cost settings are too large");
const fields = {
  templateId: z.string().trim().max(80).nullable().optional(),
  budget: z.number().int().nonnegative().max(100_000_000).nullable().optional(),
  costSettings: costSettings.nullable().optional(),
};
const createTripSchema = z.object({ title, stopPlaceIds: stops.default([]), ...fields });
const updateTripSchema = z.object({ title: title.optional(), stopPlaceIds: stops.optional(), ...fields });

const tripId = (raw: unknown) => {
  const id = z.string().uuid().safeParse(raw);
  if (!id.success) throw notFound("Trip");
  return id.data;
};

router.use(requireAuth);

router.get("/", async (req, res) => {
  res.json({ trips: await tripsRepo.forOwner(req.auth!.sub) });
});

router.get("/:id", async (req, res) => {
  const trip = await tripsRepo.findById(tripId(req.params.id), req.auth!.sub);
  if (!trip) throw notFound("Trip");
  res.json({ trip });
});

router.post("/", writeLimiter, validateBody(createTripSchema), async (req, res) => {
  res.status(201).json({ trip: await tripsRepo.create(req.auth!.sub, req.body) });
});

router.patch("/:id", writeLimiter, validateBody(updateTripSchema), async (req, res) => {
  const trip = await tripsRepo.update(tripId(req.params.id), req.auth!.sub, req.body);
  if (!trip) throw notFound("Trip");
  res.json({ trip });
});

router.delete("/:id", async (req, res) => {
  if (!(await tripsRepo.delete(tripId(req.params.id), req.auth!.sub))) throw notFound("Trip");
  res.json({ ok: true });
});

export default router;
