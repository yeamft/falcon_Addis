/** `npm run db:migrate`: apply pending migrations (run this in your deploy step). */
import { closeDatabase, connectDatabase, runMigrations } from "./client";

await runMigrations(await connectDatabase());
await closeDatabase();
