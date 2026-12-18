/** `npm run db:seed`: add demo data to an empty, migrated database (refused in production). */
import { env } from "../config/env";
import { closeDatabase, connectDatabase } from "./client";
import { seedDemoData } from "./seed";

if (env.isProduction) throw new Error("Refusing to seed demo accounts in production");
await seedDemoData(await connectDatabase());
await closeDatabase();
