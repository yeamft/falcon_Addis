import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { env } from "../config/env";
import { logger } from "./logger";

export const UPLOAD_DIR = path.resolve(env.UPLOAD_DIR);

export type ImageExtension = "jpg" | "png" | "webp";
const CONTENT_TYPES: Record<ImageExtension, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

/** True when uploads go to Supabase Storage rather than this server's disk. */
export const useSupabaseStorage = Boolean(env.SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY);
if (env.isProduction && !useSupabaseStorage) {
  logger.warn("Uploads are stored on this server's disk; set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to keep them across redeploys");
}

function supabaseHeaders(extra: Record<string, string> = {}) {
  return {
    apikey: env.SUPABASE_SERVICE_ROLE_KEY,
    Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
    ...extra,
  };
}

let bucketReady: Promise<void> | null = null;

/** Creates the public bucket on first use if it doesn't exist yet. */
function ensureBucket(): Promise<void> {
  bucketReady ??= (async () => {
    const bucket = env.SUPABASE_STORAGE_BUCKET;
    const res = await fetch(`${env.SUPABASE_URL}/storage/v1/bucket/${bucket}`, { headers: supabaseHeaders() });
    if (res.ok) return;
    const created = await fetch(`${env.SUPABASE_URL}/storage/v1/bucket`, {
      method: "POST",
      headers: supabaseHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({
        id: bucket,
        name: bucket,
        public: true,
        file_size_limit: 5 * 1024 * 1024,
        allowed_mime_types: Object.values(CONTENT_TYPES),
      }),
    });
    // 409: another instance created it first.
    if (!created.ok && created.status !== 409) {
      throw new Error(`Couldn't create storage bucket "${bucket}": ${created.status} ${await created.text()}`);
    }
    logger.info({ bucket }, "Created Supabase Storage bucket");
  })().catch((err) => {
    bucketReady = null; // try again on the next upload
    throw err;
  });
  return bucketReady;
}

/**
 * Stores an image and returns its public URL. With SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY
 * set, it goes to Supabase Storage (survives redeploys and works with several instances);
 * otherwise to UPLOAD_DIR on this server, served at /uploads.
 */
export async function saveImage(
  body: Buffer,
  ext: ImageExtension,
  localOrigin: string,
): Promise<{ url: string; path: string }> {
  const now = new Date();
  const dir = `${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, "0")}`;
  const key = `${dir}/${randomUUID()}.${ext}`;

  if (useSupabaseStorage) {
    await ensureBucket();
    const bucket = env.SUPABASE_STORAGE_BUCKET;
    const res = await fetch(`${env.SUPABASE_URL}/storage/v1/object/${bucket}/${key}`, {
      method: "POST",
      headers: supabaseHeaders({
        "Content-Type": CONTENT_TYPES[ext],
        // Every upload gets a new name, so its content never changes.
        "Cache-Control": "max-age=31536000, immutable",
        "x-upsert": "false",
      }),
      body: new Uint8Array(body),
    });
    if (!res.ok) throw new Error(`Supabase Storage upload failed: ${res.status} ${await res.text()}`);
    return { url: `${env.SUPABASE_URL}/storage/v1/object/public/${bucket}/${key}`, path: key };
  }

  await mkdir(path.join(UPLOAD_DIR, dir), { recursive: true });
  await writeFile(path.join(UPLOAD_DIR, key), body);
  const relative = `/uploads/${key}`;
  return { url: `${localOrigin}${relative}`, path: relative };
}
