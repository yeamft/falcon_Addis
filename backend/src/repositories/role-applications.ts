import { and, desc, eq } from "drizzle-orm";
import { db } from "../db/client";
import { roleApplications } from "../db/schema";
import { conflict } from "../lib/errors";
import type { OrgType } from "../types";
import { toApplication } from "./mappers";
import { notificationsRepo } from "./notifications";
import { organizationsRepo } from "./organizations";
import { usersRepo } from "./users";

export const roleApplicationsRepo = {
  async listPending() {
    const rows = await db()
      .select()
      .from(roleApplications)
      .where(eq(roleApplications.status, "pending"))
      .orderBy(desc(roleApplications.createdAt))
      .limit(200);
    return rows.map(toApplication);
  },

  async findPendingByEmail(email: string) {
    const [row] = await db()
      .select({ id: roleApplications.id })
      .from(roleApplications)
      .where(and(eq(roleApplications.email, email.toLowerCase()), eq(roleApplications.status, "pending")))
      .limit(1);
    return row ?? null;
  },

  async create(input: {
    name: string;
    email: string;
    passwordHash: string;
    requestedRole: OrgType;
    organizationName: string;
    phone?: string;
    neighborhood?: string;
    notes?: string;
  }) {
    const [row] = await db()
      .insert(roleApplications)
      .values({ ...input, email: input.email.toLowerCase() })
      .returning();
    return toApplication(row);
  },

  /**
   * Approving creates the account, its organization (the new tenant) and the owner
   * membership — all or nothing.
   */
  async approve(id: string, adminId: string) {
    return db().transaction(async (tx) => {
      const [application] = await tx
        .select()
        .from(roleApplications)
        .where(and(eq(roleApplications.id, id), eq(roleApplications.status, "pending")))
        .for("update")
        .limit(1);
      if (!application) return null;

      if (await usersRepo.findByEmail(application.email, tx)) {
        throw conflict("Email already registered");
      }

      const user = await usersRepo.create(
        {
          name: application.name,
          email: application.email,
          passwordHash: application.passwordHash,
          role: application.requestedRole,
          neighborhood: application.neighborhood ?? undefined,
          phone: application.phone ?? undefined,
        },
        tx,
      );
      const organization = await organizationsRepo.create(
        {
          name: application.organizationName,
          type: application.requestedRole,
          phone: application.phone ?? undefined,
          neighborhood: application.neighborhood ?? undefined,
          ownerId: user.id,
        },
        tx,
      );
      const [updated] = await tx
        .update(roleApplications)
        .set({ status: "approved", reviewedAt: new Date(), reviewedBy: adminId })
        .where(eq(roleApplications.id, id))
        .returning();
      await organizationsRepo.audit(
        { actorId: adminId, organizationId: organization.id, action: "organization.created", entityType: "organization", entityId: organization.id },
        tx,
      );
      await notificationsRepo.create(
        {
          userId: user.id,
          title: "Welcome aboard",
          body: `${organization.name} is approved. Add your first listing from your dashboard.`,
          link: application.requestedRole === "business" ? "/business" : "/organizer",
        },
        tx,
      );
      return { application: toApplication(updated), user, organization };
    });
  },

  async reject(id: string, adminId: string) {
    const [row] = await db()
      .update(roleApplications)
      .set({ status: "rejected", reviewedAt: new Date(), reviewedBy: adminId })
      .where(and(eq(roleApplications.id, id), eq(roleApplications.status, "pending")))
      .returning();
    return row ? toApplication(row) : null;
  },
};
