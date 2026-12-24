/**
 * `npm run db:seed`: demo accounts (empty database only) and the Addis catalog of places and
 * events (added to any database, without replacing existing rows). Refused in production.
 */
import { env } from "../config/env";
import { closeDatabase, connectDatabase } from "./client";
import { seedDemoData } from "./seed";
import { seedCatalog } from "./seed-catalog";
import { seedCuratedPlaces } from "./seed-curated";
import { seedOverturePlaces } from "./seed-overture";
import { seedPlacePhotos } from "./seed-photos";

if (env.isProduction) throw new Error("Refusing to seed demo accounts in production");
const db = await connectDatabase();
await seedDemoData(db);
await seedCatalog(db);
await seedCuratedPlaces(db);
await seedOverturePlaces(db);
await seedPlacePhotos(db);
await closeDatabase();
