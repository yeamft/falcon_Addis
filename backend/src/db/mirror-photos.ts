/**
 * `npm run data:mirror-photos`: copies place photos hosted on Wikimedia into our Supabase Storage
 * bucket and points the places at the copies. Wikimedia throttles bursts of hotlinked images
 * (a page of cards gets "429 Too Many Requests"), so the app shouldn't load them from there.
 *
 * Keeps each photo's credit (author, licence, Commons page), looking it up on Commons when the
 * database has none. Safe to run again: only Wikimedia URLs are copied. Needs DATABASE_URL,
 * SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.
 */
import { eq, sql } from "drizzle-orm";
import { env } from "../config/env";
import { saveImage, useSupabaseStorage, type ImageExtension } from "../lib/storage";
import type { ImageCredit } from "./schema";
import { closeDatabase, connectDatabase } from "./client";
import * as s from "./schema";

const USER_AGENT = "addis-places-photo-mirror/1.0 (one-time copy of freely licensed photos)";
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const isWikimedia = (u: string) => /^https:\/\/(upload|thumb)\.wikimedia\.org\//.test(u);

/** "File:Foo bar.jpg" from an original or thumbnail URL on Wikimedia. */
function commonsTitle(url: string): string {
  const parts = new URL(url).pathname.split("/");
  const i = parts.indexOf("thumb");
  // /wikipedia/commons/thumb/a/ab/<name>/1280px-<name>  or  /wikipedia/commons/a/ab/<name>
  const name = i >= 0 ? parts[i + 3] : parts[parts.length - 1];
  return `File:${decodeURIComponent(name).replace(/_/g, " ")}`;
}

async function fetchWithRetry(url: string, init: RequestInit = {}): Promise<Response> {
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(url, { ...init, headers: { "User-Agent": USER_AGENT, ...init.headers } });
    if (res.status !== 429 && res.status < 500) return res;
    if (attempt === 4) return res;
    await sleep(5_000 * 2 ** attempt);
  }
}

async function creditFromCommons(url: string): Promise<ImageCredit | null> {
  const title = commonsTitle(url);
  const api = new URL("https://commons.wikimedia.org/w/api.php");
  api.search = new URLSearchParams({
    action: "query",
    format: "json",
    formatversion: "2",
    prop: "imageinfo",
    iiprop: "extmetadata",
    titles: title,
  }).toString();
  const res = await fetchWithRetry(api.toString());
  if (!res.ok) return null;
  const data = (await res.json()) as {
    query?: { pages?: { imageinfo?: { extmetadata?: Record<string, { value?: string }> }[] }[] };
  };
  const meta = data.query?.pages?.[0]?.imageinfo?.[0]?.extmetadata;
  if (!meta) return null;
  const strip = (html = "") => html.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
  return {
    author: strip(meta.Artist?.value) || "Unknown",
    license: strip(meta.LicenseShortName?.value) || "See Commons page",
    page: `https://commons.wikimedia.org/wiki/${encodeURIComponent(title.replace(/ /g, "_")).replace(/%3A/, ":")}`,
  };
}

function extensionOf(contentType: string | null): ImageExtension | null {
  if (contentType?.includes("jpeg")) return "jpg";
  if (contentType?.includes("png")) return "png";
  if (contentType?.includes("webp")) return "webp";
  return null;
}

if (!useSupabaseStorage) {
  console.error("Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY first: the photos are copied into Supabase Storage.");
  process.exit(1);
}
if (!env.DATABASE_URL) {
  console.error("Set DATABASE_URL to the database whose places should be updated.");
  process.exit(1);
}

const db = await connectDatabase();
const rows = await db
  .select({ id: s.places.id, name: s.places.name, images: s.places.images, imageCredits: s.places.imageCredits })
  .from(s.places)
  .where(sql`exists (select 1 from unnest(${s.places.images}) u where u like 'https://%wikimedia.org/%')`);

console.log(`${rows.length} places have Wikimedia photos`);
let copied = 0;
let failed = 0;
for (const place of rows) {
  const images = [...place.images];
  const credits: (ImageCredit | null)[] = images.map((_, i) => place.imageCredits[i] ?? null);
  for (let i = 0; i < images.length; i++) {
    const src = images[i];
    if (!isWikimedia(src)) continue;
    try {
      credits[i] ??= await creditFromCommons(src);
      const res = await fetchWithRetry(src);
      const ext = extensionOf(res.headers.get("content-type"));
      if (!res.ok || !ext) throw new Error(`download failed: ${res.status} ${res.headers.get("content-type")}`);
      const { url } = await saveImage(Buffer.from(await res.arrayBuffer()), ext, "");
      images[i] = url;
      copied++;
      console.log(`✓ ${place.name}`);
    } catch (err) {
      failed++;
      console.log(`✗ ${place.name}: ${(err as Error).message}`);
    }
    await sleep(1_500); // be polite to Wikimedia
  }
  const fullCredits = credits.map((c) => c ?? { author: "Unknown", license: "See source", page: "" });
  await db.update(s.places).set({ images, imageCredits: fullCredits }).where(eq(s.places.id, place.id));
}
console.log(`Copied ${copied} photos${failed ? `, ${failed} failed (run again to retry)` : ""}.`);
await closeDatabase();
