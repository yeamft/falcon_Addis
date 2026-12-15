import { createApp } from "./app";
import { assertCriticalEnv, env } from "./config/env";
import { verifySupabaseConnection } from "./lib/supabase";

assertCriticalEnv();

// Decide between Supabase and in-memory data before accepting requests.
await verifySupabaseConnection();

const app = createApp();

app.listen(env.PORT, () => {
  console.log(`Addis Compass API listening on http://localhost:${env.PORT}`);
});
