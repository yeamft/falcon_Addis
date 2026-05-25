import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { env } from "../config/env";
import { safePasswordMatch } from "../lib/password";
import { repositories } from "../lib/repositories";
import { validateBody } from "../middleware/validate";
import { requireAuth } from "../middleware/auth";

const router = Router();

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  neighborhood: z.string().optional(),
});

const roleApplicationSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  requestedRole: z.enum(["business", "organizer"]),
  organizationName: z.string().min(2),
  phone: z.string().optional(),
  neighborhood: z.string().optional(),
  notes: z.string().optional(),
});

router.post("/register", validateBody(registerSchema), async (req, res) => {
  const { name, email, password, neighborhood } = req.body as z.infer<typeof registerSchema>;
  const existing = await repositories.users.findByEmail(email);
  if (existing) return res.status(409).json({ message: "Email already registered" });

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await repositories.users.create({
    name,
    email,
    passwordHash,
    role: "customer",
    neighborhood,
  });

  const token = jwt.sign({ sub: user.id, role: user.role, email: user.email }, env.JWT_SECRET, {
    expiresIn: "7d",
  });
  const { passwordHash: _passwordHash, ...safeUser } = user;
  return res.status(201).json({ token, user: safeUser });
});

router.post("/role-applications", validateBody(roleApplicationSchema), async (req, res) => {
  const {
    name,
    email,
    password,
    requestedRole,
    organizationName,
    phone,
    neighborhood,
    notes,
  } = req.body as z.infer<typeof roleApplicationSchema>;

  const existing = await repositories.users.findByEmail(email);
  if (existing) return res.status(409).json({ message: "Email already registered" });

  const pending = await repositories.roleApplications.findPendingByEmail(email);
  if (pending) return res.status(409).json({ message: "Application already pending admin approval" });

  const passwordHash = await bcrypt.hash(password, 10);
  const application = await repositories.roleApplications.create({
    name,
    email,
    passwordHash,
    requestedRole,
    organizationName,
    phone,
    neighborhood,
    notes,
  });
  const { passwordHash: _passwordHash, ...safeApplication } = application;
  return res.status(201).json({ application: safeApplication });
});

router.post("/login", validateBody(loginSchema), async (req, res, next) => {
  try {
    const { email, password } = req.body as z.infer<typeof loginSchema>;
    await repositories.users.ensureDemoPasswords();
    const user = await repositories.users.findByEmail(email);

    if (!user || !(await safePasswordMatch(password, user.passwordHash))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = jwt.sign({ sub: user.id, role: user.role, email: user.email }, env.JWT_SECRET, {
      expiresIn: "7d",
    });

    const { passwordHash: _passwordHash, ...safeUser } = user;
    return res.json({ token, user: safeUser });
  } catch (err) {
    next(err);
  }
});

router.get("/me", requireAuth, async (req, res) => {
  const user = await repositories.users.findById(req.auth!.sub);
  if (!user) return res.status(404).json({ message: "User not found" });
  const { passwordHash: _passwordHash, ...safeUser } = user;
  return res.json({ user: safeUser });
});

export default router;
