import { afterAll, beforeAll } from "vitest";
import { closeDatabase, connectDatabase, runMigrations } from "../src/db/client";
import { seedDemoData } from "../src/db/seed";

beforeAll(async () => {
  const db = await connectDatabase();
  await runMigrations(db);
  await seedDemoData(db);
});

afterAll(async () => {
  await closeDatabase();
});
