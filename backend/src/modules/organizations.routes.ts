import { hashPassword } from "../lib/password";
/**
 * Tenant self-service: an organization's members manage its profile, team and listings.
 * Every route checks membership via assertOrgAccess before touching data.
 */
import { Router } from "express";
import { z } from "zod";
import { assertOrgAccess } from "../lib/access";
import { AppError, badRequest, notFound } from "../lib/errors";
import { decodeCursor, pageQuerySchema } from "../lib/pagination";
import { forgetAuthState, requireAuth } from "../middleware/auth";
import { parseQuery, validateBody } from "../middleware/validate";
import { listingsRepo, notificationsRepo, organizationsRepo, placesRepo, usersRepo } from "../repositories";

const router = Router();
const uuid = z.string().uuid();
const memberRole = z.enum(["owner", "admin", "editor", "viewer", "cashier"]);

const updateOrgSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  phone: z.string().trim().max(30).optional(),
  neighborhood: z.string().trim().max(60).optional(),
});
const addMemberSchema = z.object({ email: z.string().trim().toLowerCase().email(), role: memberRole.default("editor") });
const changeRoleSchema = z.object({ role: memberRole });

function orgId(raw: unknown) {
  const parsed = uuid.safeParse(raw);
  if (!parsed.success) throw notFound("Organization");
  return parsed.data;
}

router.use(requireAuth);

router.get("/:orgId", async (req, res) => {
  const id = orgId(req.params.orgId);
  await assertOrgAccess(req, id, "viewer");
  const organization = await organizationsRepo.findById(id);
  if (!organization) throw notFound("Organization");
  res.json({ organization });
});

router.patch("/:orgId", validateBody(updateOrgSchema), async (req, res) => {
  const id = orgId(req.params.orgId);
  await assertOrgAccess(req, id, "admin");
  const organization = await organizationsRepo.update(id, req.body);
  await organizationsRepo.audit({ actorId: req.auth!.sub, organizationId: id, action: "organization.updated", entityType: "organization", entityId: id });
  res.json({ organization });
});

router.get("/:orgId/places", async (req, res) => {
  const id = orgId(req.params.orgId);
  await assertOrgAccess(req, id, "viewer");
  const { limit, cursor } = parseQuery(pageQuerySchema(50, 200), req);
  const page = await placesRepo.list({ organizationId: id }, { limit, cursor: decodeCursor(cursor) });
  res.json({ places: await placesRepo.withPrices(page.items), nextCursor: page.nextCursor });
});

router.get("/:orgId/listings", async (req, res) => {
  const id = orgId(req.params.orgId);
  await assertOrgAccess(req, id, "viewer");
  res.json({ listings: await listingsRepo.forOrganizations([id]) });
});

router.get("/:orgId/members", async (req, res) => {
  const id = orgId(req.params.orgId);
  await assertOrgAccess(req, id, "viewer");
  res.json({ members: await organizationsRepo.members(id) });
});

/** Adds an existing user to the team (they need an account first). */
router.post("/:orgId/members", validateBody(addMemberSchema), async (req, res) => {
  const id = orgId(req.params.orgId);
  await assertOrgAccess(req, id, req.body.role === "owner" ? "owner" : "admin");
  const user = await usersRepo.findByEmail(req.body.email);
  if (!user) throw new AppError(404, "No account with that email; ask them to sign up first", "not_found");
  await organizationsRepo.upsertMember(id, user.id, req.body.role);
  forgetAuthState(user.id);
  await organizationsRepo.audit({ actorId: req.auth!.sub, organizationId: id, action: "member.added", entityType: "user", entityId: user.id });
  const org = await organizationsRepo.findById(id);
  await notificationsRepo.create({
    userId: user.id,
    title: "You joined a team",
    body: `You were added to ${org?.name ?? "an organization"} as ${req.body.role}.`,
  });
  res.status(201).json({ members: await organizationsRepo.members(id) });
});

const cashierSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().toLowerCase().email().max(200),
  password: z.string().min(8).max(200),
  phone: z.string().trim().max(30).optional(),
});

/**
 * Creates a cashier login for the box office and door. The account can sell and scan for
 * this organization's events and nothing else. An existing account is added as a cashier
 * instead, and keeps its own password.
 */
router.post("/:orgId/cashiers", validateBody(cashierSchema), async (req, res) => {
  const id = orgId(req.params.orgId);
  await assertOrgAccess(req, id, "admin");
  let user = await usersRepo.findByEmail(req.body.email);
  const created = !user;
  if (!user) {
    user = await usersRepo.create({
      name: req.body.name,
      email: req.body.email,
      phone: req.body.phone || undefined,
      passwordHash: await hashPassword(req.body.password),
      role: "customer",
    });
  } else {
    const current = await organizationsRepo.memberRole(id, user.id);
    if (current && current !== "cashier") throw badRequest(`They're already on the team as ${current}`);
  }
  await organizationsRepo.upsertMember(id, user.id, "cashier");
  forgetAuthState(user.id);
  await organizationsRepo.audit({ actorId: req.auth!.sub, organizationId: id, action: "cashier.added", entityType: "user", entityId: user.id });
  res.status(201).json({ created, members: await organizationsRepo.members(id) });
});

router.patch("/:orgId/members/:userId", validateBody(changeRoleSchema), async (req, res) => {
  const id = orgId(req.params.orgId);
  const userId = uuid.parse(req.params.userId);
  await assertOrgAccess(req, id, req.body.role === "owner" ? "owner" : "admin");
  const current = await organizationsRepo.memberRole(id, userId);
  if (!current) throw notFound("Member");
  if (current === "owner") await assertOrgAccess(req, id, "owner");
  if (current === "owner" && req.body.role !== "owner" && (await organizationsRepo.ownerCount(id)) <= 1) {
    throw badRequest("An organization needs at least one owner");
  }
  await organizationsRepo.upsertMember(id, userId, req.body.role);
  forgetAuthState(userId);
  await organizationsRepo.audit({ actorId: req.auth!.sub, organizationId: id, action: "member.role_changed", entityType: "user", entityId: userId });
  res.json({ members: await organizationsRepo.members(id) });
});

/** Admins remove members; anyone may leave (unless they are the last owner). */
router.delete("/:orgId/members/:userId", async (req, res) => {
  const id = orgId(req.params.orgId);
  const userId = uuid.parse(req.params.userId);
  const leaving = userId === req.auth!.sub;
  await assertOrgAccess(req, id, leaving ? "viewer" : "admin");
  const current = await organizationsRepo.memberRole(id, userId);
  if (!current) throw notFound("Member");
  if (current === "owner") {
    if (!leaving) await assertOrgAccess(req, id, "owner");
    if ((await organizationsRepo.ownerCount(id)) <= 1) throw badRequest("An organization needs at least one owner");
  }
  await organizationsRepo.removeMember(id, userId);
  await organizationsRepo.audit({ actorId: req.auth!.sub, organizationId: id, action: "member.removed", entityType: "user", entityId: userId });
  res.status(204).end();
});

router.get("/:orgId/audit", async (req, res) => {
  const id = orgId(req.params.orgId);
  await assertOrgAccess(req, id, "admin");
  res.json({ entries: await organizationsRepo.auditTrail(id) });
});

export default router;
