import bcrypt from "bcryptjs";
import { db } from "./store";
import { hashPassword, needsPasswordReset } from "./password";
import { supabaseAdmin } from "./supabase";
import type { AuthUser, Bounty, BusinessListing, Place, ReportIssue, ScoutSubmission, Trip } from "../types";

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
};
