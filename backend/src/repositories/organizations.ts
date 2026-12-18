import { and, count, eq, sql } from "drizzle-orm";
import { db, type DbOrTx } from "../db/client";
import { auditLog, organizationMembers, organizations, places, users } from "../db/schema";
import type { MemberRole, OrgType, OrganizationMember } from "../types";
import { toOrganization } from "./mappers";

/** Cashiers can do what viewers can, plus sell and scan tickets; editors can sell too. */
export const MEMBER_ROLE_RANK: Record<MemberRole, number> = { viewer: 0, cashier: 1, editor: 2, admin: 3, owner: 4 };

export function slugify(name: string): string {
  return (
    name
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 40) || "org"
  );
}

export const organizationsRepo = {
  async findById(id: string, tx: DbOrTx = db()) {
    const [row] = await tx.select().from(organizations).where(eq(organizations.id, id)).limit(1);
    return row ? toOrganization(row) : null;
  },

  /** Creates the organization with `ownerId` as its owner, in one transaction. */
  async create(
    input: { name: string; type: OrgType; phone?: string; neighborhood?: string; ownerId: string },
    tx: DbOrTx = db(),
  ) {
    const base = slugify(input.name);
    // Slugs are unique; add a short suffix when the plain one is taken.
    const [{ taken }] = await tx
      .select({ taken: count() })
      .from(organizations)
      .where(eq(organizations.slug, base));
    const slug = taken === 0 ? base : `${base}-${Math.random().toString(36).slice(2, 7)}`;

    const [org] = await tx
      .insert(organizations)
      .values({ slug, name: input.name, type: input.type, phone: input.phone, neighborhood: input.neighborhood })
      .returning();
    await tx
      .insert(organizationMembers)
      .values({ organizationId: org.id, userId: input.ownerId, role: "owner" });
    return toOrganization(org);
  },

  async update(id: string, patch: { name?: string; phone?: string; neighborhood?: string }) {
    const [row] = await db().update(organizations).set(patch).where(eq(organizations.id, id)).returning();
    return row ? toOrganization(row) : null;
  },

  async setSuspended(id: string, suspended: boolean) {
    const [row] = await db()
      .update(organizations)
      .set({ suspendedAt: suspended ? new Date() : null })
      .where(eq(organizations.id, id))
      .returning();
    return row ? toOrganization(row) : null;
  },

  async memberRole(organizationId: string, userId: string): Promise<MemberRole | null> {
    const [row] = await db()
      .select({ role: organizationMembers.role })
      .from(organizationMembers)
      .where(and(eq(organizationMembers.organizationId, organizationId), eq(organizationMembers.userId, userId)))
      .limit(1);
    return row?.role ?? null;
  },

  async members(organizationId: string): Promise<OrganizationMember[]> {
    const rows = await db()
      .select({
        userId: users.id,
        name: users.name,
        email: users.email,
        role: organizationMembers.role,
        joinedAt: organizationMembers.createdAt,
      })
      .from(organizationMembers)
      .innerJoin(users, eq(users.id, organizationMembers.userId))
      .where(eq(organizationMembers.organizationId, organizationId))
      .orderBy(organizationMembers.createdAt);
    return rows.map((r) => ({ ...r, email: r.email ?? undefined, joinedAt: r.joinedAt.toISOString() }));
  },

  /** Adds or changes a member's role. */
  async upsertMember(organizationId: string, userId: string, role: MemberRole) {
    await db()
      .insert(organizationMembers)
      .values({ organizationId, userId, role })
      .onConflictDoUpdate({
        target: [organizationMembers.organizationId, organizationMembers.userId],
        set: { role },
      });
  },

  async removeMember(organizationId: string, userId: string) {
    const rows = await db()
      .delete(organizationMembers)
      .where(and(eq(organizationMembers.organizationId, organizationId), eq(organizationMembers.userId, userId)))
      .returning({ userId: organizationMembers.userId });
    return rows.length > 0;
  },

  async ownerCount(organizationId: string) {
    const [row] = await db()
      .select({ n: count() })
      .from(organizationMembers)
      .where(and(eq(organizationMembers.organizationId, organizationId), eq(organizationMembers.role, "owner")));
    return row.n;
  },

  /** Every organization with its team size and listing count, newest first (admin view). */
  async listWithCounts(limit = 500) {
    const memberCount = db()
      .select({ organizationId: organizationMembers.organizationId, n: count().as("members") })
      .from(organizationMembers)
      .groupBy(organizationMembers.organizationId)
      .as("m");
    const placeCount = db()
      .select({ organizationId: places.organizationId, n: count().as("listings") })
      .from(places)
      .groupBy(places.organizationId)
      .as("p");
    const rows = await db()
      .select({ org: organizations, members: memberCount.n, listings: placeCount.n })
      .from(organizations)
      .leftJoin(memberCount, eq(memberCount.organizationId, organizations.id))
      .leftJoin(placeCount, eq(placeCount.organizationId, organizations.id))
      .orderBy(sql`${organizations.createdAt} desc`)
      .limit(limit);
    return rows.map((r) => ({ ...toOrganization(r.org), members: r.members ?? 0, listings: r.listings ?? 0 }));
  },

  async count() {
    const [row] = await db().select({ n: count() }).from(organizations);
    return row.n;
  },

  async audit(
    entry: { actorId?: string; organizationId?: string | null; action: string; entityType: string; entityId: string },
    tx: DbOrTx = db(),
  ) {
    await tx.insert(auditLog).values({ ...entry, organizationId: entry.organizationId ?? null });
  },

  async auditTrail(organizationId: string, limit = 100) {
    const rows = await db()
      .select({
        id: auditLog.id,
        action: auditLog.action,
        entityType: auditLog.entityType,
        entityId: auditLog.entityId,
        actorId: auditLog.actorId,
        actorName: users.name,
        createdAt: auditLog.createdAt,
      })
      .from(auditLog)
      .leftJoin(users, eq(users.id, auditLog.actorId))
      .where(eq(auditLog.organizationId, organizationId))
      .orderBy(sql`${auditLog.createdAt} desc`)
      .limit(limit);
    return rows.map((r) => ({ ...r, actorName: r.actorName ?? undefined, createdAt: r.createdAt.toISOString() }));
  },
};
