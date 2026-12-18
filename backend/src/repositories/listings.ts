import { and, eq, inArray, sql } from "drizzle-orm";
import { db } from "../db/client";
import { businessListings } from "../db/schema";
import type { BusinessListing } from "../types";
import { toListing } from "./mappers";

export type ListingMetric = "views" | "navigations" | "checkIns";

export const listingsRepo = {
  async forOrganizations(organizationIds: string[] | "all") {
    const rows = await db()
      .select()
      .from(businessListings)
      .where(organizationIds === "all" ? undefined : inArray(businessListings.organizationId, organizationIds))
      .limit(500);
    return rows.map(toListing);
  },

  async find(placeId: string) {
    const [row] = await db().select().from(businessListings).where(eq(businessListings.placeId, placeId)).limit(1);
    return row ? toListing(row) : null;
  },

  async update(
    placeId: string,
    organizationIds: string[] | "all",
    patch: Partial<Pick<BusinessListing, "isOpen" | "crowd" | "powerStatus" | "wifiStatus">>,
  ) {
    const [row] = await db()
      .update(businessListings)
      .set(patch)
      .where(
        and(
          eq(businessListings.placeId, placeId),
          organizationIds === "all" ? undefined : inArray(businessListings.organizationId, organizationIds),
        ),
      )
      .returning();
    return row ? toListing(row) : null;
  },

  /** Atomic `+ 1` in the database: safe under any number of concurrent requests. */
  async increment(placeId: string, metric: ListingMetric) {
    const column = businessListings[metric];
    const [row] = await db()
      .update(businessListings)
      .set({ [metric]: sql`${column} + 1` })
      .where(eq(businessListings.placeId, placeId))
      .returning();
    return row ? toListing(row) : null;
  },
};
