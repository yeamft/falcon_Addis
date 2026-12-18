/**
 * `npm run data:photos`: finds real, freely licensed photos for the imported Addis Ababa places
 * on Wikimedia Commons and saves them, with author and licence, to src/db/data/place-photos.json.
 * The server gives each matched place its photo on the next local start (see seed-photos.ts).
 *
 * A photo is used only when it was taken within 250 m of the place AND its file name contains
 * the place's distinctive name words ("Taitu" for "Taitu Hotel"), so a church never gets a
 * stranger's photo. Places without a match keep no photo; the app shows a category card.
 *
 * Needs data/overture-addis.json (npm run data:overture). Takes a few minutes: Commons is
 * queried area by area, politely, rather than once per place.
 */
import { setDefaultResultOrder } from "node:dns";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { OVERTURE_FILE, type OvertureFile } from "./seed-overture";
import { PHOTOS_FILE, type PhotosFile, type PlacePhoto } from "./seed-photos";

const API = "https://commons.wikimedia.org/w/api.php";
const USER_AGENT = "addis-places-photo-matcher/1.0 (open-data import script)";
const AREA = { south: 8.86, north: 9.1, west: 38.66, east: 38.9 };
const STEP = 0.025; // ≈2.8 km between query centres; each query covers 2 km around its centre
const MAX_DISTANCE_KM = 0.25;

/** Words that don't identify a particular place. */
const GENERIC = new Set(
  (
    "hotel hotels restaurant restaurants cafe coffee house bar lounge club grill pizza burger burgers " +
    "addis ababa abeba ethiopia ethiopian international center centre resort park museum spa plc " +
    "church cathedral mosque saint kidus mariam medhane alem giorgis selassie michael gabriel " +
    "and the new old city town building street road square view photo image from with " +
    "national african africa international union conference development commission avenue " +
    "floor inside interior front entrance gate night panorama vista desde"
  ).split(" "),
);

// Some networks have no working IPv6 route; Node would otherwise try it first and fail.
setDefaultResultOrder("ipv4first");

/** Photos found so far, so an interrupted run picks up where it stopped. */
const CACHE_FILE = path.join(tmpdir(), "addis-commons-geosearch.json");

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function commons(params: Record<string, string | number>): Promise<any> {
  const url = `${API}?${new URLSearchParams({ ...Object.fromEntries(Object.entries(params).map(([k, v]) => [k, String(v)])), format: "json" })}`;
  for (let attempt = 0; attempt < 8; attempt++) {
    try {
      const res = await fetch(url, { headers: { "User-Agent": USER_AGENT } });
      if (res.status === 429 || res.status >= 500) {
        const wait = Number(res.headers.get("retry-after")) || 10 * (attempt + 1);
        console.log(`Commons busy (${res.status}), waiting ${wait}s`);
        await sleep(wait * 1000);
        continue;
      }
      if (!res.ok) throw new Error(`Commons: HTTP ${res.status}`);
      return await res.json();
    } catch (err) {
      if (attempt === 7) throw err;
      console.log(`Network error (${(err as Error).message}), retrying`);
      await sleep(15_000);
    }
  }
  throw new Error("Commons: gave up after retries");
}

const words = (s: string) =>
  (s.normalize("NFKD").toLowerCase().match(/[a-z]{4,}/g) ?? []).filter((w) => !GENERIC.has(w));

const km = (aLat: number, aLng: number, bLat: number, bLng: number) =>
  Math.hypot((aLat - bLat) * 111, (aLng - bLng) * 110);

const stripHtml = (s: string) => s.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();

interface CommonsFile {
  pageid: number;
  title: string;
  lat: number;
  lng: number;
}

