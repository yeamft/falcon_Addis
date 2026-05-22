import { createClient } from "@supabase/supabase-js";
import { env, isSupabaseConfigured } from "../config/env";

export const supabaseAdmin = isSupabaseConfigured()
  ? createClient(env.SUPABASE_URL!, env.SUPABASE_SERVICE_ROLE_KEY!)
  : null;

if (env.SUPABASE_URL && !isSupabaseConfigured()) {
  console.warn(
    "Supabase URL is set but SUPABASE_SERVICE_ROLE_KEY is missing or still a placeholder — using in-memory demo data. " +
      "Get the service_role key from Supabase → Project Settings → API, or clear SUPABASE_URL for local-only mode.",
  );
}
