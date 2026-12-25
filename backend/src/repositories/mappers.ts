/** Row → API shape. Dates become ISO strings and nulls become undefined, as clients expect. */
import type * as s from "../db/schema";
import { withFreshness } from "../lib/pricing";
import type {
  AuthUser,
  Bounty,
  BusinessListing,
  CheckInRecord,
  Notification,
  Organization,
  Place,
  PlacePrice,
  PlaceReviewRecord,
  PublicUser,
  ReportIssue,
  RoleApplication,
  ScoutSubmission,
} from "../types";

type Row<T extends { $inferSelect: unknown }> = T["$inferSelect"];

const iso = (d: Date | null | undefined) => (d ? d.toISOString() : undefined);
const opt = <T>(v: T | null | undefined) => (v === null ? undefined : v);

export const toUser = (r: Row<typeof s.users>): AuthUser => ({
  id: r.id,
  name: r.name,
  email: opt(r.email),
  telegramUsername: opt(r.telegramUsername),
  role: r.role,
  neighborhood: opt(r.neighborhood),
  phone: opt(r.phone),
  loginPhone: opt(r.loginPhone),
  bio: opt(r.bio),
  preferences: r.preferences ?? {},
  scoutPoints: r.scoutPoints,
  lastLoginAt: iso(r.lastLoginAt),
  createdAt: r.createdAt.toISOString(),
  passwordHash: r.passwordHash,
  telegramId: opt(r.telegramId),
  tokenVersion: r.tokenVersion,
});

export const toOrganization = (r: Row<typeof s.organizations>): Organization => ({
  id: r.id,
  slug: r.slug,
  name: r.name,
  type: r.type,
  phone: opt(r.phone),
  neighborhood: opt(r.neighborhood),
  suspended: r.suspendedAt !== null,
  createdAt: r.createdAt.toISOString(),
});

export const toPlace = (r: Row<typeof s.places>): Place => ({
  id: r.id,
  name: r.name,
  neighborhood: r.neighborhood,
  category: r.category,
  kind: r.kind,
  description: opt(r.description),
  ownerId: opt(r.createdBy),
  organizationId: opt(r.organizationId),
  status: r.status,
  latitude: opt(r.latitude),
  longitude: opt(r.longitude),
  rating: r.reviewCount > 0 ? Math.round((r.ratingSum / r.reviewCount) * 10) / 10 : null,
  reviewCount: r.reviewCount,
  eventDate: opt(r.eventDate),
  eventPrice: opt(r.eventPrice),
  visibility: r.visibility,
  images: r.images ?? [],
  imageCredits: r.imageCredits ?? [],
  tags: r.tags ?? [],
  startsAt: iso(r.startsAt),
  endsAt: iso(r.endsAt),
  venueName: opt(r.venueName),
  address: opt(r.address),
  city: opt(r.city),
  country: opt(r.country),
  mapUrl: opt(r.mapUrl),
  phone: opt(r.phone),
  website: opt(r.website),
  source: r.source,
  sourceLicense: opt(r.sourceLicense),
  goodFor: (r.goodFor ?? []) as Place["goodFor"],
  parking: opt(r.parking) as Place["parking"],
  wifi: opt(r.wifi) as Place["wifi"],
  phoneVerifiedAt: iso(r.phoneVerifiedAt),
  lastVerifiedAt: iso(r.lastVerifiedAt),
  capacity: opt(r.capacity),
  minAge: opt(r.minAge),
  maxAge: opt(r.maxAge),
  createdAt: r.createdAt.toISOString(),
  updatedAt: r.updatedAt.toISOString(),
});

export const toPrice = (r: Row<typeof s.placePrices>): PlacePrice =>
  withFreshness({
    id: r.id,
    placeId: r.placeId,
    label: r.label,
    pricingType: r.pricingType,
    currency: r.currency,
    minPrice: r.minPrice,
    maxPrice: r.maxPrice,
    weekendMinPrice: r.weekendMinPrice,
    weekendMaxPrice: r.weekendMaxPrice,
    unit: r.unit,
    audience: r.audience,
    groupSize: r.groupSize,
    isOptional: r.isOptional,
    notes: opt(r.notes),
    verificationStatus: r.verificationStatus,
    source: r.source,
    lastVerifiedAt: iso(r.lastVerifiedAt),
    updatedBy: opt(r.updatedBy),
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt.toISOString(),
  });

export const toListing = (r: Row<typeof s.businessListings>): BusinessListing => ({
  placeId: r.placeId,
  organizationId: r.organizationId,
  isOpen: r.isOpen,
  crowd: r.crowd,
  powerStatus: r.powerStatus,
  wifiStatus: r.wifiStatus,
  views: r.views,
  navigations: r.navigations,
  checkIns: r.checkIns,
});

export const toBounty = (r: Row<typeof s.bounties>): Bounty => ({
  id: r.id,
  title: r.title,
  neighborhood: r.neighborhood,
  reward: r.reward,
  status: r.status,
  claimedBy: opt(r.claimedBy),
  placeId: opt(r.placeId),
});

export const toSubmission = (r: Row<typeof s.scoutSubmissions>): ScoutSubmission => ({
  id: r.id,
  bountyId: r.bountyId,
  scoutId: r.scoutId,
  note: r.note,
  status: r.status,
  reviewNote: opt(r.reviewNote),
  reviewedAt: iso(r.reviewedAt),
  createdAt: r.createdAt.toISOString(),
});

export const toNotification = (r: Row<typeof s.notifications>): Notification => ({
  id: r.id,
  title: r.title,
  body: r.body,
  link: opt(r.link),
  read: r.readAt !== null,
  createdAt: r.createdAt.toISOString(),
});

/** Strips secrets; what every endpoint that returns a user should send. */
export const toPublicUser = (u: AuthUser): PublicUser => {
  const { passwordHash: _h, tokenVersion: _v, telegramId: _t, ...rest } = u;
  return rest;
};

export const toReport = (r: Row<typeof s.reports>): ReportIssue => ({
  id: r.id,
  placeId: r.placeId,
  type: r.type,
  message: r.message,
  createdAt: r.createdAt.toISOString(),
  bountyCreated: r.bountyCreated,
  reporterId: opt(r.reporterId),
  status: r.status,
  resolvedAt: iso(r.resolvedAt),
  resolvedBy: opt(r.resolvedBy),
});

export const toReview = (r: Row<typeof s.placeReviews>): PlaceReviewRecord => ({
  id: r.id,
  placeId: r.placeId,
  userId: r.userId,
  author: r.author,
  text: r.text,
  rating: r.rating,
  createdAt: r.createdAt.toISOString(),
});

export const toCheckIn = (r: Row<typeof s.checkIns>): CheckInRecord => ({
  id: r.id,
  placeId: r.placeId,
  userId: r.userId,
  note: opt(r.note),
  createdAt: r.createdAt.toISOString(),
});

/** Role applications without the password hash. */
export const toApplication = (
  r: Row<typeof s.roleApplications>,
): Omit<RoleApplication, "passwordHash"> => ({
  id: r.id,
  name: r.name,
  email: r.email,
  requestedRole: r.requestedRole,
  organizationName: r.organizationName,
  phone: opt(r.phone),
  neighborhood: opt(r.neighborhood),
  notes: opt(r.notes),
  status: r.status,
  createdAt: r.createdAt.toISOString(),
  reviewedAt: iso(r.reviewedAt),
  reviewedBy: opt(r.reviewedBy),
});
