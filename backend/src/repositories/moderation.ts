import { and, count, desc, eq, inArray } from "drizzle-orm";
import { db, type DbOrTx } from "../db/client";
import { bounties, places, reports, scoutSubmissions } from "../db/schema";
import { toBounty, toReport, toSubmission } from "./mappers";
import { notificationsRepo } from "./notifications";
import { usersRepo } from "./users";

const LIST_LIMIT = 200;

export const bountiesRepo = {
  async list(status?: (typeof bounties.$inferSelect)["status"]) {
    const rows = await db()
      .select()
      .from(bounties)
      .where(status ? eq(bounties.status, status) : undefined)
      .orderBy(desc(bounties.createdAt))
      .limit(LIST_LIMIT);
    return rows.map(toBounty);
  },

  async countByStatus(status: (typeof bounties.$inferSelect)["status"]) {
    const [row] = await db().select({ n: count() }).from(bounties).where(eq(bounties.status, status));
    return row.n;
  },

  async create(input: { placeId: string | null; title: string; reward: number; neighborhood: string }, tx: DbOrTx = db()) {
    const [row] = await tx.insert(bounties).values(input).returning();
    return toBounty(row);
  },

  /** Conditional update: only one scout can win a race to claim the same bounty. */
  async claim(id: string, scoutId: string) {
    const [row] = await db()
      .update(bounties)
      .set({ status: "claimed", claimedBy: scoutId })
      .where(and(eq(bounties.id, id), eq(bounties.status, "open")))
      .returning();
    return row ? toBounty(row) : null;
  },

  async submit(id: string, scoutId: string, note: string) {
    return db().transaction(async (tx) => {
      const [bounty] = await tx
        .update(bounties)
        .set({ status: "submitted" })
        .where(and(eq(bounties.id, id), eq(bounties.claimedBy, scoutId), eq(bounties.status, "claimed")))
        .returning();
      if (!bounty) return null;
      const [row] = await tx.insert(scoutSubmissions).values({ bountyId: id, scoutId, note }).returning();
      return toSubmission(row);
    });
  },

  /** Approves a submission, closes its bounty and pays the scout, all or nothing. */
  async approveSubmission(id: string, adminId: string) {
    return db().transaction(async (tx) => {
      const [row] = await tx
        .update(scoutSubmissions)
        .set({ status: "approved", reviewedBy: adminId, reviewedAt: new Date() })
        .where(and(eq(scoutSubmissions.id, id), eq(scoutSubmissions.status, "pending")))
        .returning();
      if (!row) return null;
      const [bounty] = await tx
        .update(bounties)
        .set({ status: "approved" })
        .where(eq(bounties.id, row.bountyId))
        .returning();
      if (bounty) await usersRepo.addScoutPoints(row.scoutId, bounty.reward, tx);
      await notificationsRepo.create(
        {
          userId: row.scoutId,
          title: "Submission approved",
          body: bounty ? `"${bounty.title}" was approved. You earned ${bounty.reward} points.` : "Your submission was approved.",
          link: "/scout",
        },
        tx,
      );
      return toSubmission(row);
    });
  },

  /** Rejects a submission; the bounty goes back to the scout so they can fix and resubmit. */
  async rejectSubmission(id: string, adminId: string, note?: string) {
    return db().transaction(async (tx) => {
      const [row] = await tx
        .update(scoutSubmissions)
        .set({ status: "rejected", reviewedBy: adminId, reviewedAt: new Date(), reviewNote: note })
        .where(and(eq(scoutSubmissions.id, id), eq(scoutSubmissions.status, "pending")))
        .returning();
      if (!row) return null;
      const [bounty] = await tx
        .update(bounties)
        .set({ status: "claimed" })
        .where(and(eq(bounties.id, row.bountyId), eq(bounties.status, "submitted")))
        .returning();
      await notificationsRepo.create(
        {
          userId: row.scoutId,
          title: "Submission needs another look",
          body: `${bounty ? `"${bounty.title}"` : "Your submission"} was not approved${note ? `: ${note}` : "."} You can submit again.`,
          link: "/scout",
        },
        tx,
      );
      return toSubmission(row);
    });
  },

  /** A scout's own submissions and the bounties they hold. */
  async forScout(scoutId: string) {
    const [submissions, claimed] = await Promise.all([
      db()
        .select()
        .from(scoutSubmissions)
        .where(eq(scoutSubmissions.scoutId, scoutId))
        .orderBy(desc(scoutSubmissions.createdAt))
        .limit(LIST_LIMIT),
      db()
        .select()
        .from(bounties)
        .where(and(eq(bounties.claimedBy, scoutId), inArray(bounties.status, ["claimed", "submitted", "approved"])))
        .orderBy(desc(bounties.updatedAt))
        .limit(LIST_LIMIT),
    ]);
    return { submissions: submissions.map(toSubmission), bounties: claimed.map(toBounty) };
  },

  /** Deletes a bounty nobody is working on (open, or claimed but not yet submitted). */
  async cancel(id: string) {
    const rows = await db()
      .delete(bounties)
      .where(and(eq(bounties.id, id), inArray(bounties.status, ["open", "claimed"])))
      .returning();
    const row = rows[0];
    if (row?.claimedBy) {
      await notificationsRepo.create({
        userId: row.claimedBy,
        title: "Bounty cancelled",
        body: `"${row.title}" was cancelled by an admin. Thanks for picking it up.`,
        link: "/scout",
      });
    }
    return row ? toBounty(row) : null;
  },

  /** Lets a scout hand back a bounty they can't finish. */
  async release(id: string, scoutId: string) {
    const [row] = await db()
      .update(bounties)
      .set({ status: "open", claimedBy: null })
      .where(and(eq(bounties.id, id), eq(bounties.claimedBy, scoutId), eq(bounties.status, "claimed")))
      .returning();
    return row ? toBounty(row) : null;
  },

  async submissions() {
    const rows = await db()
      .select()
      .from(scoutSubmissions)
      .orderBy(desc(scoutSubmissions.createdAt))
      .limit(LIST_LIMIT);
    return rows.map(toSubmission);
  },

  async pendingSubmissionCount() {
    const [row] = await db()
      .select({ n: count() })
      .from(scoutSubmissions)
      .where(eq(scoutSubmissions.status, "pending"));
    return row.n;
  },
};

