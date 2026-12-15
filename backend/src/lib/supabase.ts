import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { env, isSupabaseConfigured } from "../config/env";

/** A Supabase request that takes longer than this fails instead of hanging the API request. */
const REQUEST_TIMEOUT_MS = 8_000;
const STARTUP_PROBE_TIMEOUT_MS = 5_000;

const fetchWithTimeout: typeof fetch = (input, init) => {
  const timeout = AbortSignal.timeout(REQUEST_TIMEOUT_MS);
  return fetch(input, {
    ...init,
    signal: init?.signal ? AbortSignal.any([init.signal, timeout]) : timeout,
  });
};

/**
 * Null means in-memory demo mode. Set to null at startup if Supabase is configured but
 * unreachable (see verifySupabaseConnection), so the API keeps working on demo data.
 */
export let supabaseAdmin: SupabaseClient | null = isSupabaseConfigured()
  ? createClient(env.SUPABASE_URL!, env.SUPABASE_SERVICE_ROLE_KEY!, {
      auth: { persistSession: false },
      global: { fetch: fetchWithTimeout },
    })
  : null;

if (env.SUPABASE_URL && !isSupabaseConfigured()) {
  console.warn(
    "Supabase URL is set but SUPABASE_SERVICE_ROLE_KEY is missing or still a placeholder — using in-memory demo data. " +
      "Get the service_role key from Supabase → Project Settings → API, or clear SUPABASE_URL for local-only mode.",
  );
}

/**
 * Checks that the Supabase project answers at all. Any HTTP response counts as reachable;
 * a network error or timeout (e.g. a paused project) switches the API to in-memory demo data.
 */
export async function verifySupabaseConnection(): Promise<void> {
  if (!supabaseAdmin) return;
  try {
    await fetch(`${env.SUPABASE_URL!.replace(/\/$/, "")}/rest/v1/`, {
      headers: { apikey: env.SUPABASE_SERVICE_ROLE_KEY! },
      signal: AbortSignal.timeout(STARTUP_PROBE_TIMEOUT_MS),
    });
    console.log("Connected to Supabase.");
  } catch (err) {
    const reason = err instanceof Error ? (err.cause instanceof Error ? err.cause.message : err.message) : String(err);
    console.warn(
      `Supabase is configured but unreachable (${reason}). Using in-memory demo data instead — ` +
        "changes will not be saved. If the project is paused, restore it in the Supabase dashboard and restart the API.",
    );
    supabaseAdmin = null;
  }
}
