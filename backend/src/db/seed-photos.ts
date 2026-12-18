/**
 * Gives places the photos found by `npm run data:photos` (src/db/data/place-photos.json), with
 * their credits. Runs on every local start and with `npm run db:seed`. Only places that still
 * have no images get one, so photos uploaded in the app are never replaced.
 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { and, eq, inArray, sql } from "drizzle-orm";
import { logger } from "../lib/logger";
import type { Database } from "./client";
import * as s from "./schema";

export const PHOTOS_FILE = path.resolve(import.meta.dirname, "data/place-photos.json");

export interface PlacePhoto {
  placeId: string;
  /** Image URL (a 1280 px rendition on upload.wikimedia.org). */
  src: string;
  /** The file's Commons page: author, licence and full-size original. */
  page: string;
  author: string;
  license: string;
}

export interface PhotosFile {
  fetchedAt: string;
  source: string;
  photos: PlacePhoto[];
}

export async function seedPlacePhotos(db: Database) {
  if (!existsSync(PHOTOS_FILE)) return;
  const { photos } = JSON.parse(readFileSync(PHOTOS_FILE, "utf8")) as PhotosFile;
  if (photos.length === 0) return;

  const withoutImages = new Set(
    (
      await db
        .select({ id: s.places.id })
        .from(s.places)
        .where(
          and(
            inArray(s.places.id, photos.map((p) => p.placeId)),
            sql`cardinality(${s.places.images}) = 0`,
          ),
        )
    ).map((r) => r.id),
  );
  const todo = photos.filter((p) => withoutImages.has(p.placeId));
  if (todo.length === 0) return;

  await db.transaction(async (tx) => {
    for (const p of todo) {
      await tx
        .update(s.places)
        .set({ images: [p.src], imageCredits: [{ author: p.author, license: p.license, page: p.page }] })
        .where(eq(s.places.id, p.placeId));
    }
  });
  logger.info({ added: todo.length }, "Added Wikimedia Commons photos to places");
}
