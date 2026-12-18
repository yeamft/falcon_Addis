import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { AppError } from "../lib/errors";
import { usersRepo } from "../repositories";
import type { UserRole } from "../types";

export interface JwtPayload {
  sub: string;
  role: UserRole;
  email?: string;
  /** users.token_version when the token was issued. */
  ver: number;
}

declare global {
  namespace Express {
    interface Request {
      auth?: JwtPayload;
    }
  }
}

const ISSUER = "falcon-api";

export function signToken(user: { id: string; role: UserRole; email?: string; tokenVersion: number }) {
  return jwt.sign({ sub: user.id, role: user.role, email: user.email, ver: user.tokenVersion }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"],
    issuer: ISSUER,
    algorithm: "HS256",
  });
}

/**
 * Role and token version are re-checked against the database so a role change or "log out
 * everywhere" takes effect quickly. A short per-instance cache keeps that off the hot path.
 */
const AUTH_CACHE_TTL_MS = 30_000;
const AUTH_CACHE_MAX = 50_000;
const authCache = new Map<string, { role: UserRole; tokenVersion: number; at: number }>();

async function currentAuthState(userId: string) {
  const hit = authCache.get(userId);
  if (hit && Date.now() - hit.at < AUTH_CACHE_TTL_MS) return hit;
  const state = await usersRepo.authState(userId);
  if (!state) {
    authCache.delete(userId);
    return null;
  }
  if (authCache.size >= AUTH_CACHE_MAX) authCache.delete(authCache.keys().next().value!);
  const entry = { ...state, at: Date.now() };
  authCache.set(userId, entry);
  return entry;
}

/** Call after changing a user's role or token version so this instance sees it at once. */
export function forgetAuthState(userId: string) {
  authCache.delete(userId);
}

async function verify(token: string): Promise<JwtPayload> {
  let payload: JwtPayload;
  try {
    payload = jwt.verify(token, env.JWT_SECRET, { issuer: ISSUER, algorithms: ["HS256"] }) as JwtPayload;
  } catch {
    throw new AppError(401, "Invalid or expired token", "invalid_token");
  }
  const state = await currentAuthState(payload.sub);
  if (!state || state.tokenVersion !== payload.ver) {
    throw new AppError(401, "Session has ended, please sign in again", "invalid_token");
  }
  return { ...payload, role: state.role };
}

function bearer(req: Request) {
  const header = req.headers.authorization;
  return header?.startsWith("Bearer ") ? header.slice(7) : null;
}

export async function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const token = bearer(req);
  if (!token) return next(new AppError(401, "Missing bearer token", "unauthenticated"));
  try {
    req.auth = await verify(token);
    next();
  } catch (err) {
    next(err);
  }
}

/** Reads the user when a token is sent, but lets anonymous requests through. */
export async function optionalAuth(req: Request, _res: Response, next: NextFunction) {
  const token = bearer(req);
  if (!token) return next();
  try {
    req.auth = await verify(token);
  } catch {
    // An expired token on a public route is treated as anonymous.
  }
  next();
}

export function requireRole(...roles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.auth) return next(new AppError(401, "Unauthenticated", "unauthenticated"));
    if (!roles.includes(req.auth.role)) return next(new AppError(403, "Forbidden for this role", "forbidden"));
    next();
  };
}