async function main() {
  if (!existsSync(OVERTURE_FILE)) throw new Error("Run `npm run data:overture` first");
  const places = (JSON.parse(readFileSync(OVERTURE_FILE, "utf8")) as OvertureFile).places;

  // 1. Every geotagged photo in the area, a 2 km circle at a time.
  const cache: { done: string[]; files: CommonsFile[] } = existsSync(CACHE_FILE)
    ? JSON.parse(readFileSync(CACHE_FILE, "utf8"))
    : { done: [], files: [] };
  const done = new Set(cache.done);
  const files = new Map<number, CommonsFile>(cache.files.map((f) => [f.pageid, f]));
  for (let lat = AREA.south; lat <= AREA.north; lat += STEP) {
    for (let lng = AREA.west; lng <= AREA.east; lng += STEP) {
      const cell = `${lat.toFixed(4)}|${lng.toFixed(4)}`;
      if (done.has(cell)) continue;
      const d = await commons({
        action: "query",
        list: "geosearch",
        gsnamespace: 6,
        gscoord: `${lat.toFixed(4)}|${lng.toFixed(4)}`,
        gsradius: 2000,
        gslimit: 500,
      });
      for (const g of d.query?.geosearch ?? []) {
        if (/\.(jpe?g|png|webp)$/i.test(g.title)) files.set(g.pageid, { pageid: g.pageid, title: g.title, lat: g.lat, lng: g.lon });
      }
      done.add(cell);
      writeFileSync(CACHE_FILE, JSON.stringify({ done: [...done], files: [...files.values()] }));
      await sleep(1200);
    }
    console.log(`…row ${lat.toFixed(3)}: ${files.size} photos so far`);
  }
  console.log(`${files.size} geotagged photos in Addis Ababa`);

  // 2. Match: near the place, and named after it.
  const all = [...files.values()];
  const matches = new Map<string, CommonsFile>();
  for (const p of places) {
    const key = words(p.name);
    if (key.length === 0 || (key.length === 1 && key[0].length < 5)) continue;
    // Two distinctive words when the name has them; a single word must be long and specific.
    const need = key.slice(0, 2);
    if (need.length === 1 && need[0].length < 6) continue;
    let best: CommonsFile | undefined;
    let bestKm = MAX_DISTANCE_KM;
    for (const f of all) {
      // A photo of a street isn't a photo of a hotel named after it ("Churchill Avenue").
      const street = /\b(avenue|street|road)\b/i;
      if (street.test(f.title) && !street.test(p.name)) continue;
      // Photos taken *from* a place show the view, not the place.
      if (/\b(view|vista)\b.*\b(from|desde)\b/i.test(f.title)) continue;
      // Whole words only: "national" must not match "international".
      const titleWords = new Set(words(f.title.replace(/^File:/, "")));
      if (!need.every((w) => titleWords.has(w))) continue;
      const d = km(p.latitude, p.longitude, f.lat, f.lng);
      if (d < bestKm) [best, bestKm] = [f, d];
    }
    if (best) matches.set(p.id, best);
  }
  console.log(`${matches.size} places matched to a photo`);

  // 3. Image URLs, authors and licences, 50 files at a time.
  const info = new Map<number, Omit<PlacePhoto, "placeId">>();
  const ids = [...new Set([...matches.values()].map((f) => f.pageid))];
  for (let i = 0; i < ids.length; i += 50) {
    const d = await commons({
      action: "query",
      pageids: ids.slice(i, i + 50).join("|"),
      prop: "imageinfo",
      iiprop: "url|extmetadata",
      iiurlwidth: 1280,
    });
    for (const page of Object.values<any>(d.query?.pages ?? {})) {
      const ii = page.imageinfo?.[0];
      const meta = ii?.extmetadata ?? {};
      const license = meta.LicenseShortName?.value as string | undefined;
      // Only licences that allow reuse with credit.
      if (!ii || !license || !/^(CC0|CC BY|CC-BY|Public domain|PD|FAL|GFDL)/i.test(license)) continue;
      info.set(page.pageid, {
        src: ii.thumburl ?? ii.url,
        page: ii.descriptionurl,
        author: stripHtml(String(meta.Artist?.value ?? "Unknown author")).slice(0, 120),
        license,
      });
    }
    await sleep(1200);
  }

  const photos: PlacePhoto[] = [];
  for (const [placeId, f] of matches) {
    const i = info.get(f.pageid);
    if (i) photos.push({ placeId, ...i });
  }
  photos.sort((a, b) => a.placeId.localeCompare(b.placeId));
  const out: PhotosFile = { fetchedAt: new Date().toISOString(), source: "Wikimedia Commons", photos };
  writeFileSync(PHOTOS_FILE, `${JSON.stringify(out, null, 1)}\n`);
  console.log(`Saved ${photos.length} photos to ${path.relative(process.cwd(), PHOTOS_FILE)}`);
}

await main();
