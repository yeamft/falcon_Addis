import bcrypt from "bcryptjs";
import { db } from "./store";
import { hashPassword, needsPasswordReset } from "./password";
import { supabaseAdmin } from "./supabase";
import type {
  AuthUser,
  Bounty,
  BusinessListing,
  CheckInRecord,
  Place,
  PlaceReviewRecord,
  ReportIssue,
  RoleApplication,
  ScoutSubmission,
  Trip,
  UserActivity,
} from "../types";

const toCamelUser = (row: any): AuthUser => ({
  id: row.id,
  name: row.name,
  email: row.email,
  passwordHash: row.password_hash,
  role: row.role,
});

const toCamelPlace = (row: any): Place => {
  const category = row.category ?? "Place";
  const kind =
    row.kind ?? (String(category).toLowerCase().includes("event") ? "event" : "place");
  const now = new Date().toISOString();
  return {
    id: row.id,
    name: row.name,
    neighborhood: row.neighborhood,
    category,
    kind,
    description: row.description ?? undefined,
    ownerId: row.owner_id ?? row.ownerId ?? undefined,
    status: row.status ?? "active",
    eventDate: row.event_date ?? row.eventDate ?? undefined,
    eventPrice: row.event_price ?? row.eventPrice ?? undefined,
    createdAt: row.created_at ?? row.createdAt ?? now,
    updatedAt: row.updated_at ?? row.updatedAt ?? now,
  };
};

const toCamelBounty = (row: any): Bounty => ({
  id: row.id,
  title: row.title,
  neighborhood: row.neighborhood,
  reward: row.reward,
  status: row.status,
  claimedBy: row.claimed_by ?? undefined,
  placeId: row.place_id ?? undefined,
});

const toCamelListing = (row: any): BusinessListing => ({
  placeId: row.place_id,
  ownerId: row.owner_id,
  isOpen: row.is_open,
  crowd: row.crowd,
  powerStatus: row.power_status,
  wifiStatus: row.wifi_status,
  views: row.views ?? 0,
  navigations: row.navigations ?? 0,
  checkIns: row.check_ins ?? 0,
});

const toCamelSubmission = (row: any): ScoutSubmission => ({
  id: row.id,
  bountyId: row.bounty_id,
  scoutId: row.scout_id,
  note: row.note,
  status: row.status,
});

