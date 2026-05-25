import { Router } from "express";
import { repositories } from "../lib/repositories";
import { requireAuth, requireRole } from "../middleware/auth";

const router = Router();

router.use(requireAuth, requireRole("admin"));

router.get("/dashboard", async (_req, res) => {
  const pendingPlaces = await repositories.places.listPending();
  const roleApplications = await repositories.roleApplications.allPending();
  return res.json({
    stats: {
      users: await repositories.users.count(),
      places: await repositories.places.count(),
      reports: await repositories.reports.count(),
      pendingSubmissions: await repositories.submissions.pendingCount(),
      pendingPlaces: pendingPlaces.length,
      pendingRoleApplications: roleApplications.length,
    },
    reports: await repositories.reports.all(),
    submissions: await repositories.submissions.all(),
    pendingPlaces,
    roleApplications: roleApplications.map(({ passwordHash: _passwordHash, ...application }) => application),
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

router.post("/role-applications/:id/approve", async (req, res, next) => {
  try {
    const result = await repositories.roleApplications.approve(String(req.params.id), req.auth!.sub);
    if (!result) return res.status(404).json({ message: "Application not found" });
    const { passwordHash: _passwordHash, ...application } = result.application;
    const { passwordHash: _userPasswordHash, ...user } = result.user;
    return res.json({ application, user });
  } catch (err) {
    next(err);
  }
});

router.post("/role-applications/:id/reject", async (req, res) => {
  const application = await repositories.roleApplications.reject(String(req.params.id), req.auth!.sub);
  if (!application) return res.status(404).json({ message: "Application not found" });
  const { passwordHash: _passwordHash, ...safeApplication } = application;
  return res.json({ application: safeApplication });
});

export default router;
