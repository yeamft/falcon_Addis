import compression from "compression";
import cors from "cors";
import express from "express";
import { telegramWebhook } from "./bot";
import helmet from "helmet";
import { randomUUID } from "node:crypto";
import { pinoHttp } from "pino-http";
import { sql } from "drizzle-orm";
import { env } from "./config/env";
import { db } from "./db/client";
import { logger } from "./lib/logger";
import { errorHandler, notFoundHandler } from "./middleware/errors";
import { apiLimiter } from "./middleware/rate-limit";
import adminRoutes from "./modules/admin.routes";
import authRoutes from "./modules/auth.routes";
import businessRoutes from "./modules/business.routes";
import meRoutes from "./modules/me.routes";
import organizationsRoutes from "./modules/organizations.routes";
import placesRoutes from "./modules/places.routes";
import scoutRoutes from "./modules/scout.routes";
import tripsRoutes from "./modules/trips.routes";
import salesRoutes from "./modules/sales.routes";
import ticketsRoutes from "./modules/tickets.routes";
import uploadsRoutes, { UPLOAD_DIR } from "./modules/uploads.routes";

export function createApp() {
  const app = express();

  if (env.TRUST_PROXY) {
    app.set("trust proxy", /^\d+$/.test(env.TRUST_PROXY) ? Number(env.TRUST_PROXY) : env.TRUST_PROXY);
  }
  app.disable("x-powered-by");

  app.use(
    pinoHttp({
      logger,
      genReqId: (req, res) => {
        const id = (req.headers["x-request-id"] as string) || randomUUID();
        res.setHeader("X-Request-Id", id);
        return id;
      },
      autoLogging: { ignore: (req) => req.url === "/api/health" },
    }),
  );
  // The web app lives on another origin and loads /uploads images directly, which the
  // default same-origin resource policy would block.
  app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
  app.use(
    cors({
      // Development accepts any origin; production only the configured ones.
      origin: env.corsOrigins.length ? env.corsOrigins : !env.isProduction,
      exposedHeaders: ["X-Request-Id", "RateLimit", "RateLimit-Policy"],
      maxAge: 600,
    }),
  );
  app.use(compression());
  app.use(express.json({ limit: "100kb" }));

  /** Liveness: the process is up. */
  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, service: "falcon-api", timestamp: new Date().toISOString() });
  });

  /** Readiness: the database answers. Load balancers should route traffic on this one. */
  app.get("/api/ready", async (_req, res) => {
    try {
      await db().execute(sql`select 1`);
      res.json({ ok: true });
    } catch {
      res.status(503).json({ ok: false, message: "Database unavailable" });
    }
  });

  // Uploaded images, readable from the frontend's origin and cacheable for a long time
  // (every upload gets a new file name, so a URL never changes content).
  app.use(
    "/uploads",
    (_req, res, next) => {
      res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
      next();
    },
    express.static(UPLOAD_DIR, { maxAge: "365d", immutable: true, index: false, fallthrough: false }),
  );

  // Telegram posts bot updates here in webhook mode (checked against TELEGRAM_WEBHOOK_SECRET).
  app.post("/api/telegram/webhook", express.json({ limit: "1mb" }), telegramWebhook);

  app.use("/api", apiLimiter);
  app.use("/api/auth", authRoutes);
  app.use("/api/me", meRoutes);
  app.use("/api/places", placesRoutes);
  app.use("/api/trips", tripsRoutes);
  app.use("/api/scout", scoutRoutes);
  app.use("/api/business", businessRoutes);
  app.use("/api/organizations", organizationsRoutes);
  app.use("/api/admin", adminRoutes);
  app.use("/api/uploads", uploadsRoutes);
  app.use("/api/sales", salesRoutes);
  app.use("/api/tickets", ticketsRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
