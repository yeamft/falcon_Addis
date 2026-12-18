/**
 * `npm run data:overture`: downloads the places of Addis Ababa from the latest Overture Maps
 * release (https://overturemaps.org, free and openly licensed), keeps the ones a visitor
 * would go to (food, drink, stays, sights, entertainment, parks, markets), maps them onto the
 * app's categories and saves them to src/db/data/overture-addis.json.
 *
 * The server adds the places in that file on its next local start (see seed-overture.ts).
 * Re-run this script to pick up a newer release; it needs no database.
 *
 *   npm run data:overture                # latest release
 *   npm run data:overture -- 2026-12-16.0  # a specific release
 */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { DuckDBInstance } from "@duckdb/node-api";
import { nameKey, OVERTURE_FILE, type OvertureFile, type OverturePlace } from "./seed-overture";

/** Addis Ababa, with a small margin. */
const BBOX = { west: 38.63, south: 8.83, east: 38.92, north: 9.11 };
/** Overture's own estimate that the place exists; below this most rows are stale or junk. */
const MIN_CONFIDENCE = 0.3;

/** Overture basic categories → the app's place categories. Anything else is left out. */
const CATEGORY_MAP: Record<string, string> = Object.fromEntries(
  Object.entries({
    Restaurant: "restaurant casual_eatery fast_food_restaurant food_court food_service food_and_drink food_truck_stand",
    Cafe: "coffee_shop cafe smoothie_juice_bar",
    Hotel: "hotel lodging bed_and_breakfast private_lodging",
    Resort: "resort",
    Entertainment:
      "bar lounge dance_club arts_and_entertainment music_venue movie_theater comedy_club gaming_venue amusement_park amusement_attraction theatre_venue performing_arts_venue event_venue alcoholic_beverage_venue brewery distillery stadium_arena golf_course",
    Museum: "museum art_gallery",
    Attraction:
      "historic_site monument sculpture_statue public_plaza public_fountain cultural_center christian_place_of_worship muslim_place_of_worship",
    Park: "park garden national_park nature_reserve zoo forest mountain lake",
    "Swimming pool": "swimming_pool",
    Market: "shopping_mall farmers_market department_store",
  }).flatMap(([app, list]) => list.split(" ").map((c) => [c, app])),
);

/** Names that are companies or offices filed under a venue category by mistake. */
const NOT_A_VENUE = /\b(plc|p\.l\.c|trading|import|export|consult\w*|share company|s\.c\.?|agency|agent|enterprise|solutions?|technolog\w*|construction|logistics|office|apartments?|condominiums?|condos?|real estate|residen(ce|tial)|conference|school|college|university|academy|bank|clinic|hospital|pharmacy|ministry of|bureau|authority|printing|garage)\b/i;

/**
 * Neighbourhood centres people use in Addis Ababa. Each place gets the nearest one (Overture
 * only has woreda numbers, which visitors don't use).
 */
const NEIGHBORHOODS: [string, number, number][] = [
  ["Piazza", 9.0333, 38.7525], ["Merkato", 9.03, 38.738], ["Arat Kilo", 9.033, 38.763],
  ["6 Kilo", 9.045, 38.761], ["Shiro Meda", 9.062, 38.765], ["Entoto", 9.09, 38.76],
  ["Kazanchis", 9.018, 38.767], ["Bole", 8.996, 38.788], ["Old Airport", 8.99, 38.735],
  ["Mexico", 9.01, 38.745], ["Sarbet", 8.999, 38.735], ["Lideta", 9.012, 38.736],
  ["Meskel Square", 9.0107, 38.7612], ["Stadium", 9.0136, 38.7571], ["Churchill Avenue", 9.025, 38.749],
  ["Kera", 8.996, 38.752], ["Gofa", 8.985, 38.745], ["Lafto", 8.96, 38.74], ["Saris", 8.95, 38.76],
  ["Kality", 8.91, 38.77], ["Lebu", 8.955, 38.718], ["Jemo", 8.965, 38.705], ["Ayer Tena", 8.989, 38.7],
  ["Kolfe", 9.015, 38.705], ["Asko", 9.055, 38.72], ["Gulele", 9.055, 38.745], ["Megenagna", 9.02, 38.802],
  ["CMC", 9.02, 38.835], ["Gerji", 8.995, 38.815], ["Summit", 9.005, 38.85], ["Ayat", 9.03, 38.87],
  ["Kotebe", 9.035, 38.85], ["Wesen", 9.04, 38.805], ["Hayahulet", 9.014, 38.78], ["Urael", 9.008, 38.772],
  ["Atlas", 8.997, 38.775], ["Bole Bulbula", 8.95, 38.79], ["Bole Michael", 8.98, 38.8], ["Goro", 8.975, 38.84],
  ["Wello Sefer", 9.0, 38.76], ["Tor Hailoch", 9.005, 38.72], ["Mekanisa", 8.975, 38.725], ["Betel", 9.0, 38.685],
  ["Kebena", 9.03, 38.78], ["Gurd Shola", 9.023, 38.795], ["Addisu Gebeya", 9.057, 38.75], ["Haile Garment", 8.965, 38.73],
];

function nearestNeighborhood(lat: number, lng: number): string {
  let best = "Addis Ababa";
  let bestKm = 3; // further than this from every centre: just "Addis Ababa"
  for (const [name, nLat, nLng] of NEIGHBORHOODS) {
    const km = Math.hypot((lat - nLat) * 111, (lng - nLng) * 111 * Math.cos((lat * Math.PI) / 180));
    if (km < bestKm) [best, bestKm] = [name, km];
  }
  return best;
}

