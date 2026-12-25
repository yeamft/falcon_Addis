import { eq, sql } from "drizzle-orm";
import { db } from "../db/client";
import { passwordResets } from "../db/schema";

export const passwordResetsRepo = {
  /** Starts a reset, replacing any code the user was sent before. */
  async replace(input: { userId: string; codeHash: string; expiresAt: Date }) {
    await db()
      .insert(passwordResets)
      .values(input)
      .onConflictDoUpdate({
        target: passwordResets.userId,
        set: { codeHash: input.codeHash, expiresAt: input.expiresAt, failedAttempts: 0, updatedAt: new Date() },
      });
  },

  async findForUser(userId: string) {
    const [row] = await db().select().from(passwordResets).where(eq(passwordResets.userId, userId)).limit(1);
    return row ?? null;
  },

  /** Counts a wrong code and returns how many there have been. */
  async recordFailure(id: string) {
    const [row] = await db()
      .update(passwordResets)
      .set({ failedAttempts: sql`${passwordResets.failedAttempts} + 1` })
      .where(eq(passwordResets.id, id))
      .returning({ failedAttempts: passwordResets.failedAttempts });
    return row?.failedAttempts ?? 0;
  },

  async deleteForUser(userId: string) {
    await db().delete(passwordResets).where(eq(passwordResets.userId, userId));
  },
};
