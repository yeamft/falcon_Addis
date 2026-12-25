import { randomInt } from "node:crypto";
import { Router } from "express";
import { z } from "zod";
import { env } from "../config/env";
import { AppError, conflict, notFound } from "../lib/errors";
import { canSendMail, sendMail } from "../lib/mailer";
import { hashPassword, verifyPassword } from "../lib/password";
import { maskPhone, normalizeEthiopianPhone } from "../lib/phone";
import {
  deviceSecretMatches,
  hashDeviceSecret,
  isGuessablePin,
  MAX_PIN_ATTEMPTS,
  newDeviceSecret,
  PIN_PATTERN,
} from "../lib/pin";
import { verifyTelegramInitData } from "../lib/telegram";
import { forgetAuthState, requireAuth, signToken } from "../middleware/auth";
import { authLimiter } from "../middleware/rate-limit";
import { validateBody } from "../middleware/validate";
import { devicePinsRepo, passwordResetsRepo, roleApplicationsRepo, usersRepo } from "../repositories";
import { toPublicUser } from "../repositories/mappers";
import type { AuthUser, PublicUser } from "../types";

const router = Router();

const email = z.string().trim().toLowerCase().email().max(254);
const password = z.string().min(8, "Use at least 8 characters").max(128);

const loginSchema = z.object({ email, password: z.string().min(1).max(128) });

const phone = z
  .string()
  .max(30)
  .transform((v, ctx) => {
    const normalized = normalizeEthiopianPhone(v);
    if (!normalized) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Enter an Ethiopian mobile number, like 0911 234 567" });
      return z.NEVER;
    }
    return normalized;
  });
/** The email is required so a forgotten password can be reset. */
const phoneRegisterSchema = z.object({ name: z.string().trim().min(2).max(80), phone, email, password });
const phoneLoginSchema = z.object({ phone, password: z.string().min(1).max(128) });

const pin = z.string().regex(PIN_PATTERN, "Use exactly 4 digits");
const setPinSchema = z.object({
  pin: pin.refine((v) => !isGuessablePin(v), "Choose a PIN that's harder to guess than 1111 or 1234"),
  label: z.string().trim().max(60).optional(),
  /** This device's previous PIN registration, replaced by the new one. */
  replaceDeviceId: z.string().uuid().optional(),
});
const deviceSchema = z.object({ deviceId: z.string().uuid(), deviceSecret: z.string().min(20).max(100) });
const unlockSchema = deviceSchema.extend({ pin });

const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email,
  password,
  neighborhood: z.string().trim().max(60).optional(),
});

const roleApplicationSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email,
  password,
  requestedRole: z.enum(["business", "organizer"]),
  organizationName: z.string().trim().min(2).max(100),
  phone: z.string().trim().max(30).optional(),
  neighborhood: z.string().trim().max(60).optional(),
  notes: z.string().trim().max(1000).optional(),
});

const changePasswordSchema = z
  .object({ currentPassword: z.string().min(1).max(128), newPassword: password })
  .refine((v) => v.currentPassword !== v.newPassword, {
    message: "Choose a password you haven't used here",
    path: ["newPassword"],
  });

/** How long an emailed reset code works, and how many wrong tries it allows. */
const RESET_CODE_MINUTES = 15;
const MAX_RESET_ATTEMPTS = 5;
const forgotSchema = z.object({ email });
const resetSchema = z.object({ email, code: z.string().trim().regex(/^\d{6}$/, "Enter the 6-digit code"), password });

async function publicUser(user: AuthUser): Promise<PublicUser> {
  return { ...toPublicUser(user), organizations: await usersRepo.memberships(user.id) };
}

router.post("/register", authLimiter, validateBody(registerSchema), async (req, res) => {
  const body = req.body as z.infer<typeof registerSchema>;
  if (await usersRepo.findByEmail(body.email)) throw conflict("Email already registered");
  const user = await usersRepo.create({
    name: body.name,
    email: body.email,
    passwordHash: await hashPassword(body.password),
    role: "customer",
    neighborhood: body.neighborhood,
  });
  res.status(201).json({ token: signToken(user), user: await publicUser(user) });
});

