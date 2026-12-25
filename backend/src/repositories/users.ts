import { and, count, desc, eq, ilike, lt, or, sql } from "drizzle-orm";
import { db, type DbOrTx } from "../db/client";
import { organizationMembers, organizations, users } from "../db/schema";
import { type Cursor, toPage } from "../lib/pagination";
import type { OrganizationMembership, UserRole } from "../types";
import { toPublicUser, toUser } from "./mappers";

export const usersRepo = {
  async findByEmail(email: string, tx: DbOrTx = db()) {
    const [row] = await tx.select().from(users).where(eq(users.email, email.toLowerCase())).limit(1);
    return row ? toUser(row) : null;
  },

  async findByLoginPhone(phone: string, tx: DbOrTx = db()) {
    const [row] = await tx.select().from(users).where(eq(users.loginPhone, phone)).limit(1);
    return row ? toUser(row) : null;
  },

  /**
   * A customer account that signs in with a phone number and password. Its email is for
   * password resets. Null if the number or the email is already taken.
   */
  async createWithPhone(input: { name: string; loginPhone: string; email: string; passwordHash: string }) {
    const [row] = await db()
      .insert(users)
      .values({ ...input, email: input.email.toLowerCase(), phone: input.loginPhone, role: "customer" })
      .onConflictDoNothing()
      .returning();
    return row ? toUser(row) : null;
  },

  async findByTelegramId(telegramId: string, tx: DbOrTx = db()) {
    const [row] = await tx.select().from(users).where(eq(users.telegramId, telegramId)).limit(1);
    return row ? toUser(row) : null;
  },

  /** A customer account for someone who opened the Mini App; no email or password. */
  async createFromTelegram(input: { name: string; telegramId: string; telegramUsername?: string }) {
    const [row] = await db()
      .insert(users)
      .values({ ...input, role: "customer" })
      .onConflictDoNothing({ target: users.telegramId })
      .returning();
    // Two first launches at once: the other request created it.
    return row ? toUser(row) : usersRepo.findByTelegramId(input.telegramId);
  },

  async setTelegramUsername(id: string, telegramUsername: string | null) {
    await db().update(users).set({ telegramUsername }).where(eq(users.id, id));
  },

  async findById(id: string, tx: DbOrTx = db()) {
    const [row] = await tx.select().from(users).where(eq(users.id, id)).limit(1);
    return row ? toUser(row) : null;
  },

  /** Only what auth middleware needs, so the per-request check stays cheap. */
  async authState(id: string) {
    const [row] = await db()
      .select({ role: users.role, tokenVersion: users.tokenVersion })
      .from(users)
      .where(eq(users.id, id))
      .limit(1);
    return row ?? null;
  },

  async create(
    input: { name: string; email: string; passwordHash: string; role: UserRole; neighborhood?: string; phone?: string },
    tx: DbOrTx = db(),
  ) {
    const [row] = await tx
      .insert(users)
      .values({ ...input, email: input.email.toLowerCase() })
      .returning();
    return toUser(row);
  },

  async touchLogin(id: string) {
    await db().update(users).set({ lastLoginAt: new Date() }).where(eq(users.id, id));
  },

  /** Invalidates every token issued to the user so far. */
  async revokeTokens(id: string) {
    await db()
      .update(users)
      .set({ tokenVersion: sql`${users.tokenVersion} + 1` })
      .where(eq(users.id, id));
  },

  async updateProfile(
    id: string,
    patch: {
      name?: string;
      email?: string;
      neighborhood?: string | null;
      phone?: string | null;
      bio?: string | null;
      preferences?: Record<string, unknown>;
    },
  ) {
    const { preferences, ...rest } = patch;
    const [row] = await db()
      .update(users)
      .set({
        ...rest,
        // Merge, so a client that sends one preference doesn't erase the others.
        ...(preferences ? { preferences: sql`${users.preferences} || ${JSON.stringify(preferences)}::jsonb` } : {}),
      })
      .where(eq(users.id, id))
      .returning();
    return row ? toUser(row) : null;
  },

  /** Sets a new password and ends every other session in the same statement. */
  async setPassword(id: string, passwordHash: string) {
    const [row] = await db()
      .update(users)
      .set({ passwordHash, tokenVersion: sql`${users.tokenVersion} + 1` })
      .where(eq(users.id, id))
      .returning();
    return row ? toUser(row) : null;
  },

  async addScoutPoints(id: string, points: number, tx: DbOrTx = db()) {
    await tx
      .update(users)
      .set({ scoutPoints: sql`${users.scoutPoints} + ${points}` })
      .where(eq(users.id, id));
  },

  async setRole(id: string, role: UserRole) {
    const [row] = await db()
      .update(users)
      .set({ role })
      .where(eq(users.id, id))
      .returning();
    return row ? toUser(row) : null;
  },

  async delete(id: string) {
    const rows = await db().delete(users).where(eq(users.id, id)).returning({ id: users.id });
    return rows.length > 0;
  },

  /** Admin user directory, newest first, with optional search on name or email. */
  async list(filters: { q?: string; role?: UserRole }, page: { limit: number; cursor: Cursor | null }) {
    const term = filters.q ? `%${filters.q.replace(/[\\%_]/g, (c) => `\\${c}`)}%` : null;
    const { cursor } = page;
    const rows = await db()
      .select()
      .from(users)
      .where(
        and(
          filters.role ? eq(users.role, filters.role) : undefined,
          term ? or(ilike(users.name, term), ilike(users.email, term)) : undefined,
          cursor
            ? or(lt(users.createdAt, cursor.createdAt), and(eq(users.createdAt, cursor.createdAt), lt(users.id, cursor.id)))
            : undefined,
        ),
      )
      .orderBy(desc(users.createdAt), desc(users.id))
      .limit(page.limit + 1);
    return toPage(rows, page.limit, (r) => toPublicUser(toUser(r)));
  },

  async count() {
    const [row] = await db().select({ n: count() }).from(users);
    return row.n;
  },

  async memberships(userId: string, tx: DbOrTx = db()): Promise<OrganizationMembership[]> {
    return tx
      .select({
        organizationId: organizations.id,
        slug: organizations.slug,
        name: organizations.name,
        type: organizations.type,
        role: organizationMembers.role,
      })
      .from(organizationMembers)
      .innerJoin(organizations, eq(organizations.id, organizationMembers.organizationId))
      .where(eq(organizationMembers.userId, userId))
      .orderBy(organizations.name);
  },
};
