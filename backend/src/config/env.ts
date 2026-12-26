import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const bool = z
  .enum(["true", "false", "1", "0", ""])
  .optional()
  .transform((v) => v === "true" || v === "1");

const schema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  /** Hosts like Render and Railway set PORT; it wins over API_PORT when present. */
  PORT: z.coerce.number().int().positive().optional(),
  API_PORT: z.coerce.number().int().positive().default(4000),
  LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"]).optional(),

  /**
   * Postgres connection string (Supabase: Project Settings → Database → Connection string;
   * use the pooler URL on port 6543 for serverless or many instances). Empty = embedded
   * PGlite database for local development.
   */
  DATABASE_URL: z.string().trim().optional(),
  /** Where the embedded dev database lives. "memory" = fresh database on every start. */
  PGLITE_DIR: z.string().default(".pglite"),
  /** Connections per API instance. Keep instances × pool under the database's limit. */
  DB_POOL_MAX: z.coerce.number().int().positive().default(10),
  /**
   * Run pending migrations on startup (safe to repeat). On unless set to "false", e.g. when a
   * deploy step runs `npm run db:migrate` instead.
   */
  MIGRATE_ON_START: z.enum(["true", "false", "1", "0", ""]).optional(),
  /** Insert demo accounts and places when the database is empty. Never in production. */
  SEED_DEMO: bool,
  /**
   * Load the Addis Ababa catalog (curated places, events, Overture places, photos) on start.
   * Safe in production and on every start: it only adds what's missing. No demo accounts.
   */
  SEED_CATALOG: bool,
  /** First admin for a new production database: created on start if no user has this email. */
  ADMIN_EMAIL: z.string().trim().toLowerCase().default(""),
  ADMIN_PASSWORD: z.string().default(""),

  JWT_SECRET: z.string().default("dev-only-secret-change-me-dev-only-secret"),
  JWT_EXPIRES_IN: z.string().default("7d"),
  /** Comma-separated browser origins allowed to call the API. Empty = any (development only). */
  CORS_ORIGINS: z.string().default(""),
  /** Set when behind a proxy/load balancer, so rate limits see the client IP. */
  TRUST_PROXY: z.string().default(""),
  /**
   * Token of the Telegram bot whose Mini App opens this app (from @BotFather). Needed for
   * "Sign in with Telegram"; without it that endpoint answers 503.
   */
  TELEGRAM_BOT_TOKEN: z.string().trim().default(""),
  /**
   * Runs the Telegram bot in this process: "polling" for local development (no public URL
   * needed), "webhook" in production (needs PUBLIC_URL and TELEGRAM_WEBHOOK_SECRET), "off".
   */
  TELEGRAM_BOT_MODE: z.enum(["off", "polling", "webhook"]).default("off"),
  /** Random string Telegram sends with every webhook call, so others can't post updates. */
  TELEGRAM_WEBHOOK_SECRET: z.string().trim().default(""),
  /** The Mini App's short name from @BotFather (/newapp), for t.me links that open it. */
  TELEGRAM_APP_NAME: z.string().trim().default(""),
  /** Public https address of the web app, for "Open" buttons when there's no Mini App yet. */
  APP_URL: z
    .string()
    .trim()
    .default("")
    .transform((v) => v.replace(/\/$/, "")),
  /**
   * Supabase Storage for uploaded images (Supabase → Project Settings → API). With both set,
   * uploads go to a public bucket and survive redeploys; without, they go to UPLOAD_DIR.
   */
  SUPABASE_URL: z
    .string()
    .trim()
    .default("")
    .transform((v) => v.replace(/\/$/, "")),
  /** The service_role / secret key. Server-only: never put it in the frontend. */
  SUPABASE_SERVICE_ROLE_KEY: z.string().trim().default(""),
  SUPABASE_STORAGE_BUCKET: z.string().trim().default("uploads"),
  /** Where uploaded images are stored. Use shared storage when running several instances. */
  UPLOAD_DIR: z.string().default("uploads"),
  /**
   * Outgoing email (password reset codes) over SMTP: Gmail with an app password, Brevo,
   * Resend, Mailgun… Without SMTP_HOST, codes are printed to the server log instead (not in
   * production, where "forgot password" answers 503 until this is set).
   */
  SMTP_HOST: z.string().trim().default(""),
  SMTP_PORT: z.coerce.number().int().positive().default(587),
  /** "true" for port 465 (TLS from the start); 587 upgrades with STARTTLS. */
  SMTP_SECURE: bool,
  SMTP_USER: z.string().trim().default(""),
  SMTP_PASS: z.string().default(""),
  /** Sender, e.g. "የት? <no-reply@example.com>". Defaults to SMTP_USER. */
  MAIL_FROM: z.string().trim().default(""),
  /**
   * Web push (notifications on people's devices). Create the pair once with
   * `npx web-push generate-vapid-keys` and keep it: new keys end every existing subscription.
   * Without both keys push is off; notifications still show inside the app.
   */
  VAPID_PUBLIC_KEY: z.string().trim().default(""),
  VAPID_PRIVATE_KEY: z.string().trim().default(""),
  /** Contact for push services: "mailto:…" or an https URL. Defaults to APP_URL or PUBLIC_URL. */
  VAPID_SUBJECT: z.string().trim().default(""),
  /** Public base URL of this API (e.g. https://api.example.com), used in image links. */
  PUBLIC_URL: z
    .string()
    .trim()
    .default("")
    .transform((v) => v.replace(/\/$/, "")),
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  console.error("Invalid environment:", parsed.error.flatten().fieldErrors);
  process.exit(1);
}
const raw = parsed.data;

export const env = {
  ...raw,
  isProduction: raw.NODE_ENV === "production",
  isTest: raw.NODE_ENV === "test",
  usePglite: !raw.DATABASE_URL,
  // Browsers send the origin without a trailing slash, so "https://x.app/" must still match.
  corsOrigins: raw.CORS_ORIGINS.split(",")
    .map((o) => o.trim().replace(/\/+$/, ""))
    .filter(Boolean),
  port: raw.PORT ?? raw.API_PORT,
  migrateOnStart: raw.MIGRATE_ON_START !== "false" && raw.MIGRATE_ON_START !== "0",
  seedDemo: raw.NODE_ENV !== "production" && (raw.SEED_DEMO || !raw.DATABASE_URL),
};

/** Refuses to start production with settings that are only safe on a laptop. */
export function assertProductionConfig() {
  if (!env.isProduction) return;
  const problems: string[] = [];
  if (!env.DATABASE_URL) problems.push("DATABASE_URL is required");
  if (env.JWT_SECRET.length < 32 || env.JWT_SECRET.startsWith("dev-only"))
    problems.push("JWT_SECRET must be a random string of at least 32 characters");
  if (env.corsOrigins.length === 0) problems.push("CORS_ORIGINS must list the frontend origin(s)");
  if (env.ADMIN_EMAIL && env.ADMIN_PASSWORD.length < 12) problems.push("ADMIN_PASSWORD must be at least 12 characters");
  if (problems.length) throw new Error(`Unsafe production config:\n- ${problems.join("\n- ")}`);
}