router.post("/role-applications", authLimiter, validateBody(roleApplicationSchema), async (req, res) => {
  const body = req.body as z.infer<typeof roleApplicationSchema>;
  if (await usersRepo.findByEmail(body.email)) throw conflict("Email already registered");
  if (await roleApplicationsRepo.findPendingByEmail(body.email)) {
    throw conflict("Application already pending admin approval");
  }
  const { password: plain, ...rest } = body;
  const application = await roleApplicationsRepo.create({ ...rest, passwordHash: await hashPassword(plain) });
  res.status(201).json({ application });
});

router.post("/login", authLimiter, validateBody(loginSchema), async (req, res) => {
  const { email: address, password: plain } = req.body as z.infer<typeof loginSchema>;
  const user = await usersRepo.findByEmail(address);
  // Same response and similar timing whether the email exists or not.
  const ok = await verifyPassword(plain, user?.passwordHash ?? undefined);
  if (!user || !ok) return res.status(401).json({ message: "Invalid email or password", code: "invalid_credentials" });
  void usersRepo.touchLogin(user.id);
  res.json({ token: signToken(user), user: await publicUser(user) });
});

/** Phone sign-up: name, Ethiopian mobile number, email and a password. Neither is verified yet. */
router.post("/phone/register", authLimiter, validateBody(phoneRegisterSchema), async (req, res) => {
  const body = req.body as z.infer<typeof phoneRegisterSchema>;
  if (await usersRepo.findByLoginPhone(body.phone)) throw conflict("This phone number is already registered");
  if (await usersRepo.findByEmail(body.email)) throw conflict("This email is already registered");
  const user = await usersRepo.createWithPhone({
    name: body.name,
    loginPhone: body.phone,
    email: body.email,
    passwordHash: await hashPassword(body.password),
  });
  // Lost a race with another sign-up for the same number or email.
  if (!user) throw conflict("This phone number or email is already registered");
  res.status(201).json({ token: signToken(user), user: await publicUser(user) });
});

router.post("/phone/login", authLimiter, validateBody(phoneLoginSchema), async (req, res) => {
  const { phone: number, password: plain } = req.body as z.infer<typeof phoneLoginSchema>;
  const user = await usersRepo.findByLoginPhone(number);
  const ok = await verifyPassword(plain, user?.passwordHash ?? undefined);
  if (!user || !ok) {
    return res.status(401).json({ message: "Wrong phone number or password", code: "invalid_credentials" });
  }
  void usersRepo.touchLogin(user.id);
  res.json({ token: signToken(user), user: await publicUser(user) });
});

/**
 * Protects this device with a 4-digit PIN. The response's device secret is shown once: the
 * device keeps it, and unlocking needs both it and the PIN.
 */
router.post("/pin", requireAuth, authLimiter, validateBody(setPinSchema), async (req, res) => {
  const body = req.body as z.infer<typeof setPinSchema>;
  const user = await usersRepo.findById(req.auth!.sub);
  if (!user) throw notFound("User");
  if (body.replaceDeviceId) await devicePinsRepo.delete(body.replaceDeviceId, user.id);
  const deviceSecret = newDeviceSecret();
  const deviceId = await devicePinsRepo.create({
    userId: user.id,
    secretHash: hashDeviceSecret(deviceSecret),
    pinHash: await hashPassword(body.pin),
    tokenVersion: user.tokenVersion,
    label: body.label,
  });
  res.status(201).json({
    deviceId,
    deviceSecret,
    name: user.name,
    hint: user.loginPhone ? maskPhone(user.loginPhone) : (user.email ?? null),
  });
});

