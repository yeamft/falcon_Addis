import { Router } from "express";
import { z } from "zod";
import { AppError, conflict, notFound } from "../lib/errors";
import { env } from "../config/env";
import { decodeCursor, pageQuerySchema } from "../lib/pagination";
import { isPushEndpoint, pushEnabled } from "../lib/push";
import { verifyPassword } from "../lib/password";
import { forgetAuthState, requireAuth } from "../middleware/auth";
import { authLimiter, writeLimiter } from "../middleware/rate-limit";
import { parseQuery, validateBody } from "../middleware/validate";
import { activityRepo, notificationsRepo, pushSubscriptionsRepo, usersRepo } from "../repositories";
import { toPublicUser } from "../repositories/mappers";

const router = Router();

const placeId = z.string().trim().min(1).max(120);
const reviewSchema = z.object({
  placeId,
  text: z.string().trim().min(3).max(2000),
  rating: z.number().int().min(1).max(5),
  author: z.string().trim().min(1).max(80).optional(),
});
const checkInSchema = z.object({ placeId, note: z.string().trim().max(500).optional() });

/** Empty strings clear a field. */
const clearable = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => (v === "" ? null : v))
    .nullable()
    .optional();
const profileSchema = z
  .object({
    name: z.string().trim().min(2).max(80).optional(),
    /** Where "forgot password" codes go. It can be changed but not removed. */
    email: z.string().trim().toLowerCase().email().max(254).optional(),
    neighborhood: clearable(60),
    phone: clearable(30),
    bio: clearable(500),
    /** Merged into what is stored: send only the keys that changed. */
    preferences: z
      .record(z.unknown())
      .refine((v) => JSON.stringify(v).length <= 8000, "Preferences are too large")
      .optional(),
  })
  .refine((v) => Object.values(v).some((x) => x !== undefined), "Nothing to update");
/** Password accounts confirm with their password; Telegram-only accounts have none. */
const deleteAccountSchema = z.object({ password: z.string().min(1).max(128).optional() });
const uuid = z.string().uuid();
const endpoint = z.string().max(1000).refine(isPushEndpoint, "Not a known push service");
const pushSubscriptionSchema = z.object({
  endpoint,
  keys: z.object({
    // An uncompressed P-256 point (65 bytes) and a 16-byte secret, base64url.
    p256dh: z.string().regex(/^[A-Za-z0-9_-]{87}=?$/),
    auth: z.string().regex(/^[A-Za-z0-9_-]{22}={0,2}$/),
  }),
});

router.use(requireAuth);

// ── Profile ──────────────────────────────────────────────────────────────────

router.get("/", async (req, res) => {
  const user = await usersRepo.findById(req.auth!.sub);
  if (!user) throw notFound("User");
  res.json({ user: { ...toPublicUser(user), organizations: await usersRepo.memberships(user.id) } });
});

router.patch("/", writeLimiter, validateBody(profileSchema), async (req, res) => {
  const { email } = req.body as { email?: string };
  if (email) {
    const owner = await usersRepo.findByEmail(email);
    if (owner && owner.id !== req.auth!.sub) throw conflict("This email is already used by another account");
  }
  const user = await usersRepo.updateProfile(req.auth!.sub, req.body);
  if (!user) throw notFound("User");
  res.json({ user: { ...toPublicUser(user), organizations: await usersRepo.memberships(user.id) } });
});

/**
 * Deletes the account and everything personal (trips, reviews, saves, notifications).
 * Organization owners must hand the organization over first, so a tenant is never orphaned.
 */
router.delete("/", authLimiter, validateBody(deleteAccountSchema), async (req, res) => {
  const user = await usersRepo.findById(req.auth!.sub);
  if (!user) throw notFound("User");
  if (user.passwordHash && !(await verifyPassword(req.body.password ?? "", user.passwordHash))) {
    throw new AppError(401, "Password is incorrect", "invalid_credentials");
  }
  const owned = (await usersRepo.memberships(user.id)).filter((m) => m.role === "owner");
  if (owned.length) {
    throw conflict(`Transfer ownership of ${owned.map((o) => o.name).join(", ")} before deleting your account`);
  }
  await usersRepo.delete(user.id);
  forgetAuthState(user.id);
  res.status(204).end();
});

