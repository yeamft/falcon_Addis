import { Router } from "express";
import { z } from "zod";
import { AppError, badRequest, notFound } from "../lib/errors";
import { decodeCursor, pageQuerySchema } from "../lib/pagination";
import { forgetAuthState, requireAuth, requireRole } from "../middleware/auth";
import { parseQuery, validateBody } from "../middleware/validate";
import {
  salesRepo,
  activityRepo,
  bountiesRepo,
  notificationsRepo,
  organizationsRepo,
  placesRepo,
  reportsRepo,
  roleApplicationsRepo,
  usersRepo,
} from "../repositories";

const router = Router();
const uuid = z.string().uuid();
const idParam = (raw: unknown) => {
  const parsed = uuid.safeParse(raw);
  if (!parsed.success) throw notFound("Item");
  return parsed.data;
};

const roles = ["customer", "scout", "business", "admin", "organizer"] as const;
const rejectSchema = z.object({ note: z.string().trim().max(500).optional() });
const bountySchema = z.object({
  title: z.string().trim().min(3).max(140),
  neighborhood: z.string().trim().min(2).max(60),
  reward: z.number().int().min(0).max(100_000),
  placeId: z.string().trim().min(1).max(120).optional(),
});
const usersQuerySchema = pageQuerySchema(50, 200).extend({
  q: z.string().trim().max(100).optional(),
  role: z.enum(roles).optional(),
});
const roleSchema = z.object({ role: z.enum(roles) });
const reviewsQuerySchema = pageQuerySchema(20, 100).extend({ q: z.string().trim().max(100).optional() });

router.use(requireAuth, requireRole("admin"));

router.get("/dashboard", async (_req, res) => {
  // Counts run as COUNT(*) queries; lists are capped, so this stays fast as data grows.
  const [
    users,
    places,
    organizations,
    openReports,
    openBounties,
    pendingSubmissions,
    pendingPlaces,
    roleApplications,
    reports,
    bounties,
    submissions,
    pendingPlaceList,
  ] = await Promise.all([
    usersRepo.count(),
    placesRepo.count(),
    organizationsRepo.count(),
    reportsRepo.countOpen(),
    bountiesRepo.countByStatus("open"),
    bountiesRepo.pendingSubmissionCount(),
    placesRepo.count("pending"),
    roleApplicationsRepo.listPending(),
    reportsRepo.listOpen(),
    bountiesRepo.list(),
    bountiesRepo.submissions(),
    placesRepo.list({ status: "pending" }, { limit: 200, cursor: null }),
  ]);
  res.json({
    stats: {
      users,
      places,
      organizations,
      reports: openReports,
      openBounties,
      pendingSubmissions,
      pendingPlaces,
      pendingRoleApplications: roleApplications.length,
    },
    reports,
    bounties,
    submissions,
    pendingPlaces: pendingPlaceList.items,
    roleApplications,
  });
});

router.post("/places/:id/approve", async (req, res) => {
  const place = await placesRepo.approve(req.params.id as string);
  if (!place) throw notFound("Pending place");
  if (place.ownerId) {
    await notificationsRepo.create({
      userId: place.ownerId,
      title: "Listing approved",
      body: `${place.name} is now live.`,
      link: `/places/${place.id}`,
    });
  }
  res.json({ place });
});

/** Turns down a pending listing; it is archived and its creator is told why. */
router.post("/places/:id/reject", validateBody(rejectSchema), async (req, res) => {
  const place = await placesRepo.reject(req.params.id as string);
  if (!place) throw notFound("Pending place");
  if (place.ownerId) {
    await notificationsRepo.create({
      userId: place.ownerId,
      title: "Listing not approved",
      body: `${place.name} wasn't published${req.body.note ? `: ${req.body.note}` : "."}`,
    });
  }
  await organizationsRepo.audit({
    actorId: req.auth!.sub,
    organizationId: place.organizationId ?? null,
    action: "place.rejected",
    entityType: "place",
    entityId: place.id,
  });
  res.json({ place });
});

/** Deletes a listing for good. Prefer archiving (PATCH status) when it may come back. */
router.delete("/places/:id", async (req, res) => {
  if (await salesRepo.hasSales(req.params.id as string)) {
    throw new AppError(409, "This event has ticket sales; archive it instead", "conflict");
  }
  const place = await placesRepo.delete(req.params.id as string);
  if (!place) throw notFound("Place");
  await organizationsRepo.audit({
    actorId: req.auth!.sub,
    organizationId: place.organizationId ?? null,
    action: "place.deleted",
    entityType: "place",
    entityId: place.id,
  });
  res.status(204).end();
});

router.delete("/bounties/:id", async (req, res) => {
  const bounty = await bountiesRepo.cancel(idParam(req.params.id));
  if (!bounty) throw new AppError(409, "Only bounties that haven't been submitted can be cancelled", "conflict");
  res.status(204).end();
});

