/**
 * Tenant access rules in one place. Every write to tenant-owned data goes through these,
 * so a member of one organization can never touch another organization's listings.
 */
import type { Request } from "express";
import { forbidden, notFound } from "./errors";
import { MEMBER_ROLE_RANK, organizationsRepo, placesRepo, usersRepo } from "../repositories";
import type { MemberRole, OrganizationMembership, Place } from "../types";

export const isAdmin = (req: Request) => req.auth?.role === "admin";

/** Per-request memo, so several checks in one request cost one query. */
export async function membershipsOf(req: Request): Promise<OrganizationMembership[]> {
  const cached = (req as Request & { _memberships?: OrganizationMembership[] })._memberships;
  if (cached) return cached;
  const list = req.auth ? await usersRepo.memberships(req.auth.sub) : [];
  (req as Request & { _memberships?: OrganizationMembership[] })._memberships = list;
  return list;
}

export function atLeast(role: MemberRole, minimum: MemberRole) {
  return MEMBER_ROLE_RANK[role] >= MEMBER_ROLE_RANK[minimum];
}

/**
 * Throws unless the caller is a platform admin or a member of the organization with at
 * least `minimum` role. Suspended organizations are read-only for their members.
 */
export async function assertOrgAccess(req: Request, organizationId: string, minimum: MemberRole) {
  if (isAdmin(req)) return;
  const membership = (await membershipsOf(req)).find((m) => m.organizationId === organizationId);
  if (!membership) throw notFound("Organization");
  if (!atLeast(membership.role, minimum)) throw forbidden(`Needs the ${minimum} role in this organization`);
  if (minimum !== "viewer") {
    const org = await organizationsRepo.findById(organizationId);
    if (org?.suspended) throw forbidden("This organization is suspended");
  }
}

/** Organization ids the caller can edit listings for ("all" for platform admins). */
export async function editableOrgIds(req: Request): Promise<string[] | "all"> {
  if (isAdmin(req)) return "all";
  return (await membershipsOf(req)).filter((m) => atLeast(m.role, "editor")).map((m) => m.organizationId);
}

/** Loads a place the caller may edit, or throws 404/403. */
export async function manageablePlace(req: Request, placeId: string): Promise<Place> {
  const place = await placesRepo.findById(placeId);
  if (!place) throw notFound("Place");
  if (isAdmin(req)) return place;
  if (place.organizationId) {
    await assertOrgAccess(req, place.organizationId, "editor");
    return place;
  }
  // Unowned listings: only their creator (e.g. a scout's pending submission).
  if (place.ownerId && place.ownerId === req.auth?.sub) return place;
  throw forbidden("You cannot edit this listing");
}

/**
 * Which organization a new listing belongs to: the one named in the body or the
 * X-Organization-Id header, else the caller's only editable organization.
 */
export async function resolveTargetOrg(req: Request, requested?: string): Promise<string | null> {
  const explicit = requested ?? (req.header("x-organization-id") || undefined);
  if (explicit) {
    await assertOrgAccess(req, explicit, "editor");
    return explicit;
  }
  if (isAdmin(req)) return null;
  const editable = (await membershipsOf(req)).filter((m) => atLeast(m.role, "editor"));
  if (editable.length === 1) return editable[0].organizationId;
  if (editable.length === 0) return null;
  throw forbidden("You belong to several organizations: send organizationId or X-Organization-Id");
}