export const reportsRepo = {
  /** Navigation problems get a re-verification bounty straight away, in the same transaction. */
  async create(placeId: string, reporterId: string | undefined, type: string, message: string) {
    return db().transaction(async (tx) => {
      const bountyCreated = type === "navigation";
      const [row] = await tx
        .insert(reports)
        .values({ placeId, reporterId, type, message, bountyCreated })
        .returning();
      if (bountyCreated) {
        const [place] = await tx
          .select({ name: places.name, neighborhood: places.neighborhood })
          .from(places)
          .where(eq(places.id, placeId));
        await bountiesRepo.create(
          {
            placeId,
            title: `Re-verify route to ${place?.name ?? placeId}`,
            reward: 35,
            neighborhood: place?.neighborhood ?? "Addis",
          },
          tx,
        );
      }
      return toReport(row);
    });
  },

  async listOpen() {
    const rows = await db()
      .select()
      .from(reports)
      .where(eq(reports.status, "open"))
      .orderBy(desc(reports.createdAt))
      .limit(LIST_LIMIT);
    return rows.map(toReport);
  },

  async countOpen() {
    const [row] = await db().select({ n: count() }).from(reports).where(eq(reports.status, "open"));
    return row.n;
  },

  /** Resolves an open report and thanks whoever sent it. */
  async resolve(id: string, adminId: string) {
    return db().transaction(async (tx) => {
      const [row] = await tx
        .update(reports)
        .set({ status: "resolved", resolvedAt: new Date(), resolvedBy: adminId })
        .where(and(eq(reports.id, id), eq(reports.status, "open")))
        .returning();
      if (!row) {
        // Resolving twice is not an error: return the report as it is.
        const [existing] = await tx.select().from(reports).where(eq(reports.id, id)).limit(1);
        return existing ? toReport(existing) : null;
      }
      if (row.reporterId) {
        await notificationsRepo.create(
          {
            userId: row.reporterId,
            title: "Thanks for your report",
            body: `The ${row.type} issue you reported has been resolved.`,
            link: `/places/${row.placeId}`,
          },
          tx,
        );
      }
      return toReport(row);
    });
  },

  /** Creates a scout bounty to re-check the reported place, at most once per report. */
  async createBounty(id: string) {
    return db().transaction(async (tx) => {
      const [report] = await tx.select().from(reports).where(eq(reports.id, id)).for("update").limit(1);
      if (!report) return null;
      if (report.bountyCreated) return toReport(report);
      const [place] = await tx
        .select({ name: places.name, neighborhood: places.neighborhood })
        .from(places)
        .where(eq(places.id, report.placeId));
      await bountiesRepo.create(
        {
          placeId: report.placeId,
          title: `Re-verify ${place?.name ?? report.placeId}: ${report.type}`,
          reward: 45,
          neighborhood: place?.neighborhood ?? "Addis",
        },
        tx,
      );
      const [updated] = await tx.update(reports).set({ bountyCreated: true }).where(eq(reports.id, id)).returning();
      return toReport(updated);
    });
  },
};