router.get("/reviews", async (req, res) => {
  const { limit, cursor, q } = parseQuery(reviewsQuerySchema, req);
  const page = await activityRepo.allReviews(q, { limit, cursor: decodeCursor(cursor) });
  res.json({ reviews: page.items, nextCursor: page.nextCursor });
});

router.delete("/reviews/:id", async (req, res) => {
  const review = await activityRepo.deleteReviewById(idParam(req.params.id));
  if (!review) throw notFound("Review");
  await organizationsRepo.audit({
    actorId: req.auth!.sub,
    organizationId: null,
    action: "review.deleted",
    entityType: "review",
    entityId: review.id,
  });
  res.status(204).end();
});

router.post("/reports/:id/resolve", async (req, res) => {
  const report = await reportsRepo.resolve(idParam(req.params.id), req.auth!.sub);
  if (!report) throw notFound("Report");
  res.json({ report });
});

router.post("/reports/:id/bounty", async (req, res) => {
  const report = await reportsRepo.createBounty(idParam(req.params.id));
  if (!report) throw notFound("Report");
  res.json({ report });
});

router.post("/submissions/:id/approve", async (req, res) => {
  const submission = await bountiesRepo.approveSubmission(idParam(req.params.id), req.auth!.sub);
  if (!submission) throw notFound("Pending submission");
  res.json({ submission });
});

router.post("/submissions/:id/reject", validateBody(rejectSchema), async (req, res) => {
  const submission = await bountiesRepo.rejectSubmission(idParam(req.params.id), req.auth!.sub, req.body.note);
  if (!submission) throw notFound("Pending submission");
  res.json({ submission });
});

router.post("/bounties", validateBody(bountySchema), async (req, res) => {
  const body = req.body as z.infer<typeof bountySchema>;
  if (body.placeId && !(await placesRepo.findById(body.placeId))) throw badRequest("Unknown placeId");
  res.status(201).json({ bounty: await bountiesRepo.create({ ...body, placeId: body.placeId ?? null }) });
});

router.get("/users", async (req, res) => {
  const { limit, cursor, ...filters } = parseQuery(usersQuerySchema, req);
  const page = await usersRepo.list(filters, { limit, cursor: decodeCursor(cursor) });
  res.json({ users: page.items, nextCursor: page.nextCursor });
});

/** Changes a platform role. Takes effect on the user's next request. */
router.patch("/users/:id/role", validateBody(roleSchema), async (req, res) => {
  const id = idParam(req.params.id);
  if (id === req.auth!.sub) throw badRequest("You can't change your own role");
  const user = await usersRepo.setRole(id, req.body.role);
  if (!user) throw notFound("User");
  forgetAuthState(id);
  const { passwordHash: _h, tokenVersion: _v, ...publicUser } = user;
  res.json({ user: publicUser });
});

/** Signs a user out of every device (e.g. a lost phone or a compromised account). */
router.post("/users/:id/revoke-sessions", async (req, res) => {
  const id = idParam(req.params.id);
  if (!(await usersRepo.findById(id))) throw notFound("User");
  await usersRepo.revokeTokens(id);
  forgetAuthState(id);
  res.status(204).end();
});

router.post("/role-applications/:id/approve", async (req, res) => {
  const result = await roleApplicationsRepo.approve(idParam(req.params.id), req.auth!.sub);
  if (!result) throw notFound("Pending application");
  const { passwordHash: _h, tokenVersion: _v, ...user } = result.user;
  res.json({ application: result.application, user, organization: result.organization });
});

router.post("/role-applications/:id/reject", async (req, res) => {
  const application = await roleApplicationsRepo.reject(idParam(req.params.id), req.auth!.sub);
  if (!application) throw notFound("Pending application");
  res.json({ application });
});

router.get("/organizations", async (_req, res) => {
  res.json({ organizations: await organizationsRepo.listWithCounts() });
});

/** Suspending a tenant hides its listings and makes it read-only for its members. */
router.post("/organizations/:id/suspend", async (req, res) => {
  const organization = await organizationsRepo.setSuspended(idParam(req.params.id), true);
  if (!organization) throw notFound("Organization");
  await organizationsRepo.audit({
    actorId: req.auth!.sub,
    organizationId: organization.id,
    action: "organization.suspended",
    entityType: "organization",
    entityId: organization.id,
  });
  res.json({ organization });
});

router.post("/organizations/:id/unsuspend", async (req, res) => {
  const organization = await organizationsRepo.setSuspended(idParam(req.params.id), false);
  if (!organization) throw notFound("Organization");
  await organizationsRepo.audit({
    actorId: req.auth!.sub,
    organizationId: organization.id,
    action: "organization.unsuspended",
    entityType: "organization",
    entityId: organization.id,
  });
  res.json({ organization });
});

export default router;
