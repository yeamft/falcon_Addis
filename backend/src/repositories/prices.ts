import { and, asc, eq } from "drizzle-orm";
import { db } from "../db/client";
import { placePrices } from "../db/schema";
import type { PlacePrice, PriceSource, PriceVerificationStatus } from "../types";
import { toPrice } from "./mappers";

/** Fields a client may set on a price; everything else is server-managed. */
export type PlacePriceInput = Pick<
  PlacePrice,
  "label" | "pricingType" | "currency" | "minPrice" | "maxPrice" | "unit" | "audience" | "isOptional"
> &
  Partial<Pick<PlacePrice, "weekendMinPrice" | "weekendMaxPrice" | "groupSize" | "notes">>;

export interface PriceProvenance {
  source: PriceSource;
  verificationStatus: PriceVerificationStatus;
  updatedBy: string;
}

/** Verified edits restart the freshness clock; others leave it alone. */
const provenanceFields = (p: PriceProvenance) => ({
  source: p.source,
  verificationStatus: p.verificationStatus,
  updatedBy: p.updatedBy,
  ...(p.verificationStatus === "verified" ? { lastVerifiedAt: new Date() } : {}),
});

export const pricesRepo = {
  async listByPlace(placeId: string) {
    const rows = await db()
      .select()
      .from(placePrices)
      .where(eq(placePrices.placeId, placeId))
      .orderBy(asc(placePrices.createdAt));
    return rows.map(toPrice);
  },

  async findById(placeId: string, priceId: string) {
    const [row] = await db()
      .select()
      .from(placePrices)
      .where(and(eq(placePrices.placeId, placeId), eq(placePrices.id, priceId)))
      .limit(1);
    return row ? toPrice(row) : null;
  },

  async create(placeId: string, input: PlacePriceInput, provenance: PriceProvenance) {
    const [row] = await db()
      .insert(placePrices)
      .values({ ...input, placeId, ...provenanceFields(provenance) })
      .returning();
    return toPrice(row);
  },

  async update(placeId: string, priceId: string, patch: Partial<PlacePriceInput>, provenance: PriceProvenance) {
    const [row] = await db()
      .update(placePrices)
      .set({ ...patch, ...provenanceFields(provenance) })
      .where(and(eq(placePrices.placeId, placeId), eq(placePrices.id, priceId)))
      .returning();
    return row ? toPrice(row) : null;
  },

  async remove(placeId: string, priceId: string) {
    const rows = await db()
      .delete(placePrices)
      .where(and(eq(placePrices.placeId, placeId), eq(placePrices.id, priceId)))
      .returning({ id: placePrices.id });
    return rows.length > 0;
  },
};