export const repositories = {
  users: {
    async findByEmail(email: string) {
      const normalized = email.toLowerCase();
      if (supabaseAdmin) {
        try {
          const { data, error } = await supabaseAdmin
            .from("app_users")
            .select("*")
            .ilike("email", normalized)
            .maybeSingle();
          if (error) throw error;
          if (data) return toCamelUser(data);
        } catch (err) {
          console.warn("Supabase findByEmail failed, using in-memory store:", err);
        }
      }
      return db.users.find((u) => u.email.toLowerCase() === normalized) ?? null;
    },
    async findById(id: string) {
      if (supabaseAdmin) {
        const { data, error } = await supabaseAdmin.from("app_users").select("*").eq("id", id).maybeSingle();
        if (error) throw error;
        return data ? toCamelUser(data) : null;
      }
      return db.users.find((u) => u.id === id) ?? null;
    },
    async count() {
      if (supabaseAdmin) {
        const { count, error } = await supabaseAdmin.from("app_users").select("id", { count: "exact", head: true });
        if (error) throw error;
        return count ?? 0;
      }
      return db.users.length;
    },
    async create(input: {
      name: string;
      email: string;
      passwordHash: string;
      role: AuthUser["role"];
      neighborhood?: string;
    }) {
      if (supabaseAdmin) {
        const { data, error } = await supabaseAdmin
          .from("app_users")
          .insert({
            name: input.name,
            email: input.email,
            password_hash: input.passwordHash,
            role: input.role,
            neighborhood: input.neighborhood ?? null,
          })
          .select("*")
          .single();
        if (error) throw error;
        return toCamelUser(data);
      }
      const user: AuthUser = {
        id: `u-${Date.now()}`,
        name: input.name,
        email: input.email,
        passwordHash: input.passwordHash,
        role: input.role,
      };
      db.users.push(user);
      return user;
    },
    async ensureDemoPasswords() {
      if (!supabaseAdmin) return;
      const demos = [
        { email: "admin@addiscompass.et", password: "admin123", id: "00000000-0000-0000-0000-000000000001", name: "Admin User", role: "admin" as const },
        { email: "business@addiscompass.et", password: "business123", id: "00000000-0000-0000-0000-000000000002", name: "Business Owner", role: "business" as const },
        { email: "scout@addiscompass.et", password: "scout123", id: "00000000-0000-0000-0000-000000000003", name: "Scout User", role: "scout" as const },
        { email: "customer@addiscompass.et", password: "customer123", id: "00000000-0000-0000-0000-000000000004", name: "Abel Tadesse", role: "customer" as const },
        { email: "organizer@addiscompass.et", password: "organizer123", id: "00000000-0000-0000-0000-000000000005", name: "Event Organizer", role: "organizer" as const },
      ];
      for (const demo of demos) {
        try {
          const { data: row, error: fetchError } = await supabaseAdmin
            .from("app_users")
            .select("id, password_hash")
            .ilike("email", demo.email)
            .maybeSingle();
          if (fetchError) {
            console.warn(`ensureDemoPasswords fetch ${demo.email}:`, fetchError.message);
            continue;
          }
          const passwordHash = hashPassword(demo.password);
          if (!row) {
            const { error: insertError } = await supabaseAdmin.from("app_users").insert({
              id: demo.id,
              name: demo.name,
              email: demo.email,
              password_hash: passwordHash,
              role: demo.role,
              neighborhood: "Bole",
            });
            if (insertError) console.warn(`ensureDemoPasswords insert ${demo.email}:`, insertError.message);
            continue;
          }
          if (needsPasswordReset(row.password_hash)) {
            const { error: updateError } = await supabaseAdmin
              .from("app_users")
              .update({ password_hash: passwordHash })
              .eq("id", row.id);
            if (updateError) console.warn(`ensureDemoPasswords update ${demo.email}:`, updateError.message);
          }
        } catch (err) {
          console.warn(`ensureDemoPasswords ${demo.email}:`, err);
        }
      }
    },
  },

  roleApplications: {
    async allPending() {
      return db.roleApplications.filter((application) => application.status === "pending");
    },
    async findPendingByEmail(email: string) {
      const normalized = email.toLowerCase();
      return (
        db.roleApplications.find(
          (application) =>
            application.email.toLowerCase() === normalized && application.status === "pending",
        ) ?? null
      );
    },
    async create(input: {
      name: string;
      email: string;
      passwordHash: string;
      requestedRole: RoleApplication["requestedRole"];
      organizationName: string;
      phone?: string;
      neighborhood?: string;
      notes?: string;
    }) {
      const application: RoleApplication = {
        id: `role-app-${Date.now()}`,
        name: input.name,
        email: input.email.toLowerCase(),
        passwordHash: input.passwordHash,
        requestedRole: input.requestedRole,
        organizationName: input.organizationName,
        phone: input.phone,
        neighborhood: input.neighborhood,
        notes: input.notes,
        status: "pending",
        createdAt: new Date().toISOString(),
      };
      db.roleApplications.unshift(application);
      return application;
    },
    async approve(id: string, adminId: string) {
      const application = db.roleApplications.find((item) => item.id === id);
      if (!application || application.status !== "pending") return null;

      const existing = await repositories.users.findByEmail(application.email);
      if (existing) {
        application.status = "rejected";
        application.reviewedAt = new Date().toISOString();
        application.reviewedBy = adminId;
        throw new Error("Email already registered");
      }

      const user = await repositories.users.create({
        name: application.name,
        email: application.email,
        passwordHash: application.passwordHash,
        role: application.requestedRole,
        neighborhood: application.neighborhood,
      });

      application.status = "approved";
      application.reviewedAt = new Date().toISOString();
      application.reviewedBy = adminId;
      return { application, user };
    },
    async reject(id: string, adminId: string) {
      const application = db.roleApplications.find((item) => item.id === id);
      if (!application || application.status !== "pending") return null;
      application.status = "rejected";
      application.reviewedAt = new Date().toISOString();
      application.reviewedBy = adminId;
      return application;
    },
  },

  places: {
    async allActive() {
      const rows = await repositories.places.all();
      return rows.filter((p) => p.status === "active");
    },
    async all() {
      if (supabaseAdmin) {
        const { data, error } = await supabaseAdmin.from("places").select("*").order("name");
        if (error) throw error;
        return (data ?? []).map(toCamelPlace);
      }
      return db.places;
    },
    async listByOwner(ownerId: string) {
      return (await repositories.places.all()).filter((p) => p.ownerId === ownerId);
    },
    async listPending() {
      return (await repositories.places.all()).filter((p) => p.status === "pending");
    },
    async findById(id: string) {
      if (supabaseAdmin) {
        const { data, error } = await supabaseAdmin.from("places").select("*").eq("id", id).maybeSingle();
        if (error) throw error;
        return data ? toCamelPlace(data) : null;
      }
      return db.places.find((p) => p.id === id) ?? null;
    },
    async create(
      input: {
        id: string;
        name: string;
        neighborhood: string;
        category: string;
        kind: Place["kind"];
        description?: string;
        ownerId: string;
        status: Place["status"];
        eventDate?: string;
        eventPrice?: string;
      },
    ) {
      const t = new Date().toISOString();
      const place: Place = { ...input, createdAt: t, updatedAt: t };
      if (supabaseAdmin) {
        const { data, error } = await supabaseAdmin
          .from("places")
          .insert({
            id: place.id,
            name: place.name,
            neighborhood: place.neighborhood,
            category: place.category,
            description: place.description ?? null,
          })
          .select("*")
          .single();
        if (error) throw error;
        return toCamelPlace({ ...data, kind: place.kind, owner_id: place.ownerId, status: place.status });
      }
      db.places.unshift(place);
      return place;
    },
    async update(
      id: string,
      patch: Partial<
        Pick<Place, "name" | "neighborhood" | "category" | "description" | "eventDate" | "eventPrice" | "status">
      >,
    ) {
      if (supabaseAdmin) {
        const row: Record<string, unknown> = {};
        if (patch.name) row.name = patch.name;
        if (patch.neighborhood) row.neighborhood = patch.neighborhood;
        if (patch.category) row.category = patch.category;
        if (patch.description !== undefined) row.description = patch.description;
        const { data, error } = await supabaseAdmin.from("places").update(row).eq("id", id).select("*").maybeSingle();
        if (error) throw error;
        if (!data) return null;
        const existing = await repositories.places.findById(id);
        return toCamelPlace({ ...data, ...(existing ?? {}) });
      }
      const place = db.places.find((p) => p.id === id);
      if (!place) return null;
      Object.assign(place, patch, { updatedAt: new Date().toISOString() });
      return place;
    },
    async approve(id: string) {
      return repositories.places.update(id, { status: "active" });
    },
    async count() {
      if (supabaseAdmin) {
        const { count, error } = await supabaseAdmin.from("places").select("id", { count: "exact", head: true });
        if (error) throw error;
        return count ?? 0;
      }
      return db.places.length;
    },
  },

  reports: {
    async create(placeId: string, reporterId: string | undefined, type: string, message: string) {
      const bountyCreated = type === "navigation";
      if (supabaseAdmin) {
        const { data, error } = await supabaseAdmin
          .from("reports")
          .insert({ place_id: placeId, reporter_id: reporterId, type, message, bounty_created: bountyCreated })
          .select("*")
          .single();
        if (error) throw error;
        if (bountyCreated) {
          await supabaseAdmin.from("bounties").insert({
            title: `Re-verify route to ${placeId}`,
            neighborhood: "Addis",
            place_id: placeId,
            reward: 35,
            status: "open",
          });
        }
        return {
          id: data.id,
          placeId: data.place_id,
          type: data.type,
          message: data.message,
          createdAt: data.created_at,
          bountyCreated: data.bounty_created ?? false,
          reporterId: data.reporter_id ?? undefined,
        };
      }
      const report: ReportIssue = {
        id: `r-${Date.now()}`,
        placeId,
        type,
        message,
        createdAt: new Date().toISOString(),
        bountyCreated,
        reporterId,
      };
      db.reports.unshift(report);
      if (bountyCreated) {
        db.bounties.unshift({
          id: `b-auto-${Date.now()}`,
          title: `Re-verify route to ${placeId}`,
          neighborhood: "Addis",
          reward: 35,
          status: "open",
          placeId,
        });
      }
      return report;
    },
    async all() {
      if (supabaseAdmin) {
        const { data, error } = await supabaseAdmin.from("reports").select("*").order("created_at", { ascending: false });
        if (error) throw error;
        return data ?? [];
      }
      return db.reports.map((r) => ({ ...r, bountyCreated: r.bountyCreated ?? false }));
    },
    async count() {
      if (supabaseAdmin) {
        const { count, error } = await supabaseAdmin.from("reports").select("id", { count: "exact", head: true });
        if (error) throw error;
        return count ?? 0;
      }
      return db.reports.length;
    },
  },

  trips: {
    async forOwner(ownerId: string) {
      if (supabaseAdmin) {
        const { data, error } = await supabaseAdmin.from("trips").select("*, trip_stops(place_id)").eq("owner_id", ownerId);
        if (error) throw error;
        return (data ?? []).map((row: any): Trip => ({
          id: row.id,
          title: row.title,
          ownerId: row.owner_id,
          stopPlaceIds: (row.trip_stops ?? []).map((s: any) => s.place_id),
          createdAt: row.created_at,
        }));
      }
      return db.trips.filter((trip) => trip.ownerId === ownerId);
    },
    async create(ownerId: string, title: string, stopPlaceIds: string[]) {
      if (supabaseAdmin) {
        const { data: trip, error } = await supabaseAdmin.from("trips").insert({ owner_id: ownerId, title }).select("*").single();
        if (error) throw error;
        if (stopPlaceIds.length) {
          const rows = stopPlaceIds.map((placeId, index) => ({ trip_id: trip.id, place_id: placeId, stop_order: index }));
          const { error: stopsError } = await supabaseAdmin.from("trip_stops").insert(rows);
          if (stopsError) throw stopsError;
        }
        return { id: trip.id, title: trip.title, ownerId, stopPlaceIds, createdAt: trip.created_at };
      }
      const trip = { id: `trip-${Date.now()}`, title, ownerId, stopPlaceIds, createdAt: new Date().toISOString() };
      db.trips.unshift(trip);
      return trip;
    },
    async delete(id: string, ownerId: string) {
      if (supabaseAdmin) {
        const { error } = await supabaseAdmin.from("trips").delete().eq("id", id).eq("owner_id", ownerId);
        if (error) throw error;
        return true;
      }
      const before = db.trips.length;
      db.trips = db.trips.filter((t) => !(t.id === id && t.ownerId === ownerId));
      return db.trips.length < before;
    },
    async update(
      id: string,
      ownerId: string,
      patch: { title?: string; stopPlaceIds?: string[] },
    ): Promise<Trip | null> {
      if (supabaseAdmin) {
        const { data: existing, error: findErr } = await supabaseAdmin
          .from("trips")
          .select("id")
          .eq("id", id)
          .eq("owner_id", ownerId)
          .maybeSingle();
        if (findErr) throw findErr;
        if (!existing) return null;

        if (patch.title) {
          const { error } = await supabaseAdmin.from("trips").update({ title: patch.title }).eq("id", id);
          if (error) throw error;
        }
        if (patch.stopPlaceIds !== undefined) {
          await supabaseAdmin.from("trip_stops").delete().eq("trip_id", id);
          if (patch.stopPlaceIds.length) {
            const rows = patch.stopPlaceIds.map((placeId, index) => ({
              trip_id: id,
              place_id: placeId,
              stop_order: index,
            }));
            const { error: stopsError } = await supabaseAdmin.from("trip_stops").insert(rows);
            if (stopsError) throw stopsError;
          }
        }
        const trips = await repositories.trips.forOwner(ownerId);
        return trips.find((t) => t.id === id) ?? null;
      }
      const trip = db.trips.find((t) => t.id === id && t.ownerId === ownerId);
      if (!trip) return null;
      if (patch.title) trip.title = patch.title;
      if (patch.stopPlaceIds !== undefined) trip.stopPlaceIds = patch.stopPlaceIds;
      return trip;
    },
  },

  bounties: {
    async all() {
      if (supabaseAdmin) {
        const { data, error } = await supabaseAdmin.from("bounties").select("*").order("created_at", { ascending: false });
        if (error) throw error;
        return (data ?? []).map(toCamelBounty);
      }
      return db.bounties;
    },
    async claim(id: string, userId: string) {
      if (supabaseAdmin) {
        const { data, error } = await supabaseAdmin
          .from("bounties")
          .update({ status: "claimed", claimed_by: userId })
          .eq("id", id)
          .eq("status", "open")
          .select("*")
          .maybeSingle();
        if (error) throw error;
        return data ? toCamelBounty(data) : null;
      }
      const bounty = db.bounties.find((item) => item.id === id);
      if (!bounty || bounty.status !== "open") return null;
      bounty.status = "claimed";
      bounty.claimedBy = userId;
      return bounty;
    },
    async submit(id: string, scoutId: string, note: string) {
      if (supabaseAdmin) {
        const { data: bounty, error } = await supabaseAdmin
          .from("bounties")
          .update({ status: "submitted" })
          .eq("id", id)
          .eq("claimed_by", scoutId)
          .select("*")
          .maybeSingle();
        if (error) throw error;
        if (!bounty) return null;
        const { data, error: subError } = await supabaseAdmin
          .from("scout_submissions")
          .insert({ bounty_id: id, scout_id: scoutId, note })
          .select("*")
          .single();
        if (subError) throw subError;
        return toCamelSubmission(data);
      }
      const bounty = db.bounties.find((item) => item.id === id);
      if (!bounty || bounty.claimedBy !== scoutId) return null;
      bounty.status = "submitted";
      const submission = { id: `sub-${Date.now()}`, bountyId: id, scoutId, note, status: "pending" as const };
      db.scoutSubmissions.unshift(submission);
      return submission;
    },
    async approveSubmission(id: string, adminId: string) {
      if (supabaseAdmin) {
        const { data: submission, error } = await supabaseAdmin
          .from("scout_submissions")
          .update({ status: "approved", reviewed_by: adminId, reviewed_at: new Date().toISOString() })
          .eq("id", id)
          .select("*")
          .single();
        if (error) throw error;
        await supabaseAdmin.from("bounties").update({ status: "approved" }).eq("id", submission.bounty_id);
        return toCamelSubmission(submission);
      }
      const submission = db.scoutSubmissions.find((item) => item.id === id);
      if (!submission) return null;
      submission.status = "approved";
      const bounty = db.bounties.find((item) => item.id === submission.bountyId);
      if (bounty) bounty.status = "approved";
      return submission;
    },
  },

  submissions: {
    async all() {
      if (supabaseAdmin) {
        const { data, error } = await supabaseAdmin.from("scout_submissions").select("*").order("created_at", { ascending: false });
        if (error) throw error;
        return (data ?? []).map(toCamelSubmission);
      }
      return db.scoutSubmissions;
    },
    async pendingCount() {
      if (supabaseAdmin) {
        const { count, error } = await supabaseAdmin
          .from("scout_submissions")
          .select("id", { count: "exact", head: true })
          .eq("status", "pending");
        if (error) throw error;
        return count ?? 0;
      }
      return db.scoutSubmissions.filter((submission) => submission.status === "pending").length;
    },
  },

  businessListings: {
    async ensureForOwner(placeId: string, ownerId: string) {
      if (db.businessListings.some((l) => l.placeId === placeId)) return db.businessListings.find((l) => l.placeId === placeId)!;
      const listing: BusinessListing = {
        placeId,
        ownerId,
        isOpen: true,
        crowd: "quiet",
        powerStatus: "unknown",
        wifiStatus: "unknown",
        views: 0,
        navigations: 0,
        checkIns: 0,
      };
      db.businessListings.push(listing);
      return listing;
    },
    async forUser(userId: string, isAdmin: boolean) {
      if (supabaseAdmin) {
        let query = supabaseAdmin.from("business_listings").select("*");
        if (!isAdmin) query = query.eq("owner_id", userId);
        const { data, error } = await query;
        if (error) throw error;
        return (data ?? []).map(toCamelListing);
      }
      return isAdmin ? db.businessListings : db.businessListings.filter((listing) => listing.ownerId === userId);
    },
    async update(placeId: string, userId: string, isAdmin: boolean, patch: Partial<BusinessListing>) {
      if (supabaseAdmin) {
        const update = {
          is_open: patch.isOpen,
          crowd: patch.crowd,
          power_status: patch.powerStatus,
          wifi_status: patch.wifiStatus,
        };
        let query = supabaseAdmin.from("business_listings").update(update).eq("place_id", placeId);
        if (!isAdmin) query = query.eq("owner_id", userId);
        const { data, error } = await query.select("*").maybeSingle();
        if (error) throw error;
        return data ? toCamelListing(data) : null;
      }
      const listing = db.businessListings.find((item) => item.placeId === placeId);
      if (!listing || (!isAdmin && listing.ownerId !== userId)) return null;
      if (patch.isOpen !== undefined) listing.isOpen = patch.isOpen;
      if (patch.crowd !== undefined) listing.crowd = patch.crowd;
      if (patch.powerStatus !== undefined) listing.powerStatus = patch.powerStatus;
      if (patch.wifiStatus !== undefined) listing.wifiStatus = patch.wifiStatus;
      if (patch.views !== undefined) listing.views = patch.views;
      if (patch.navigations !== undefined) listing.navigations = patch.navigations;
      if (patch.checkIns !== undefined) listing.checkIns = patch.checkIns;
      return listing;
    },
    async increment(placeId: string, field: "views" | "navigations" | "checkIns") {
      if (supabaseAdmin) {
        const { data, error } = await supabaseAdmin
          .from("business_listings")
          .select(field)
          .eq("place_id", placeId)
          .maybeSingle();
        if (error || !data) return null;
        const current = (data as Record<string, number>)[field] ?? 0;
        const { data: updated, error: upErr } = await supabaseAdmin
          .from("business_listings")
          .update({ [field]: current + 1 })
          .eq("place_id", placeId)
          .select("*")
          .maybeSingle();
        if (upErr) throw upErr;
        return updated ? toCamelListing(updated) : null;
      }
      const listing = db.businessListings.find((l) => l.placeId === placeId);
      if (!listing) return null;
      listing[field] += 1;
      return listing;
    },
  },

  userActivity: {
    async get(userId: string): Promise<UserActivity> {
      if (supabaseAdmin) {
        try {
          const [savedRes, reviewsRes, checkInsRes] = await Promise.all([
            supabaseAdmin.from("saved_places").select("place_id, created_at").eq("user_id", userId),
            supabaseAdmin
              .from("place_reviews")
              .select("*")
              .eq("user_id", userId)
              .order("created_at", { ascending: false }),
            supabaseAdmin
              .from("user_check_ins")
              .select("*")
              .eq("user_id", userId)
              .order("created_at", { ascending: false }),
          ]);
          if (savedRes.error) throw savedRes.error;
          if (reviewsRes.error) throw reviewsRes.error;
          if (checkInsRes.error) throw checkInsRes.error;

          const savedPlaceIds = (savedRes.data ?? []).map((r: { place_id: string }) => r.place_id);
          const reviews = (reviewsRes.data ?? []).map(
            (r: {
              id: string;
              place_id: string;
              user_id: string;
              author: string;
              text: string;
              rating: number;
              created_at: string;
            }): PlaceReviewRecord => ({
              id: r.id,
              placeId: r.place_id,
              userId: r.user_id,
              author: r.author,
              text: r.text,
              rating: r.rating,
              createdAt: r.created_at,
            }),
          );
          const checkIns = (checkInsRes.data ?? []).map(
            (r: {
              id: string;
              place_id: string;
              user_id: string;
              note?: string;
              created_at: string;
            }): CheckInRecord => ({
              id: r.id,
              placeId: r.place_id,
              userId: r.user_id,
              note: r.note ?? undefined,
              createdAt: r.created_at,
            }),
          );
          const recentPlaceIds = [
            ...new Set([
              ...checkIns.map((c) => c.placeId),
              ...reviews.map((r) => r.placeId),
              ...savedPlaceIds,
            ]),
          ].slice(0, 30);
          return { savedPlaceIds, recentPlaceIds, reviews, checkIns };
        } catch (err) {
          console.warn("Supabase userActivity.get failed, using in-memory store:", err);
        }
      }

      const savedPlaceIds = db.savedPlaces.filter((s) => s.userId === userId).map((s) => s.placeId);
      const reviews = db.placeReviews
        .filter((r) => r.userId === userId)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      const checkIns = db.checkIns
        .filter((c) => c.userId === userId)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      const recentPlaceIds = [
        ...new Set([
          ...checkIns.map((c) => c.placeId),
          ...reviews.map((r) => r.placeId),
          ...savedPlaceIds,
        ]),
      ].slice(0, 30);
      return { savedPlaceIds, recentPlaceIds, reviews, checkIns };
    },

    async toggleSave(userId: string, placeId: string) {
      if (supabaseAdmin) {
        try {
          const { data: existing } = await supabaseAdmin
            .from("saved_places")
            .select("place_id")
            .eq("user_id", userId)
            .eq("place_id", placeId)
            .maybeSingle();
          if (existing) {
            await supabaseAdmin.from("saved_places").delete().eq("user_id", userId).eq("place_id", placeId);
          } else {
            await supabaseAdmin.from("saved_places").insert({ user_id: userId, place_id: placeId });
          }
          const activity = await repositories.userActivity.get(userId);
          return { saved: !existing, savedPlaceIds: activity.savedPlaceIds };
        } catch (err) {
          console.warn("Supabase toggleSave failed, using in-memory store:", err);
        }
      }

      const idx = db.savedPlaces.findIndex((s) => s.userId === userId && s.placeId === placeId);
      if (idx >= 0) db.savedPlaces.splice(idx, 1);
      else db.savedPlaces.push({ userId, placeId, createdAt: new Date().toISOString() });
      const savedPlaceIds = db.savedPlaces.filter((s) => s.userId === userId).map((s) => s.placeId);
      return { saved: idx < 0, savedPlaceIds };
    },

    async addReview(
      userId: string,
      input: { placeId: string; text: string; rating: number; author?: string },
    ): Promise<PlaceReviewRecord> {
      const user = db.users.find((u) => u.id === userId);
      const author = input.author?.trim() || user?.name || "Guest";
      const createdAt = new Date().toISOString();

      if (supabaseAdmin) {
        try {
          const { data, error } = await supabaseAdmin
            .from("place_reviews")
            .insert({
              place_id: input.placeId,
              user_id: userId,
              author,
              text: input.text,
              rating: input.rating,
            })
            .select("*")
            .single();
          if (error) throw error;
          return {
            id: data.id,
            placeId: data.place_id,
            userId: data.user_id,
            author: data.author,
            text: data.text,
            rating: data.rating,
            createdAt: data.created_at,
          };
        } catch (err) {
          console.warn("Supabase addReview failed, using in-memory store:", err);
        }
      }

      const review: PlaceReviewRecord = {
        id: `rev-${Date.now()}`,
        placeId: input.placeId,
        userId,
        author,
        text: input.text,
        rating: input.rating,
        createdAt,
      };
      db.placeReviews.unshift(review);
      return review;
    },

    async addCheckIn(userId: string, placeId: string, note?: string): Promise<CheckInRecord> {
      const createdAt = new Date().toISOString();

      if (supabaseAdmin) {
        try {
          const { data, error } = await supabaseAdmin
            .from("user_check_ins")
            .insert({ place_id: placeId, user_id: userId, note: note ?? null })
            .select("*")
            .single();
          if (error) throw error;
          return {
            id: data.id,
            placeId: data.place_id,
            userId: data.user_id,
            note: data.note ?? undefined,
            createdAt: data.created_at,
          };
        } catch (err) {
          console.warn("Supabase addCheckIn failed, using in-memory store:", err);
        }
      }

      const checkIn: CheckInRecord = {
        id: `ci-${Date.now()}`,
        placeId,
        userId,
        note,
        createdAt,
      };
      db.checkIns.unshift(checkIn);
      return checkIn;
    },
  },
};
