import { Router } from "express";
import { z } from "zod";
import { repositories } from "../lib/repositories";
import { requireAuth, requireRole } from "../middleware/auth";
import { validateBody } from "../middleware/validate";

const router = Router();

const submitSchema = z.object({ note: z.string().min(3) });

router.get("/bounties", async (_req, res) => {
  return res.json({ bounties: await repositories.bounties.all() });
});

router.post("/bounties/:id/claim", requireAuth, requireRole("scout"), async (req, res) => {
  const bounty = await repositories.bounties.claim(String(req.params.id), req.auth!.sub);
  if (!bounty) return res.status(409).json({ message: "Bounty is not open or was not found" });
  return res.json({ bounty });
});

router.post(
  "/bounties/:id/submit",
  requireAuth,
  requireRole("scout"),
  validateBody(submitSchema),
  async (req, res) => {
    const submission = await repositories.bounties.submit(String(req.params.id), req.auth!.sub, req.body.note);
    if (!submission) return res.status(403).json({ message: "Claim bounty first" });
    return res.status(201).json({ submission });
  },
);

export default router;
