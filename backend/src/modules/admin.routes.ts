import { Router } from "express";
import { repositories } from "../lib/repositories";
import { requireAuth, requireRole } from "../middleware/auth";

const router = Router();

router.use(requireAuth, requireRole("admin"));

router.get("/dashboard", async (_req, res) => {
  const [pendingPlaces, roleApplications, openReports, bounties] = await Promise.all([
    repositories.places.listPending(),
    repositories.roleApplications.allPending(),
    repositories.reports.listOpen(),
    repositories.bounties.all(),
  ]);
  return res.json({
    stats: {
      users: await repositories.users.count(),
      places: await repositories.places.count(),
      reports: openReports.length,
      openBounties: bounties.filter((b) => b.status === "open").length,
      pendingSubmissions: await repositories.submissions.pendingCount(),
      pendingPlaces: pendingPlaces.length,
      pendingRoleApplications: roleApplications.length,
    },
    reports: openReports,
    bounties,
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

router.post("/reports/:id/resolve", async (req, res) => {
  const report = await repositories.reports.resolve(String(req.params.id), req.auth!.sub);
  if (!report) return res.status(404).json({ message: "Report not found" });
  return res.json({ report });
});

router.post("/reports/:id/bounty", async (req, res) => {
  const report = await repositories.reports.createBounty(String(req.params.id));
  if (!report) return res.status(404).json({ message: "Report not found" });
  return res.json({ report });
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
