import dotenv from "dotenv";

dotenv.config();

const PLACEHOLDER_KEY_PATTERNS = [
  /^your[-_]?service[-_]?role/i,
  /^replace[-_]?with/i,
  /^changeme$/i,
  /^xxx+$/i,
];

function isPlaceholderSecret(value: string | undefined): boolean {
  if (!value?.trim()) return true;
  const trimmed = value.trim();
  if (trimmed.length < 30) return true;
  return PLACEHOLDER_KEY_PATTERNS.some((re) => re.test(trimmed));
}

export const env = {
  NODE_ENV: process.env.NODE_ENV ?? "development",
  PORT: Number(process.env.API_PORT ?? 4000),
  JWT_SECRET: process.env.JWT_SECRET ?? "change-me-in-production",
  SUPABASE_URL: process.env.SUPABASE_URL?.trim(),
  SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY?.trim(),
};

/** True only when URL and service-role key look real (not .env.example placeholders). */
export function isSupabaseConfigured(): boolean {
  const url = env.SUPABASE_URL;
  const key = env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return false;
  if (!url.includes("supabase.co")) return false;
  if (isPlaceholderSecret(key)) return false;
  return true;
}

export function assertCriticalEnv() {
  if (env.NODE_ENV === "production" && env.JWT_SECRET === "change-me-in-production") {
    throw new Error("JWT_SECRET must be set in production");
  }
}
