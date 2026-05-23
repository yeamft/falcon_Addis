import cors from "cors";
import express, { type ErrorRequestHandler } from "express";
import helmet from "helmet";
import morgan from "morgan";
import adminRoutes from "./modules/admin.routes";
import authRoutes from "./modules/auth.routes";
import businessRoutes from "./modules/business.routes";
import meRoutes from "./modules/me.routes";
import placesRoutes from "./modules/places.routes";
import scoutRoutes from "./modules/scout.routes";
import tripsRoutes from "./modules/trips.routes";

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: true, credentials: true }));
  app.use(express.json({ limit: "1mb" }));
  app.use(morgan("dev"));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, service: "addis-compass-api", timestamp: new Date().toISOString() });
  });

  app.use("/api/auth", authRoutes);
  app.use("/api/me", meRoutes);
  app.use("/api/places", placesRoutes);
  app.use("/api/trips", tripsRoutes);
  app.use("/api/scout", scoutRoutes);
  app.use("/api/business", businessRoutes);
  app.use("/api/admin", adminRoutes);

  app.use((_req, res) => res.status(404).json({ message: "API route not found" }));

  const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
    console.error(err);
    res.status(500).json({
      message: err instanceof Error ? err.message : "Internal server error",
    });
  };
  app.use(errorHandler);

  return app;
}