/** Signs in on a device that set a PIN. Too many wrong PINs and the device is forgotten. */
router.post("/pin/unlock", authLimiter, validateBody(unlockSchema), async (req, res) => {
  const { deviceId, deviceSecret, pin: entered } = req.body as z.infer<typeof unlockSchema>;
  const forgotten = () =>
    res.status(401).json({
      message: "PIN sign-in has ended on this device. Sign in with your phone and password.",
      code: "pin_device_unknown",
    });

  const device = await devicePinsRepo.find(deviceId);
  if (!device || !deviceSecretMatches(deviceSecret, device.secretHash)) return forgotten();
  const user = await usersRepo.findById(device.userId);
  // Logged out everywhere or changed password since the PIN was set.
  if (!user || user.tokenVersion !== device.tokenVersion) {
    await devicePinsRepo.delete(device.id);
    return forgotten();
  }

  if (!(await verifyPassword(entered, device.pinHash))) {
    const failures = await devicePinsRepo.recordFailure(device.id);
    if (failures >= MAX_PIN_ATTEMPTS) {
      await devicePinsRepo.delete(device.id);
      return res.status(401).json({
        message: "Too many wrong PINs. Sign in with your phone and password.",
        code: "pin_locked",
      });
    }
    const attemptsLeft = MAX_PIN_ATTEMPTS - failures;
    return res.status(401).json({
      message: `Wrong PIN. ${attemptsLeft} ${attemptsLeft === 1 ? "try" : "tries"} left.`,
      code: "invalid_pin",
      attemptsLeft,
    });
  }

  await devicePinsRepo.recordSuccess(device.id);
  void usersRepo.touchLogin(user.id);
  res.json({ token: signToken(user), user: await publicUser(user) });
});

/** Turns off PIN sign-in on this device; the device proves itself with its secret. */
router.post("/pin/forget", authLimiter, validateBody(deviceSchema), async (req, res) => {
  const { deviceId, deviceSecret } = req.body as z.infer<typeof deviceSchema>;
  const device = await devicePinsRepo.find(deviceId);
  if (device && deviceSecretMatches(deviceSecret, device.secretHash)) await devicePinsRepo.delete(device.id);
  res.status(204).end();
});

/**
 * Sign in from the Telegram Mini App: Telegram signs the user's details with the bot token,
 * so a valid `initData` proves who opened the app. First-time users get a customer account.
 */
router.post(
  "/telegram",
  authLimiter,
  validateBody(z.object({ initData: z.string().min(1).max(4096) })),
  async (req, res) => {
    if (!env.TELEGRAM_BOT_TOKEN) {
      throw new AppError(503, "Telegram sign-in isn't set up on this server", "telegram_disabled");
    }
    const launch = verifyTelegramInitData((req.body as { initData: string }).initData, env.TELEGRAM_BOT_TOKEN);
    if (!launch) throw new AppError(401, "Telegram sign-in data is invalid or expired", "invalid_telegram_data");

    const telegramId = String(launch.user.id);
    const username = launch.user.username ?? null;
    let user = await usersRepo.findByTelegramId(telegramId);
    if (!user) {
      const name = [launch.user.first_name, launch.user.last_name].filter(Boolean).join(" ").trim().slice(0, 80);
      user = await usersRepo.createFromTelegram({
        name: name.length >= 2 ? name : `Telegram user ${telegramId.slice(-4)}`,
        telegramId,
        telegramUsername: username ?? undefined,
      });
      if (!user) throw new AppError(500, "Couldn't create the account", "telegram_signup_failed");
    } else if ((user.telegramUsername ?? null) !== username) {
      await usersRepo.setTelegramUsername(user.id, username);
      user = { ...user, telegramUsername: username ?? undefined };
    }
    void usersRepo.touchLogin(user.id);
    res.json({ token: signToken(user), user: await publicUser(user), startParam: launch.startParam ?? null });
  },
);

/**
 * "Forgot password": emails a 6-digit code to the account with this email. The answer is the
 * same whether or not an account uses the email, so it can't be used to find accounts.
 */
