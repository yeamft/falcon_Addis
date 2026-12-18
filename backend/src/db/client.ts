import path from "node:path";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { env } from "../config/env";
import { logger } from "../lib/logger";
import * as schema from "./schema";

export type Schema = typeof schema;
/** Works for both drivers (postgres-js in production, PGlite locally). */
export type Database = PgDatabase<PgQueryResultHKT, Schema>;
/** A transaction handle has the same query API as the database. */
export type Tx = Parameters<Parameters<Database["transaction"]>[0]>[0];
export type DbOrTx = Database | Tx;

let instance: Database | null = null;
let closeFn: (() => Promise<void>) | null = null;

export const MIGRATIONS_DIR = path.resolve(import.meta.dirname, "../../drizzle");

export async function connectDatabase(): Promise<Database> {
  if (instance) return instance;

  if (env.usePglite) {
    const { PGlite } = await import("@electric-sql/pglite");
    const { drizzle } = await import("drizzle-orm/pglite");
    const dataDir = env.PGLITE_DIR === "memory" ? undefined : path.resolve(env.PGLITE_DIR);
    const client = new PGlite(dataDir);
    instance = drizzle(client, { schema }) as unknown as Database;
    closeFn = () => client.close();
    logger.info({ dataDir: dataDir ?? "memory" }, "Using embedded PGlite database");
  } else {
    const { default: postgres } = await import("postgres");
    const { drizzle } = await import("drizzle-orm/postgres-js");
    const client = postgres(env.DATABASE_URL!, {
      max: env.DB_POOL_MAX,
      idle_timeout: 20,
      connect_timeout: 10,
      // Supabase's transaction pooler (port 6543) does not support prepared statements.
      prepare: !env.DATABASE_URL!.includes(":6543"),
      onnotice: () => {},
    });
    instance = drizzle(client, { schema }) as unknown as Database;
    closeFn = () => client.end({ timeout: 5 });
    logger.info({ poolMax: env.DB_POOL_MAX }, "Connected to Postgres");
  }
  return instance;
}

export async function runMigrations(db: Database) {
  if (env.usePglite) {
    const { migrate } = await import("drizzle-orm/pglite/migrator");
    await migrate(db as never, { migrationsFolder: MIGRATIONS_DIR });
  } else {
    const { migrate } = await import("drizzle-orm/postgres-js/migrator");
    await migrate(db as never, { migrationsFolder: MIGRATIONS_DIR });
  }
  logger.info("Database migrations are up to date");
}

/** The connected database. Throws if used before connectDatabase(). */
export function db(): Database {
  if (!instance) throw new Error("Database not connected");
  return instance;
}

export async function closeDatabase() {
  await closeFn?.();
  instance = null;
  closeFn = null;
}
