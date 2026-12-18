import { Router } from "express";
import { z } from "zod";
import { AppError, notFound } from "../lib/errors";
import { requireAuth, requireRole } from "../middleware/auth";
import { validateBody } from "../middleware/validate";
import { bountiesRepo, usersRepo } from "../repositories";

const router = Router();

const submitSchema = z.object({ note: z.string().trim().min(3).max(2000) });
const uuid = z.string().uuid();

router.get("/bounties", async (_req, res) => {
  res.set("Cache-Control", "public, max-age=15");
  res.json({ bounties: await bountiesRepo.list() });
});

router.post("/bounties/:id/claim", requireAuth, requireRole("scout"), async (req, res) => {
  const id = uuid.safeParse(req.params.id);
  const bounty = id.success ? await bountiesRepo.claim(id.data, req.auth!.sub) : null;
  if (!bounty) throw new AppError(409, "Bounty is not open or was not found", "conflict");
  res.json({ bounty });
});

router.post("/bounties/:id/submit", requireAuth, requireRole("scout"), validateBody(submitSchema), async (req, res) => {
  const id = uuid.safeParse(req.params.id);
  if (!id.success) throw notFound("Bounty");
  const submission = await bountiesRepo.submit(id.data, req.auth!.sub, req.body.note);
  if (!submission) throw new AppError(403, "Claim bounty first", "forbidden");
  res.status(201).json({ submission });
});

/** The signed-in scout's points, held bounties and submission history. */
router.get("/me", requireAuth, requireRole("scout"), async (req, res) => {
  const [user, mine] = await Promise.all([usersRepo.findById(req.auth!.sub), bountiesRepo.forScout(req.auth!.sub)]);
  if (!user) throw notFound("User");
  const approved = mine.submissions.filter((s) => s.status === "approved").length;
  const reviewed = mine.submissions.filter((s) => s.status !== "pending").length;
  res.json({
    points: user.scoutPoints,
    approvedSubmissions: approved,
    /** Share of reviewed submissions that were approved; null before the first review. */
    accuracy: reviewed ? Math.round((approved / reviewed) * 100) : null,
    bounties: mine.bounties,
    submissions: mine.submissions,
  });
});

router.post("/bounties/:id/release", requireAuth, requireRole("scout"), async (req, res) => {
  const id = uuid.safeParse(req.params.id);
  const bounty = id.success ? await bountiesRepo.release(id.data, req.auth!.sub) : null;
  if (!bounty) throw new AppError(409, "Only a bounty you hold and haven't submitted can be released", "conflict");
  res.json({ bounty });
});

export default router;