// ── Activity ─────────────────────────────────────────────────────────────────

router.get("/activity", async (req, res) => {
  res.json(await activityRepo.get(req.auth!.sub));
});

router.get("/organizations", async (req, res) => {
  res.json({ organizations: await usersRepo.memberships(req.auth!.sub) });
});

router.post("/saved/:placeId/toggle", writeLimiter, async (req, res) => {
  const id = placeId.parse(req.params.placeId);
  res.json(await activityRepo.toggleSave(req.auth!.sub, id));
});

router.post("/reviews", writeLimiter, validateBody(reviewSchema), async (req, res) => {
  const body = req.body as z.infer<typeof reviewSchema>;
  const author = body.author || (await usersRepo.findById(req.auth!.sub))?.name || "Guest";
  const review = await activityRepo.upsertReview(req.auth!.sub, { ...body, author });
  res.status(201).json({ review });
});

router.delete("/reviews/:placeId", writeLimiter, async (req, res) => {
  if (!(await activityRepo.deleteReview(req.auth!.sub, placeId.parse(req.params.placeId)))) {
    throw notFound("Review");
  }
  res.status(204).end();
});

router.post("/check-ins", writeLimiter, validateBody(checkInSchema), async (req, res) => {
  const body = req.body as z.infer<typeof checkInSchema>;
  res.status(201).json({ checkIn: await activityRepo.addCheckIn(req.auth!.sub, body.placeId, body.note) });
});

router.post("/recent/:placeId", writeLimiter, async (req, res) => {
  await activityRepo.recordView(req.auth!.sub, placeId.parse(req.params.placeId));
  res.status(204).end();
});

router.delete("/recent", async (req, res) => {
  await activityRepo.clearRecent(req.auth!.sub);
  res.status(204).end();
});

// ── Notifications ────────────────────────────────────────────────────────────

router.get("/notifications", async (req, res) => {
  const { limit, cursor } = parseQuery(pageQuerySchema(30, 100), req);
  const [page, unread] = await Promise.all([
    notificationsRepo.list(req.auth!.sub, { limit, cursor: decodeCursor(cursor) }),
    notificationsRepo.unreadCount(req.auth!.sub),
  ]);
  res.json({ notifications: page.items, nextCursor: page.nextCursor, unread });
});

router.post("/notifications/read-all", async (req, res) => {
  res.json({ updated: await notificationsRepo.markAllRead(req.auth!.sub) });
});

router.post("/notifications/:id/read", async (req, res) => {
  const id = uuid.safeParse(req.params.id);
  const notification = id.success ? await notificationsRepo.markRead(req.auth!.sub, id.data) : null;
  if (!notification) throw notFound("Notification");
  res.json({ notification });
});

router.delete("/notifications/:id", async (req, res) => {
  const id = uuid.safeParse(req.params.id);
  if (!id.success || !(await notificationsRepo.delete(req.auth!.sub, id.data))) throw notFound("Notification");
  res.status(204).end();
});

// ── Push delivery ────────────────────────────────────────────────────────────

/** The key browsers subscribe with; null when push isn't set up on this server. */
router.get("/push", (_req, res) => {
  res.json({ publicKey: pushEnabled() ? env.VAPID_PUBLIC_KEY : null });
});

router.post("/push/subscriptions", writeLimiter, validateBody(pushSubscriptionSchema), async (req, res) => {
  if (!pushEnabled()) throw new AppError(503, "Push notifications aren't set up", "push_unavailable");
  const { endpoint, keys } = req.body as z.infer<typeof pushSubscriptionSchema>;
  await pushSubscriptionsRepo.save(req.auth!.sub, { endpoint, ...keys });
  res.status(204).end();
});

router.delete("/push/subscriptions", writeLimiter, validateBody(z.object({ endpoint })), async (req, res) => {
  await pushSubscriptionsRepo.remove(req.auth!.sub, req.body.endpoint);
  res.status(204).end();
});

export default router;