const slug = (s: string) =>
  s
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);

/** "ethiopian_restaurant" → "Ethiopian restaurant". */
const humanize = (c: string) => {
  const t = c.replace(/_/g, " ");
  return t.charAt(0).toUpperCase() + t.slice(1);
};

async function latestRelease(): Promise<string> {
  const res = await fetch("https://stac.overturemaps.org/catalog.json");
  if (!res.ok) throw new Error(`Overture release catalog: HTTP ${res.status}`);
  const catalog = (await res.json()) as { latest?: string };
  if (!catalog.latest) throw new Error("Overture release catalog has no latest release");
  return catalog.latest;
}

async function main() {
  const release = process.argv[2] ?? (await latestRelease());
  console.log(`Overture release ${release}: reading Addis Ababa places…`);

  const db = await DuckDBInstance.create();
  const c = await db.connect();
  await c.run(`INSTALL httpfs; LOAD httpfs; INSTALL spatial; LOAD spatial;
    SET s3_region='us-west-2'; SET http_retries=8; SET http_retry_wait_ms=1000; SET http_timeout=120000;`);
  const result = await c.runAndReadAll(`
    SELECT id, names.primary AS name, basic_category, taxonomy.primary AS detail, confidence, operating_status,
           ST_Y(geometry) AS lat, ST_X(geometry) AS lng,
           websites[1] AS website, socials[1] AS social, phones[1] AS phone,
           addresses[1].freeform AS address, sources[1].license AS license
    FROM read_parquet('s3://overturemaps-us-west-2/release/${release}/theme=places/type=place/*', hive_partitioning=1)
    WHERE bbox.xmin BETWEEN ${BBOX.west} AND ${BBOX.east} AND bbox.ymin BETWEEN ${BBOX.south} AND ${BBOX.north}`);
  const rows = result.getRowObjectsJson() as Record<string, string | number | null>[];
  console.log(`${rows.length} places in the area`);

  const kept: OverturePlace[] = [];
  const usedIds = new Set<string>();
  for (const r of rows) {
    const name = String(r.name ?? "").trim();
    const category = CATEGORY_MAP[String(r.basic_category)];
    const confidence = Number(r.confidence ?? 0);
    if (!name || name.length < 2 || !category || confidence < MIN_CONFIDENCE) continue;
    if (r.operating_status && r.operating_status !== "open") continue;
    if (NOT_A_VENUE.test(name)) continue;

    const lat = Number(r.lat);
    const lng = Number(r.lng);
    const neighborhood = nearestNeighborhood(lat, lng);
    const detail = humanize(String(r.detail ?? r.basic_category));
    const sourceId = String(r.id);
    let id = `${slug(name) || "place"}-${sourceId.replace(/-/g, "").slice(0, 6)}`;
    while (usedIds.has(id)) id += "x";
    usedIds.add(id);

    const address = typeof r.address === "string" && r.address.trim() ? r.address.trim() : undefined;
    kept.push({
      id,
      sourceId,
      name,
      category,
      neighborhood,
      latitude: Math.round(lat * 1e7) / 1e7,
      longitude: Math.round(lng * 1e7) / 1e7,
      description: `${detail} in ${neighborhood === "Addis Ababa" ? "Addis Ababa" : `${neighborhood}, Addis Ababa`}.`,
      tags: [...new Set([String(r.basic_category).replace(/_/g, " "), String(r.detail ?? "").replace(/_/g, " ")].filter(Boolean))].slice(0, 5),
      address: address && address.length <= 240 ? address : undefined,
      phone: typeof r.phone === "string" && /^[+\d][\d\s()-]{5,}$/.test(r.phone) ? r.phone : undefined,
      website: [r.website, r.social].find((u): u is string => typeof u === "string" && /^https?:\/\/\S+$/i.test(u) && u.length <= 300),
      license: String(r.license ?? "CDLA-Permissive-2.0"),
      confidence: Math.round(confidence * 100) / 100,
    });
  }

  // The same venue listed twice (same name within 150 m): keep the more confident one.
  kept.sort((a, b) => b.confidence - a.confidence);
  const places: OverturePlace[] = [];
  for (const p of kept) {
    const dup = places.some(
      (q) =>
        nameKey(q.name) === nameKey(p.name) &&
        Math.hypot((q.latitude - p.latitude) * 111, (q.longitude - p.longitude) * 110) < 0.15,
    );
    if (!dup) places.push(p);
  }
  places.sort((a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name));

  const file: OvertureFile = {
    release,
    fetchedAt: new Date().toISOString(),
    attribution: "Places data © Overture Maps Foundation (overturemaps.org), CDLA-Permissive-2.0 and source licences per place",
    places,
  };
  mkdirSync(path.dirname(OVERTURE_FILE), { recursive: true });
  writeFileSync(OVERTURE_FILE, `${JSON.stringify(file, null, 1)}\n`);

  const byCategory = places.reduce<Record<string, number>>((m, p) => ((m[p.category] = (m[p.category] ?? 0) + 1), m), {});
  console.log(`Saved ${places.length} places to ${path.relative(process.cwd(), OVERTURE_FILE)}`, byCategory);
}

await main();
