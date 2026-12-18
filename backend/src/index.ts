import { createApp } from "./app";
import { startBot, stopBot } from "./bot";
import { assertProductionConfig, env } from "./config/env";
import { closeDatabase, connectDatabase, runMigrations } from "./db/client";
import { seedDemoData } from "./db/seed";
import { seedCatalog } from "./db/seed-catalog";
import { seedOverturePlaces } from "./db/seed-overture";
import { seedPlacePhotos } from "./db/seed-photos";
import { logger } from "./lib/logger";
import { hashPassword } from "./lib/password";
import { usersRepo } from "./repositories";

assertProductionConfig();

/** Creates the first admin on a new database; an existing account with that email is left alone. */
async function ensureAdmin(email: string, password: string) {
  if (await usersRepo.findByEmail(email)) return;
  await usersRepo.create({ name: "Admin", email, passwordHash: await hashPassword(password), role: "admin" });
  logger.info({ email }, "Created the first admin account");
}

const db = await connectDatabase();
if (env.migrateOnStart) await runMigrations(db);
if (env.seedDemo) await seedDemoData(db);
if (env.seedDemo || env.SEED_CATALOG) {
  // Idempotent: adds the Addis catalog and events to new and existing databases.
  await seedCatalog(db);
  // Open-data places from `npm run data:overture`, if that file exists.
  await seedOverturePlaces(db);
  // Wikimedia Commons photos from `npm run data:photos`, for places that have none yet.
  await seedPlacePhotos(db);
}
if (env.ADMIN_EMAIL && env.ADMIN_PASSWORD) await ensureAdmin(env.ADMIN_EMAIL, env.ADMIN_PASSWORD);

const server = createApp().listen(env.port, () => {
  logger.info(`API listening on port ${env.port}`);
});
// The Telegram bot runs in this process when configured (it shares the database).
startBot().catch((err) => logger.error({ err: (err as Error).message }, "Telegram bot didn't start"));

// Slightly longer than typical load-balancer idle timeouts, so they close first.
server.keepAliveTimeout = 65_000;
server.headersTimeout = 66_000;

let shuttingDown = false;
async function shutdown(signal: string) {
  if (shuttingDown) return;
  shuttingDown = true;
  logger.info({ signal }, "Shutting down: finishing in-flight requests");
  const force = setTimeout(() => process.exit(1), 15_000);
  force.unref();
  server.close(async () => {
    await stopBot();
    await closeDatabase();
    logger.info("Shutdown complete");
    process.exit(0);
  });
  server.closeIdleConnections();
}

process.on("SIGTERM", () => void shutdown("SIGTERM"));
process.on("SIGINT", () => void shutdown("SIGINT"));
process.on("unhandledRejection", (err) => logger.error({ err }, "Unhandled promise rejection"));
