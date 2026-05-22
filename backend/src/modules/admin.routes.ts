import { Router } from "express";
import { repositories } from "../lib/repositories";
import { requireAuth, requireRole } from "../middleware/auth";

const router = Router();

router.use(requireAuth, requireRole("admin"));

router.get("/dashboard", async (_req, res) => {
  const pendingPlaces = await repositories.places.listPending();
  return res.json({
    stats: {
      users: await repositories.users.count(),
      places: await repositories.places.count(),
      reports: await repositories.reports.count(),
      pendingSubmissions: await repositories.submissions.pendingCount(),
      pendingPlaces: pendingPlaces.length,
    },
    reports: await repositories.reports.all(),
    submissions: await repositories.submissions.all(),
    pendingPlaces,
  });
});

router.post("/places/:id/approve", async (req, res) => {
  const place = await repositories.places.approve(String(req.params.id));
  if (!place) return res.status(404).json({ message: "Place not found" });
  return res.json({ place });
});

router.post("/submissions/:id/approve", async (req, res) => {
  const submission = await repositories.bounties.approveSubmission(req.params.id, req.auth!.sub);
  if (!submission) return res.status(404).json({ message: "Submission not found" });
  return res.json({ submission });
});

export default router;