router.post("/password/forgot", authLimiter, validateBody(forgotSchema), async (req, res) => {
  if (!canSendMail()) {
    throw new AppError(503, "Password reset by email isn't available yet. Contact support.", "mail_disabled");
  }
  const { email: address } = req.body as z.infer<typeof forgotSchema>;
  const user = await usersRepo.findByEmail(address);
  if (user) {
    const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
    await passwordResetsRepo.replace({
      userId: user.id,
      codeHash: await hashPassword(code),
      expiresAt: new Date(Date.now() + RESET_CODE_MINUTES * 60_000),
    });
    const first = user.name.split(" ")[0];
    try {
      await sendMail({
        to: address,
        subject: `Your password reset code: ${code}`,
        text:
          `Hi ${first},\n\nYour code to reset your password is ${code}.\n` +
          `It works for ${RESET_CODE_MINUTES} minutes.\n\n` +
          `If you didn't ask to reset your password, ignore this email: your password stays the same.`,
        html:
          `<p>Hi ${escapeHtml(first)},</p><p>Your code to reset your password is</p>` +
          `<p style="font-size:28px;font-weight:700;letter-spacing:6px">${code}</p>` +
          `<p>It works for ${RESET_CODE_MINUTES} minutes.</p>` +
          `<p style="color:#666">If you didn't ask to reset your password, ignore this email: your password stays the same.</p>`,
      });
    } catch (error) {
      req.log.error({ err: error }, "Couldn't send the password reset email");
      throw new AppError(502, "Couldn't send the email. Please try again in a few minutes.", "mail_failed");
    }
  }
  res.json({ message: "If an account uses that email, we've sent it a code." });
});

/**
 * Sets a new password with the emailed code. Every device is signed out (PIN sign-in too);
 * the response signs in this one.
 */
router.post("/password/reset", authLimiter, validateBody(resetSchema), async (req, res) => {
  const { email: address, code, password: newPassword } = req.body as z.infer<typeof resetSchema>;
  const invalid = () =>
    res.status(400).json({ message: "This code is wrong or has expired", code: "invalid_reset_code" });

  const user = await usersRepo.findByEmail(address);
  const reset = user ? await passwordResetsRepo.findForUser(user.id) : null;
  if (!user || !reset) return invalid();
  if (reset.expiresAt.getTime() < Date.now() || reset.failedAttempts >= MAX_RESET_ATTEMPTS) {
    await passwordResetsRepo.deleteForUser(user.id);
    return invalid();
  }
  if (!(await verifyPassword(code, reset.codeHash))) {
    const failures = await passwordResetsRepo.recordFailure(reset.id);
    if (failures >= MAX_RESET_ATTEMPTS) {
      await passwordResetsRepo.deleteForUser(user.id);
      return res.status(400).json({
        message: "Too many wrong codes. Ask for a new one.",
        code: "reset_locked",
      });
    }
    return invalid();
  }

  await passwordResetsRepo.deleteForUser(user.id);
  const updated = await usersRepo.setPassword(user.id, await hashPassword(newPassword));
  if (!updated) return invalid();
  forgetAuthState(user.id);
  void usersRepo.touchLogin(user.id);
  res.json({ token: signToken(updated), user: await publicUser(updated) });
});

router.get("/me", requireAuth, async (req, res) => {
  const user = await usersRepo.findById(req.auth!.sub);
  if (!user) throw notFound("User");
  res.json({ user: await publicUser(user) });
});

/**
 * Changes the password and signs out every other device. The response carries a new token
 * for this device, so the caller stays signed in.
 */
router.post("/change-password", requireAuth, authLimiter, validateBody(changePasswordSchema), async (req, res) => {
  const { currentPassword, newPassword } = req.body as z.infer<typeof changePasswordSchema>;
  const user = await usersRepo.findById(req.auth!.sub);
  if (!user) throw notFound("User");
  if (!user.passwordHash) throw new AppError(400, "This account signs in with Telegram and has no password", "no_password");
  if (!(await verifyPassword(currentPassword, user.passwordHash))) {
    throw new AppError(401, "Current password is incorrect", "invalid_credentials");
  }
  const updated = await usersRepo.setPassword(user.id, await hashPassword(newPassword));
  if (!updated) throw notFound("User");
  forgetAuthState(user.id);
  res.json({ token: signToken(updated), user: await publicUser(updated) });
});

/** Swaps a valid token for a fresh one, so active users aren't signed out when it expires. */
router.post("/refresh", requireAuth, async (req, res) => {
  const user = await usersRepo.findById(req.auth!.sub);
  if (!user) throw notFound("User");
  res.json({ token: signToken(user), user: await publicUser(user) });
});

/** Ends every session on every device (tokens issued before now stop working). */
router.post("/logout-all", requireAuth, async (req, res) => {
  await usersRepo.revokeTokens(req.auth!.sub);
  forgetAuthState(req.auth!.sub);
  res.status(204).end();
});

export default router;

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}
