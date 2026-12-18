import { rateLimit } from "express-rate-limit";
import { env } from "../config/env";

/**
 * Counters live in each API instance's memory. With several instances behind a load
 * balancer, plug a shared store (e.g. rate-limit-redis) into `store` so limits are global.
 */
const common = {
  standardHeaders: "draft-8" as const,
  legacyHeaders: false,
  skip: () => env.isTest,
  message: { message: "Too many requests, please slow down", code: "rate_limited" },
};

/** Everything under /api: generous, stops runaway clients and scrapers. */
export const apiLimiter = rateLimit({ ...common, windowMs: 60_000, limit: 300 });

/** Sign-in and sign-up: tight, to slow password guessing and account spam. */
export const authLimiter = rateLimit({ ...common, windowMs: 15 * 60_000, limit: 20 });

/** Writes that anyone signed in can make (reviews, reports, check-ins). */
export const writeLimiter = rateLimit({ ...common, windowMs: 60_000, limit: 60 });

/** Anonymous analytics pings. */
export const trackLimiter = rateLimit({ ...common, windowMs: 60_000, limit: 120 });
