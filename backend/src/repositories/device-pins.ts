import { and, eq, sql } from "drizzle-orm";
import { db } from "../db/client";
import { devicePins } from "../db/schema";

export const devicePinsRepo = {
  async create(input: { userId: string; secretHash: string; pinHash: string; tokenVersion: number; label?: string }) {
    const [row] = await db().insert(devicePins).values(input).returning({ id: devicePins.id });
    return row.id;
  },

  async find(id: string) {
    const [row] = await db().select().from(devicePins).where(eq(devicePins.id, id)).limit(1);
    return row ?? null;
  },

  /** Counts a wrong PIN and returns how many there have been in a row. */
  async recordFailure(id: string) {
    const [row] = await db()
      .update(devicePins)
      .set({ failedAttempts: sql`${devicePins.failedAttempts} + 1` })
      .where(eq(devicePins.id, id))
      .returning({ failedAttempts: devicePins.failedAttempts });
    return row?.failedAttempts ?? 0;
  },

  async recordSuccess(id: string) {
    await db().update(devicePins).set({ failedAttempts: 0, lastUsedAt: new Date() }).where(eq(devicePins.id, id));
  },

  async delete(id: string, userId?: string) {
    const rows = await db()
      .delete(devicePins)
      .where(userId ? and(eq(devicePins.id, id), eq(devicePins.userId, userId)) : eq(devicePins.id, id))
      .returning({ id: devicePins.id });
    return rows.length > 0;
  },
};
