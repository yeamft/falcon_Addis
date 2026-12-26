import { and, eq, inArray } from "drizzle-orm";
import { db } from "../db/client";
import { pushSubscriptions } from "../db/schema";

export interface PushSubscriptionInput {
  endpoint: string;
  p256dh: string;
  auth: string;
}

export const pushSubscriptionsRepo = {
  /** A browser belongs to whoever subscribed on it last. */
  async save(userId: string, input: PushSubscriptionInput) {
    await db()
      .insert(pushSubscriptions)
      .values({ userId, ...input })
      .onConflictDoUpdate({
        target: pushSubscriptions.endpoint,
        set: { userId, p256dh: input.p256dh, auth: input.auth, updatedAt: new Date() },
      });
  },

  async remove(userId: string, endpoint: string) {
    await db()
      .delete(pushSubscriptions)
      .where(and(eq(pushSubscriptions.userId, userId), eq(pushSubscriptions.endpoint, endpoint)));
  },

  /** For browsers the push service says are gone. */
  async forget(id: string) {
    await db().delete(pushSubscriptions).where(eq(pushSubscriptions.id, id));
  },

  async forUsers(userIds: string[]) {
    if (!userIds.length) return [];
    return db().select().from(pushSubscriptions).where(inArray(pushSubscriptions.userId, userIds));
  },
};
