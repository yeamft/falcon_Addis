import { and, desc, eq, ilike, lt, or } from "drizzle-orm";
import { db } from "../db/client";
import { checkIns, placeReviews, placeViews, savedPlaces } from "../db/schema";
import { type Cursor, toPage } from "../lib/pagination";
import type { UserActivity } from "../types";
import { toCheckIn, toReview } from "./mappers";
import { placesRepo } from "./places";

const ACTIVITY_LIMIT = 100;
const RECENT_LIMIT = 30;

export const activityRepo = {
  async get(userId: string): Promise<UserActivity> {
    const [saved, reviews, visits, views] = await Promise.all([
      db()
        .select({ placeId: savedPlaces.placeId })
        .from(savedPlaces)
        .where(eq(savedPlaces.userId, userId))
        .orderBy(desc(savedPlaces.createdAt))
        .limit(500),
      db()
        .select()
        .from(placeReviews)
        .where(eq(placeReviews.userId, userId))
        .orderBy(desc(placeReviews.createdAt))
        .limit(ACTIVITY_LIMIT),
      db()
        .select()
        .from(checkIns)
        .where(eq(checkIns.userId, userId))
        .orderBy(desc(checkIns.createdAt))
        .limit(ACTIVITY_LIMIT),
      db()
        .select()
        .from(placeViews)
        .where(eq(placeViews.userId, userId))
        .orderBy(desc(placeViews.viewedAt))
        .limit(RECENT_LIMIT),
    ]);
    const savedPlaceIds = saved.map((s) => s.placeId);
    const reviewList = reviews.map(toReview);
    const checkInList = visits.map(toCheckIn);
    // Most recent first across opened places and check-ins.
    const touched = [
      ...views.map((v) => ({ placeId: v.placeId, at: v.viewedAt.getTime() })),
      ...visits.map((c) => ({ placeId: c.placeId, at: c.createdAt.getTime() })),
    ].sort((a, b) => b.at - a.at);
    const recentPlaceIds = [...new Set(touched.map((t) => t.placeId))].slice(0, RECENT_LIMIT);
    return { savedPlaceIds, recentPlaceIds, reviews: reviewList, checkIns: checkInList };
  },

  /** Saves or un-saves in one statement each, so double-clicks can't create duplicates. */
  async toggleSave(userId: string, placeId: string) {
    const removed = await db()
      .delete(savedPlaces)
      .where(and(eq(savedPlaces.userId, userId), eq(savedPlaces.placeId, placeId)))
      .returning({ placeId: savedPlaces.placeId });
    if (removed.length === 0) {
      await db().insert(savedPlaces).values({ userId, placeId }).onConflictDoNothing();
    }
    const rows = await db()
      .select({ placeId: savedPlaces.placeId })
      .from(savedPlaces)
      .where(eq(savedPlaces.userId, userId))
      .orderBy(desc(savedPlaces.createdAt))
      .limit(500);
    return { saved: removed.length === 0, savedPlaceIds: rows.map((r) => r.placeId) };
  },

  /**
   * One review per person per place: a second review replaces the first. The place's
   * rating total moves by the difference, in the same transaction.
   */
  async upsertReview(userId: string, input: { placeId: string; text: string; rating: number; author: string }) {
    return db().transaction(async (tx) => {
      const [previous] = await tx
        .select({ rating: placeReviews.rating })
        .from(placeReviews)
        .where(and(eq(placeReviews.userId, userId), eq(placeReviews.placeId, input.placeId)))
        .for("update")
        .limit(1);
      const [row] = await tx
        .insert(placeReviews)
        .values({ ...input, userId })
        .onConflictDoUpdate({
          target: [placeReviews.userId, placeReviews.placeId],
          set: { text: input.text, rating: input.rating, author: input.author, createdAt: new Date() },
        })
        .returning();
      await placesRepo.applyRatingDelta(
        input.placeId,
        input.rating - (previous?.rating ?? 0),
        previous ? 0 : 1,
        tx,
      );
      return toReview(row);
    });
  },

  async reviewsForPlace(placeId: string, limit: number) {
    return (await this.reviewPage(placeId, { limit, cursor: null })).items;
  },

  /** A place's reviews, newest first, with keyset paging. */
  async reviewPage(placeId: string, page: { limit: number; cursor: Cursor | null }) {
    const { cursor } = page;
    const rows = await db()
      .select()
      .from(placeReviews)
      .where(
        and(
          eq(placeReviews.placeId, placeId),
          cursor
            ? or(
                lt(placeReviews.createdAt, cursor.createdAt),
                and(eq(placeReviews.createdAt, cursor.createdAt), lt(placeReviews.id, cursor.id)),
              )
            : undefined,
        ),
      )
      .orderBy(desc(placeReviews.createdAt), desc(placeReviews.id))
      .limit(page.limit + 1);
    return toPage(rows, page.limit, toReview);
  },

  /** Every review, newest first, optionally searched by author, text or place id. */
  async allReviews(q: string | undefined, page: { limit: number; cursor: Cursor | null }) {
    const term = q ? `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%` : null;
    const { cursor } = page;
    const rows = await db()
      .select()
      .from(placeReviews)
      .where(
        and(
          term
            ? or(ilike(placeReviews.author, term), ilike(placeReviews.text, term), ilike(placeReviews.placeId, term))
            : undefined,
          cursor
            ? or(
                lt(placeReviews.createdAt, cursor.createdAt),
                and(eq(placeReviews.createdAt, cursor.createdAt), lt(placeReviews.id, cursor.id)),
              )
            : undefined,
        ),
      )
      .orderBy(desc(placeReviews.createdAt), desc(placeReviews.id))
      .limit(page.limit + 1);
    return toPage(rows, page.limit, toReview);
  },

  /** Moderation: removes any review and takes it out of the place's rating. */
  async deleteReviewById(id: string) {
    return db().transaction(async (tx) => {
      const [row] = await tx.delete(placeReviews).where(eq(placeReviews.id, id)).returning();
      if (!row) return null;
      await placesRepo.applyRatingDelta(row.placeId, -row.rating, -1, tx);
      return toReview(row);
    });
  },

  /** Removes the user's review of a place and takes it out of the place's rating. */
  async deleteReview(userId: string, placeId: string) {
    return db().transaction(async (tx) => {
      const [row] = await tx
        .delete(placeReviews)
        .where(and(eq(placeReviews.userId, userId), eq(placeReviews.placeId, placeId)))
        .returning();
      if (!row) return false;
      await placesRepo.applyRatingDelta(placeId, -row.rating, -1, tx);
      return true;
    });
  },

  /** Remembers that the user opened a place; one row per place, moved to the top. */
  async recordView(userId: string, placeId: string) {
    const now = new Date();
    await db()
      .insert(placeViews)
      .values({ userId, placeId, viewedAt: now })
      .onConflictDoUpdate({ target: [placeViews.userId, placeViews.placeId], set: { viewedAt: now } });
  },

  async clearRecent(userId: string) {
    await db().delete(placeViews).where(eq(placeViews.userId, userId));
  },

  async addCheckIn(userId: string, placeId: string, note?: string) {
    const [row] = await db().insert(checkIns).values({ userId, placeId, note }).returning();
    return toCheckIn(row);
  },
};
