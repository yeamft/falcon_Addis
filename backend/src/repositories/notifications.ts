import { and, count, desc, eq, gt, inArray, isNull, lt, or } from "drizzle-orm";
import { db, type DbOrTx } from "../db/client";
import { notifications } from "../db/schema";
import { type Cursor, toPage } from "../lib/pagination";
import { toNotification } from "./mappers";

export interface NotificationInput {
  userId: string;
  title: string;
  body: string;
  link?: string;
}

export const notificationsRepo = {
  /** Pass the caller's transaction so the notification is sent only if the change commits. */
  async create(input: NotificationInput | NotificationInput[], tx: DbOrTx = db()) {
    const rows = Array.isArray(input) ? input : [input];
    if (rows.length) await tx.insert(notifications).values(rows);
  },

  async list(userId: string, page: { limit: number; cursor: Cursor | null }) {
    const { limit, cursor } = page;
    const rows = await db()
      .select()
      .from(notifications)
      .where(
        and(
          eq(notifications.userId, userId),
          cursor
            ? or(
                lt(notifications.createdAt, cursor.createdAt),
                and(eq(notifications.createdAt, cursor.createdAt), lt(notifications.id, cursor.id)),
              )
            : undefined,
        ),
      )
      .orderBy(desc(notifications.createdAt), desc(notifications.id))
      .limit(limit + 1);
    return toPage(rows, limit, toNotification);
  },

  /**
   * Takes notifications waiting for push delivery, marking them so no other API instance sends
   * them too. Read ones and ones older than `since` are left out: late news isn't worth a buzz.
   */
  async claimForPush(since: Date, limit = 100) {
    const waiting = db()
      .select({ id: notifications.id })
      .from(notifications)
      .where(and(isNull(notifications.pushedAt), isNull(notifications.readAt), gt(notifications.createdAt, since)))
      .orderBy(notifications.createdAt)
      .limit(limit)
      .for("update", { skipLocked: true });
    return db()
      .update(notifications)
      .set({ pushedAt: new Date() })
      .where(inArray(notifications.id, waiting))
      .returning();
  },

  async unreadCount(userId: string) {
    const [row] = await db()
      .select({ n: count() })
      .from(notifications)
      .where(and(eq(notifications.userId, userId), isNull(notifications.readAt)));
    return row.n;
  },

  async markRead(userId: string, id: string) {
    const [row] = await db()
      .update(notifications)
      .set({ readAt: new Date() })
      .where(and(eq(notifications.id, id), eq(notifications.userId, userId)))
      .returning();
    return row ? toNotification(row) : null;
  },

  async markAllRead(userId: string) {
    const rows = await db()
      .update(notifications)
      .set({ readAt: new Date() })
      .where(and(eq(notifications.userId, userId), isNull(notifications.readAt)))
      .returning({ id: notifications.id });
    return rows.length;
  },

  async delete(userId: string, id: string) {
    const rows = await db()
      .delete(notifications)
      .where(and(eq(notifications.id, id), eq(notifications.userId, userId)))
      .returning({ id: notifications.id });
    return rows.length > 0;
  },
};
