import { Router } from "express";
import { z } from "zod";
import { repositories } from "../lib/repositories";
import { requireAuth } from "../middleware/auth";
import { validateBody } from "../middleware/validate";

const router = Router();

const reviewSchema = z.object({
  placeId: z.string().min(1),
  text: z.string().min(3),
  rating: z.number().int().min(1).max(5),
  author: z.string().min(1).optional(),
});

const checkInSchema = z.object({
  placeId: z.string().min(1),
  note: z.string().optional(),
});

router.use(requireAuth);

router.get("/activity", async (req, res) => {
  const activity = await repositories.userActivity.get(req.auth!.sub);
  return res.json(activity);
});

router.post("/saved/:placeId/toggle", async (req, res) => {
  const placeId = String(req.params.placeId);
  const result = await repositories.userActivity.toggleSave(req.auth!.sub, placeId);
  return res.json(result);
});

router.post("/reviews", validateBody(reviewSchema), async (req, res) => {
  const body = req.body as z.infer<typeof reviewSchema>;
  const review = await repositories.userActivity.addReview(req.auth!.sub, {
    placeId: body.placeId,
    text: body.text,
    rating: body.rating,
    author: body.author,
  });
  return res.status(201).json({ review });
});

router.post("/check-ins", validateBody(checkInSchema), async (req, res) => {
  const body = req.body as z.infer<typeof checkInSchema>;
  const checkIn = await repositories.userActivity.addCheckIn(req.auth!.sub, body.placeId, body.note);
  return res.status(201).json({ checkIn });
});

export default router;
