import { createApp } from "./app";
import { startBot, stopBot } from "./bot";
import { assertProductionConfig, env } from "./config/env";
import { closeDatabase, connectDatabase, runMigrations } from "./db/client";
import { seedDemoData } from "./db/seed";
import { startEventReminders, stopEventReminders } from "./lib/event-reminders";
import { startPushDelivery, stopPushDelivery } from "./lib/push";
import { seedCatalog } from "./db/seed-catalog";
import { seedCuratedPlaces } from "./db/seed-curated";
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

/** The database's own message (Drizzle wraps it), so startup failures say what's wrong. */
function databaseCause(err: unknown): string {
  let e = err as { message?: string; cause?: unknown; code?: string } | undefined;
  while (e?.cause) e = e.cause as typeof e;
  return [e?.code, e?.message].filter(Boolean).join(": ") || String(err);
}

let db: Awaited<ReturnType<typeof connectDatabase>>;
try {
  db = await connectDatabase();
  if (env.migrateOnStart) await runMigrations(db);
} catch (err) {
  logger.fatal({ cause: databaseCause(err) }, "Couldn't connect to or migrate the database. Check DATABASE_URL.");
  process.exit(1);
}
try {
  if (env.seedDemo) await seedDemoData(db);
  if (env.seedDemo || env.SEED_CATALOG) {
    // Idempotent: adds the Addis catalog and events to new and existing databases.
    await seedCatalog(db);
    // Hand-collected restaurants and cafés with menu prices (data/curated-places.json).
    await seedCuratedPlaces(db);
    // Open-data places from `npm run data:overture`, if that file exists.
    await seedOverturePlaces(db);
    // Wikimedia Commons photos from `npm run data:photos`, for places that have none yet.
    await seedPlacePhotos(db);
  }
  if (env.ADMIN_EMAIL && env.ADMIN_PASSWORD) await ensureAdmin(env.ADMIN_EMAIL, env.ADMIN_PASSWORD);
} catch (err) {
  logger.fatal({ cause: databaseCause(err) }, "Database setup failed while loading data");
  process.exit(1);
}

const server = createApp().listen(env.port, () => {
  logger.info(`API listening on port ${env.port}`);
});
// The Telegram bot runs in this process when configured (it shares the database).
startBot().catch((err) => logger.error({ err: (err as Error).message }, "Telegram bot didn't start"));

startEventReminders();
startPushDelivery();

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
    await stopEventReminders();
    await stopPushDelivery();
    await closeDatabase();
    logger.info("Shutdown complete");
    process.exit(0);
  });
  server.closeIdleConnections();
}

process.on("SIGTERM", () => void shutdown("SIGTERM"));
process.on("SIGINT", () => void shutdown("SIGINT"));
process.on("unhandledRejection", (err) => logger.error({ err }, "Unhandled promise rejection"));
