/**
 * Adds the Overture Maps places saved by `npm run data:overture` (src/db/data/overture-addis.json)
 * to the database. Runs on every local start and with `npm run db:seed`.
 *
 * Only places not yet imported are added (matched on Overture's id), so edits made in the app
 * are never overwritten. A place is skipped when the catalog already has one with the same
 * name within 300 m, e.g. a hand-curated listing or one a business added itself.
 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { and, eq, isNotNull } from "drizzle-orm";
import { logger } from "../lib/logger";
import type { Database } from "./client";
import * as s from "./schema";

export const OVERTURE_FILE = path.resolve(import.meta.dirname, "data/overture-addis.json");
const SOURCE = "overture";

export interface OverturePlace {
  id: string;
  /** Overture's GERS id, stable across releases. */
  sourceId: string;
  name: string;
  category: string;
  neighborhood: string;
  latitude: number;
  longitude: number;
  description: string;
  tags: string[];
  address?: string;
  phone?: string;
  website?: string;
  license: string;
  confidence: number;
}

export interface OvertureFile {
  release: string;
  fetchedAt: string;
  attribution: string;
  places: OverturePlace[];
}

/** Comparable form of a name, for spotting duplicates. */
export const nameKey = (name: string) => name.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");

const km = (a: { latitude: number; longitude: number }, b: { latitude: number; longitude: number }) =>
  Math.hypot((a.latitude - b.latitude) * 111, (a.longitude - b.longitude) * 110);

export async function seedOverturePlaces(db: Database) {
  if (!existsSync(OVERTURE_FILE)) return;
  const file = JSON.parse(readFileSync(OVERTURE_FILE, "utf8")) as OvertureFile;

  const imported = new Set(
    (
      await db
        .select({ sourceId: s.places.sourceId })
        .from(s.places)
        .where(and(eq(s.places.source, SOURCE), isNotNull(s.places.sourceId)))
    ).map((r) => r.sourceId),
  );
  const pending = file.places.filter((p) => !imported.has(p.sourceId));
  if (pending.length === 0) return;

  // Listings from other sources (curated, or added in the app), indexed by name.
  const others = new Map<string, { latitude: number; longitude: number }[]>();
  for (const r of await db
    .select({ name: s.places.name, latitude: s.places.latitude, longitude: s.places.longitude, source: s.places.source })
    .from(s.places)) {
    if (r.source === SOURCE || r.latitude == null || r.longitude == null) continue;
    const key = nameKey(r.name);
    others.set(key, [...(others.get(key) ?? []), { latitude: r.latitude, longitude: r.longitude }]);
  }
  const fresh = pending.filter((p) => !(others.get(nameKey(p.name)) ?? []).some((o) => km(o, p) < 0.3));

  for (let i = 0; i < fresh.length; i += 250) {
    await db
      .insert(s.places)
      .values(
        fresh.slice(i, i + 250).map((p) => ({
          id: p.id,
          name: p.name,
          category: p.category,
          kind: "place" as const,
          neighborhood: p.neighborhood,
          latitude: p.latitude,
          longitude: p.longitude,
          description: p.description,
          tags: p.tags,
          address: p.address ?? null,
          phone: p.phone ?? null,
          website: p.website ?? null,
          city: "Addis Ababa",
          country: "Ethiopia",
          source: SOURCE,
          sourceId: p.sourceId,
          sourceLicense: p.license,
        })),
      )
      .onConflictDoNothing();
  }
  logger.info(
    { added: fresh.length, alreadyListed: pending.length - fresh.length, release: file.release },
    "Imported Overture Maps places",
  );
}
