import type { BountyTask, BusinessListing, Trip, TripCostSettings, UserRole } from "@/types/app";

export const TOKEN_KEY = "addis-compass-api-token";

/** Sent on window when the server says the session has ended, so the app shows "Sign in". */
export const SESSION_ENDED_EVENT = "session-ended";

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, "") ?? "http://localhost:4000/api";

const isLocalHost = (host: string) =>
  /^(localhost|127\.\d+\.\d+\.\d+|0\.0\.0\.0|\[::1\]|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+)$|\.local$/i.test(
    host,
  );

/**
 * False when a public copy of the site was built with a local API address (e.g. deployed
 * with VITE_API_BASE_URL=http://localhost:…). Calling it would only make browsers ask visitors
 * for permission to reach their own device or network, and fail; the app falls back to its
 * built-in data instead.
 */
export function apiReachable(): boolean {
  if (typeof window === "undefined") return true;
  try {
    return !isLocalHost(new URL(API_BASE_URL).hostname) || isLocalHost(window.location.hostname);
  } catch {
    return false;
  }
}

export interface ApiUser {
  id: string;
  name: string;
  /** Missing for accounts that sign in only through Telegram. */
  email?: string;
  telegramUsername?: string;
  /** Phone number the user signs in with (+251…), for phone accounts. */
  loginPhone?: string;
  role: UserRole;
  neighborhood?: string;
  /** Organizations (tenants) the user belongs to. */
  organizations?: ApiMembership[];
}

/** A user as the admin directory lists them. */
export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  neighborhood?: string;
  phone?: string;
  scoutPoints: number;
  lastLoginAt?: string;
  createdAt: string;
}

export type MemberRole = "owner" | "admin" | "editor" | "viewer";

export interface ApiMembership {
  organizationId: string;
  slug: string;
  name: string;
  type: "business" | "organizer";
  role: MemberRole;
}

export interface ApiOrganization {
  id: string;
  slug: string;
  name: string;
  type: "business" | "organizer";
  phone?: string;
  neighborhood?: string;
  suspended: boolean;
  createdAt: string;
}

export interface AdminOrganization extends ApiOrganization {
  members: number;
  listings: number;
}

export interface ApiMember {
  userId: string;
  name: string;
  email: string;
  role: MemberRole;
  joinedAt: string;
}

export interface ApiAuditEntry {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  actorId?: string;
  actorName?: string;
  createdAt: string;
}

/** An error from the API, with the HTTP status and the server's error code. */
export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public code?: string,
  ) {
    super(message);
  }
}

export interface ApiReport {
  id: string;
  placeId: string;
  type: string;
  message: string;
  createdAt: string;
  bountyCreated: boolean;
  status: "open" | "resolved";
}

export interface ApiBounty {
  id: string;
  title: string;
  neighborhood: string;
  reward: number;
  status: "open" | "claimed" | "submitted" | "approved";
  claimedBy?: string;
  placeId?: string;
}

export interface AdminDashboardData {
  stats: {
    users: number;
    places: number;
    /** Open reports only. */
    reports: number;
    openBounties?: number;
    pendingSubmissions: number;
    pendingPlaces?: number;
    pendingRoleApplications?: number;
  };
  /** Open reports, newest first. */
  reports: ApiReport[];
  bounties?: ApiBounty[];
  submissions: { id: string; bountyId: string; scoutId?: string; note: string; status: string }[];
  pendingPlaces?: ApiPlace[];
  roleApplications?: ApiRoleApplication[];
}

export interface ApiRoleApplication {
  id: string;
  name: string;
  email: string;
  requestedRole: "business" | "organizer";
  organizationName: string;
  phone?: string;
  neighborhood?: string;
  notes?: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
}

export type ApiPlaceKind = "place" | "event";
export type ApiPlaceStatus = "active" | "pending" | "archived";

export type PricingType =
  | "FREE"
  | "FIXED"
  | "RANGE"
  | "PER_PERSON"
  | "PER_GROUP"
  | "PER_HOUR"
  | "PER_NIGHT"
  | "MENU_BASED"
  | "VARIABLE";
export type PriceAudience = "all" | "adult" | "child" | "local" | "foreign";
export type PriceVerificationStatus = "verified" | "owner_reported" | "unverified";

/** One structured price for a place. See backend/src/types.ts for what each pricing type means. */
export interface PlacePrice {
  id: string;
  placeId: string;
  label: string;
  pricingType: PricingType;
  currency: string;
  minPrice: number | null;
  maxPrice: number | null;
  weekendMinPrice?: number | null;
  weekendMaxPrice?: number | null;
  unit: string;
  audience: PriceAudience;
  groupSize?: number | null;
  isOptional: boolean;
  notes?: string;
  verificationStatus: PriceVerificationStatus;
  /** Verified once, but too long ago to trust; verificationStatus is then "unverified". */
  isStale: boolean;
  source: "business" | "scout" | "admin" | "user";
  lastVerifiedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export type PlacePriceInput = Pick<PlacePrice, "label" | "pricingType"> &
  Partial<
    Pick<
      PlacePrice,
      | "currency"
      | "minPrice"
      | "maxPrice"
      | "weekendMinPrice"
      | "weekendMaxPrice"
      | "unit"
      | "audience"
      | "groupSize"
      | "isOptional"
      | "notes"
    >
  >;

export type GoodFor = "couples" | "romantic" | "working" | "family" | "birthday" | "groups";

/** Who took a photo and under which licence (e.g. Wikimedia Commons files). */
export interface ImageCredit {
  author: string;
  license: string;
  page: string;
}

export interface ApiPlace {
  id: string;
  name: string;
  neighborhood: string;
  category: string;
  kind?: ApiPlaceKind;
  description?: string;
  ownerId?: string;
  /** Organization (tenant) that manages the listing. */
  organizationId?: string;
  status?: ApiPlaceStatus;
  latitude?: number;
  longitude?: number;
  eventDate?: string;
  eventPrice?: string;
  visibility?: "public" | "unlisted";
  /** Image URLs; the first is the cover. */
  images?: string[];
  tags?: string[];
  startsAt?: string;
  endsAt?: string;
  venueName?: string;
  address?: string;
  city?: string;
  country?: string;
  mapUrl?: string;
  phone?: string;
  website?: string;
  /** Occasions it suits: couples, romantic, working, family, birthday, groups. */
  goodFor?: GoodFor[];
  parking?: "none" | "street" | "free" | "paid";
  wifi?: "none" | "slow" | "good" | "fast";
  /** When the team confirmed the phone number. */
  phoneVerifiedAt?: string;
  /** When the team last checked the listing's details. */
  lastVerifiedAt?: string;
  /** Credits for `images`, in the same order. */
  imageCredits?: ImageCredit[];
  /** "manual", or the open dataset the listing was imported from (e.g. "overture"). */
  source?: string;
  sourceLicense?: string;
  capacity?: number;
  minAge?: number;
  maxAge?: number;
  /** Events only, on the single-place endpoint. */
  ticketTypes?: ApiTicketType[];
  prices?: PlacePrice[];
  /** Average review rating; null until the first review. */
  rating?: number | null;
  reviewCount?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface ApiReview {
  id: string;
  placeId: string;
  userId: string;
  author: string;
  text: string;
  rating: number;
  createdAt: string;
}

export type WaveTrigger = "default" | "date" | "sell_out";

export interface ApiTicketWave {
  id: string;
  name: string;
  description?: string;
  price: number;
  currency: string;
  quantity: number;
  maxPerOrder?: number;
  trigger: WaveTrigger;
  startsAt?: string;
  sold: number;
}

export interface ApiTicketType {
  id: string;
  name: string;
  description?: string;
  waves: ApiTicketWave[];
  /** The wave on sale now; null when sold out. */
  currentWaveId: string | null;
}

/** What the ticket editor sends: ids are kept for existing items, left out for new ones. */
export interface TicketTypeInput {
  id?: string;
  name: string;
  description?: string;
  waves: {
    id?: string;
    name: string;
    description?: string;
    price: number;
    quantity: number;
    maxPerOrder?: number | null;
    trigger: WaveTrigger;
    startsAt?: string | null;
  }[];
}

export interface CreatePlaceInput {
  name: string;
  neighborhood: string;
  category: string;
  description?: string;
  kind?: ApiPlaceKind;
  eventDate?: string;
  eventPrice?: string;
  latitude?: number;
  longitude?: number;
  visibility?: "public" | "unlisted";
  images?: string[];
  tags?: string[];
  startsAt?: string | null;
  endsAt?: string | null;
  venueName?: string | null;
  address?: string | null;
  city?: string | null;
  country?: string | null;
  mapUrl?: string | null;
  phone?: string | null;
  website?: string | null;
  goodFor?: GoodFor[];
  parking?: "none" | "street" | "free" | "paid" | null;
  wifi?: "none" | "slow" | "good" | "fast" | null;
  capacity?: number | null;
  minAge?: number | null;
  maxAge?: number | null;
}

/** Fields only admins may change on an existing listing. */
export interface AdminPlacePatch extends Partial<CreatePlaceInput> {
  status?: ApiPlaceStatus;
  organizationId?: string | null;
}

const demoCredentials: Record<
  Exclude<UserRole, "customer">,
  { email: string; password: string }
> = {
  admin: { email: "admin@addiscompass.et", password: "admin123" },
  business: { email: "business@addiscompass.et", password: "business123" },
  scout: { email: "scout@addiscompass.et", password: "scout123" },
  organizer: { email: "organizer@addiscompass.et", password: "organizer123" },
};

export const DEMO_CUSTOMER = { email: "customer@addiscompass.et", password: "customer123" };
export const DEMO_ADMIN = demoCredentials.admin;
export const DEMO_BUSINESS = demoCredentials.business;
export const DEMO_ORGANIZER = demoCredentials.organizer;
export const DEMO_SCOUT = demoCredentials.scout;

export function getApiToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

const DEVICE_PIN_KEY = "falcon-device-pin";

/** What this device keeps to sign in with a PIN. The secret never leaves the device otherwise. */
export interface DevicePin {
  deviceId: string;
  deviceSecret: string;
  userId: string;
  /** Shown on the PIN screen: "Welcome back, Abebe" and "+251 91 *** **67". */
  name: string;
  hint: string | null;
}

export function getDevicePin(): DevicePin | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(DEVICE_PIN_KEY);
    return raw ? (JSON.parse(raw) as DevicePin) : null;
  } catch {
    return null;
  }
}

function setDevicePin(pin: DevicePin | null) {
  if (typeof window === "undefined") return;
  if (pin) localStorage.setItem(DEVICE_PIN_KEY, JSON.stringify(pin));
  else localStorage.removeItem(DEVICE_PIN_KEY);
}

export function setApiToken(token: string | null) {
  if (typeof window === "undefined") return;
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getApiToken();
  const headers = new Headers(options.headers);
  headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);

  if (!apiReachable()) throw new ApiError("The server isn't available", 0, "api_unavailable");
  const response = await fetch(`${API_BASE_URL}${path}`, { ...options, headers });
  if (!response.ok) {
    const body = await response.json().catch(() => ({ message: response.statusText }));
    // A rejected token means the session ended (expired or signed out elsewhere). Someone may
    // have signed in again while this request was on its way: leave their new token alone.
    const ended = response.status === 401 && body.code === "invalid_token";
    if (ended && token && token === getApiToken()) {
      setApiToken(null);
      window.dispatchEvent(new Event(SESSION_ENDED_EVENT));
    }
    throw new ApiError(
      validationMessage(body) ?? body.message ?? "Request failed",
      response.status,
      body.code,
    );
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

/** The first field error from a validation response, e.g. "password: Use at least 8 characters". */
function validationMessage(body: {
  code?: string;
  issues?: { fieldErrors?: Record<string, string[]>; formErrors?: string[] };
}): string | null {
  if (body.code !== "validation" || !body.issues) return null;
  const [field, messages] = Object.entries(body.issues.fieldErrors ?? {})[0] ?? [];
  if (field && messages?.[0]) return `${field}: ${messages[0]}`;
  return body.issues.formErrors?.[0] ?? null;
}

export async function checkApiHealth(): Promise<boolean> {
  try {
    const data = await request<{ ok: boolean }>("/health");
    return data.ok === true;
  } catch {
    return false;
  }
}

export const apiClient = {
  /** Sign in from the Telegram Mini App with the launch data Telegram signed. */
  loginWithTelegram: async (initData: string) => {
    const data = await request<{ token: string; user: ApiUser; startParam: string | null }>(
      "/auth/telegram",
      { method: "POST", body: JSON.stringify({ initData }) },
    );
    setApiToken(data.token);
    return data;
  },

  login: async (email: string, password: string) => {
    const data = await request<{ token: string; user: ApiUser }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    setApiToken(data.token);
    return data;
  },

  loginWithPhone: async (phone: string, password: string) => {
    const data = await request<{ token: string; user: ApiUser }>("/auth/phone/login", {
      method: "POST",
      body: JSON.stringify({ phone, password }),
    });
    setApiToken(data.token);
    return data;
  },

  registerWithPhone: async (name: string, phone: string, email: string, password: string) => {
    const data = await request<{ token: string; user: ApiUser }>("/auth/phone/register", {
      method: "POST",
      body: JSON.stringify({ name, phone, email, password }),
    });
    setApiToken(data.token);
    return data;
  },

  /** Protects this device with a PIN for the signed-in user, replacing any earlier one. */
  setDevicePin: async (pin: string, userId: string) => {
    const previous = getDevicePin();
    const data = await request<{
      deviceId: string;
      deviceSecret: string;
      name: string;
      hint: string | null;
    }>("/auth/pin", {
      method: "POST",
      body: JSON.stringify({
        pin,
        label: typeof navigator === "undefined" ? undefined : navigator.platform.slice(0, 60),
        replaceDeviceId: previous?.userId === userId ? previous.deviceId : undefined,
      }),
    });
    // Someone else's PIN on this device stops working here.
    if (previous && previous.userId !== userId) void apiClient.forgetDevicePin(previous);
    setDevicePin({ ...data, userId });
  },

  /** Signs in with this device's PIN. Forgets the device when the server has ended PIN sign-in. */
  unlockWithPin: async (pin: string) => {
    const device = getDevicePin();
    if (!device) throw new ApiError("PIN sign-in isn't set up on this device", 0, "no_device_pin");
    try {
      const data = await request<{ token: string; user: ApiUser }>("/auth/pin/unlock", {
        method: "POST",
        body: JSON.stringify({ deviceId: device.deviceId, deviceSecret: device.deviceSecret, pin }),
      });
      setApiToken(data.token);
      return data;
    } catch (error) {
      if (
        error instanceof ApiError &&
        (error.code === "pin_device_unknown" || error.code === "pin_locked")
      ) {
        setDevicePin(null);
      }
      throw error;
    }
  },

  /** Turns off PIN sign-in on this device. */
  forgetDevicePin: async (device: DevicePin | null = getDevicePin()) => {
    if (!device) return;
    if (getDevicePin()?.deviceId === device.deviceId) setDevicePin(null);
    await request("/auth/pin/forget", {
      method: "POST",
      body: JSON.stringify({ deviceId: device.deviceId, deviceSecret: device.deviceSecret }),
    }).catch(() => undefined);
  },

  register: async (name: string, email: string, password: string, neighborhood?: string) => {
    const data = await request<{ token: string; user: ApiUser }>("/auth/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password, neighborhood }),
    });
    setApiToken(data.token);
    return data;
  },

  applyForRole: (input: {
    name: string;
    email: string;
    password: string;
    requestedRole: "business" | "organizer";
    organizationName: string;
    phone?: string;
    neighborhood?: string;
    notes?: string;
  }) =>
    request<{ application: ApiRoleApplication }>("/auth/role-applications", {
      method: "POST",
      body: JSON.stringify(input),
    }),

  me: () => request<{ user: ApiUser }>("/auth/me"),

  loginAsRole: async (role: UserRole) => {
    if (role === "customer") {
      const data = await apiClient.login(DEMO_CUSTOMER.email, DEMO_CUSTOMER.password);
      setApiToken(data.token);
      return data.user;
    }
    const credentials = demoCredentials[role];
    const data = await request<{ token: string; user: ApiUser }>("/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    });
    setApiToken(data.token);
    return data.user;
  },

  signOut: () => setApiToken(null),

  /** Every active place, following the API's pages (capped as a safety net). */
  getPlaces: async () => {
    const places: ApiPlace[] = [];
    let cursor: string | null = null;
    for (let page = 0; page < 20; page++) {
      const query: string = cursor
        ? `?limit=500&cursor=${encodeURIComponent(cursor)}`
        : "?limit=500";
      const res: { places: ApiPlace[]; nextCursor?: string | null } = await request(
        `/places${query}`,
      );
      places.push(...res.places);
      cursor = res.nextCursor ?? null;
      if (!cursor) break;
    }
    return { places };
  },
  /** One place with its prices and latest reviews. */
  getPlace: (id: string) =>
    request<{ place: ApiPlace; reviews: ApiReview[] }>(`/places/${encodeURIComponent(id)}`),

  getMyPlaces: () => request<{ places: ApiPlace[] }>("/places/mine"),

  // ── Organizations (tenants) ──
  getMyOrganizations: () => request<{ organizations: ApiMembership[] }>("/me/organizations"),
  getOrganization: (orgId: string) =>
    request<{ organization: ApiOrganization }>(`/organizations/${orgId}`),
  updateOrganization: (
    orgId: string,
    patch: { name?: string; phone?: string; neighborhood?: string },
  ) =>
    request<{ organization: ApiOrganization }>(`/organizations/${orgId}`, {
      method: "PATCH",
      body: JSON.stringify(patch),
    }),
  getOrganizationMembers: (orgId: string) =>
    request<{ members: ApiMember[] }>(`/organizations/${orgId}/members`),
  addOrganizationMember: (orgId: string, email: string, role: MemberRole) =>
    request<{ members: ApiMember[] }>(`/organizations/${orgId}/members`, {
      method: "POST",
      body: JSON.stringify({ email, role }),
    }),
  changeMemberRole: (orgId: string, userId: string, role: MemberRole) =>
    request<{ members: ApiMember[] }>(`/organizations/${orgId}/members/${userId}`, {
      method: "PATCH",
      body: JSON.stringify({ role }),
    }),
  removeMember: (orgId: string, userId: string) =>
    request<void>(`/organizations/${orgId}/members/${userId}`, { method: "DELETE" }),
  getOrganizationAudit: (orgId: string) =>
    request<{ entries: ApiAuditEntry[] }>(`/organizations/${orgId}/audit`),

  createPlace: (input: CreatePlaceInput) =>
    request<{ place: ApiPlace }>("/places", { method: "POST", body: JSON.stringify(input) }),

  /** Admins and scouts: record that the listing was checked (and its phone, if confirmed). */
  verifyPlace: (id: string, phoneConfirmed: boolean) =>
    request<{ place: ApiPlace }>(`/places/${id}/verify`, {
      method: "POST",
      body: JSON.stringify({ phoneConfirmed }),
    }),

  updatePlace: (id: string, input: AdminPlacePatch) =>
    request<{ place: ApiPlace }>(`/places/${id}`, { method: "PATCH", body: JSON.stringify(input) }),

  getPlacePrices: (placeId: string) =>
    request<{ prices: PlacePrice[] }>(`/places/${placeId}/prices`),

  createPlacePrice: (placeId: string, input: PlacePriceInput) =>
    request<{ price: PlacePrice }>(`/places/${placeId}/prices`, {
      method: "POST",
      body: JSON.stringify(input),
    }),

  updatePlacePrice: (placeId: string, priceId: string, input: Partial<PlacePriceInput>) =>
    request<{ price: PlacePrice }>(`/places/${placeId}/prices/${priceId}`, {
      method: "PATCH",
      body: JSON.stringify(input),
    }),

  deletePlacePrice: (placeId: string, priceId: string) =>
    request<void>(`/places/${placeId}/prices/${priceId}`, { method: "DELETE" }),

  approvePlace: (id: string) =>
    request<{ place: ApiPlace }>(`/admin/places/${id}/approve`, { method: "POST" }),

  getTrips: () => request<{ trips: ApiTrip[] }>("/trips"),

  getBounties: () => request<{ bounties: BountyTask[] }>("/scout/bounties"),

  getBusinessListings: () => request<{ listings: BusinessListing[] }>("/business/listings"),

  getAdminDashboard: () => request<AdminDashboardData>("/admin/dashboard"),
  getAdminOrganizations: () =>
    request<{ organizations: AdminOrganization[] }>("/admin/organizations"),
  suspendOrganization: (orgId: string) =>
    request<{ organization: ApiOrganization }>(`/admin/organizations/${orgId}/suspend`, {
      method: "POST",
    }),
  unsuspendOrganization: (orgId: string) =>
    request<{ organization: ApiOrganization }>(`/admin/organizations/${orgId}/unsuspend`, {
      method: "POST",
    }),

  resolveReport: (reportId: string) =>
    request<{ report: ApiReport }>(`/admin/reports/${reportId}/resolve`, { method: "POST" }),

  createReportBounty: (reportId: string) =>
    request<{ report: ApiReport }>(`/admin/reports/${reportId}/bounty`, { method: "POST" }),

  claimBounty: (bountyId: string) =>
    request(`/scout/bounties/${bountyId}/claim`, { method: "POST" }),

  submitBounty: (bountyId: string, note: string) =>
    request(`/scout/bounties/${bountyId}/submit`, {
      method: "POST",
      body: JSON.stringify({ note }),
    }),

  updateBusinessListing: (placeId: string, patch: Record<string, unknown>) =>
    request(`/business/listings/${placeId}`, { method: "PATCH", body: JSON.stringify(patch) }),

  getAdminUsers: (params: { q?: string; role?: UserRole; limit?: number; cursor?: string }) => {
    const query = new URLSearchParams();
    for (const [k, v] of Object.entries(params))
      if (v !== undefined && v !== "") query.set(k, String(v));
    return request<{ users: AdminUser[]; nextCursor: string | null }>(`/admin/users?${query}`);
  },

  changeUserRole: (userId: string, role: UserRole) =>
    request<{ user: AdminUser }>(`/admin/users/${userId}/role`, {
      method: "PATCH",
      body: JSON.stringify({ role }),
    }),

  revokeUserSessions: (userId: string) =>
    request<void>(`/admin/users/${userId}/revoke-sessions`, { method: "POST" }),

  getTickets: (placeId: string) =>
    request<{ ticketTypes: ApiTicketType[] }>(`/places/${encodeURIComponent(placeId)}/tickets`),

  saveTickets: (placeId: string, ticketTypes: TicketTypeInput[]) =>
    request<{ ticketTypes: ApiTicketType[] }>(`/places/${encodeURIComponent(placeId)}/tickets`, {
      method: "PUT",
      body: JSON.stringify({ ticketTypes }),
    }),

  /** Uploads one image (JPEG, PNG or WebP, up to 5 MB) and returns its URL. */
  uploadImage: async (file: File) => {
    const token = getApiToken();
    if (!apiReachable()) throw new ApiError("The server isn't available", 0, "api_unavailable");
    const response = await fetch(`${API_BASE_URL}/uploads`, {
      method: "POST",
      headers: {
        "Content-Type": file.type,
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: file,
    });
    const body = await response.json().catch(() => ({ message: response.statusText }));
    if (!response.ok)
      throw new ApiError(body.message ?? "Upload failed", response.status, body.code);
    return body as { url: string; path: string };
  },

  rejectPlace: (id: string, note?: string) =>
    request<{ place: ApiPlace }>(`/admin/places/${encodeURIComponent(id)}/reject`, {
      method: "POST",
      body: JSON.stringify({ note: note || undefined }),
    }),

  deletePlace: (id: string) =>
    request<void>(`/admin/places/${encodeURIComponent(id)}`, { method: "DELETE" }),

  createBounty: (input: {
    title: string;
    neighborhood: string;
    reward: number;
    placeId?: string;
  }) =>
    request<{ bounty: BountyTask }>("/admin/bounties", {
      method: "POST",
      body: JSON.stringify(input),
    }),

  cancelBounty: (id: string) => request<void>(`/admin/bounties/${id}`, { method: "DELETE" }),

  getAdminReviews: (params: { q?: string; limit?: number; cursor?: string }) => {
    const query = new URLSearchParams();
    for (const [k, v] of Object.entries(params))
      if (v !== undefined && v !== "") query.set(k, String(v));
    return request<{ reviews: ApiReview[]; nextCursor: string | null }>(`/admin/reviews?${query}`);
  },

  deleteReview: (id: string) => request<void>(`/admin/reviews/${id}`, { method: "DELETE" }),

  rejectSubmission: (submissionId: string, note?: string) =>
    request(`/admin/submissions/${submissionId}/reject`, {
      method: "POST",
      body: JSON.stringify({ note: note || undefined }),
    }),

  approveSubmission: (submissionId: string) =>
    request(`/admin/submissions/${submissionId}/approve`, { method: "POST" }),

  approveRoleApplication: (applicationId: string) =>
    request<{ application: ApiRoleApplication; user: ApiUser }>(
      `/admin/role-applications/${applicationId}/approve`,
      { method: "POST" },
    ),

  rejectRoleApplication: (applicationId: string) =>
    request<{ application: ApiRoleApplication }>(
      `/admin/role-applications/${applicationId}/reject`,
      { method: "POST" },
    ),

  reportPlace: (placeId: string, type: string, message: string) =>
    request(`/places/${placeId}/reports`, {
      method: "POST",
      body: JSON.stringify({ type, message }),
    }),

  createTrip: (input: ApiTripInput & { title: string }) =>
    request<{ trip: ApiTrip }>("/trips", { method: "POST", body: JSON.stringify(input) }),

  deleteTrip: (tripId: string) => request(`/trips/${tripId}`, { method: "DELETE" }),

  updateTrip: (tripId: string, input: ApiTripInput) =>
    request<{ trip: ApiTrip }>(`/trips/${tripId}`, {
      method: "PATCH",
      body: JSON.stringify(input),
    }),

  getMeActivity: () =>
    request<{
      savedPlaceIds: string[];
      recentPlaceIds: string[];
      reviews: {
        id: string;
        placeId: string;
        author: string;
        text: string;
        rating: number;
        createdAt: string;
      }[];
      checkIns: { id: string; placeId: string; note?: string; createdAt: string }[];
    }>("/me/activity"),

  toggleSaved: (placeId: string) =>
    request<{ saved: boolean; savedPlaceIds: string[] }>(`/me/saved/${placeId}/toggle`, {
      method: "POST",
    }),

  addPlaceReview: (input: { placeId: string; text: string; rating: number; author?: string }) =>
    request<{
      review: {
        placeId: string;
        author: string;
        text: string;
        rating: number;
        createdAt: string;
      };
    }>("/me/reviews", { method: "POST", body: JSON.stringify(input) }),

  addCheckIn: (placeId: string, note?: string) =>
    request<{ checkIn: { placeId: string; note?: string; createdAt: string } }>("/me/check-ins", {
      method: "POST",
      body: JSON.stringify({ placeId, note }),
    }),

  trackPlace: (placeId: string, metric: "views" | "navigations" | "checkIns") =>
    request(`/places/${placeId}/track`, {
      method: "POST",
      body: JSON.stringify({ metric }),
    }).catch(() => null),
};

export function apiUserToAppUser(user: ApiUser) {
  return {
    id: user.id,
    name: user.name,
    email: user.email ?? "",
    neighborhood: user.neighborhood ?? "Bole",
    role: user.role,
    bio: "Exploring Addis one landmark at a time.",
    scoutLevel: user.role === "scout" ? "New scout" : undefined,
    scoutPoints: 0,
    scoutAccuracy: undefined,
    telebirrPhone: undefined,
    preferences: {
      interests: ["live music", "brunch", "hidden gems"],
      dietary: ["fasting-friendly"],
      safetyPriority: "medium" as const,
      transport: "walk" as const,
      budgetMax: 3000,
      notifications: true,
      fastingAware: true,
    },
  };
}

/** A trip as the API returns it. */
export interface ApiTrip {
  id: string;
  title: string;
  stopPlaceIds: string[];
  templateId?: string;
  budget?: number;
  costSettings?: Partial<TripCostSettings>;
  createdAt: string;
  updatedAt?: string;
}

/** What the API accepts when creating or updating a trip; null clears a field. */
export interface ApiTripInput {
  title?: string;
  stopPlaceIds?: string[];
  templateId?: string | null;
  budget?: number | null;
  costSettings?: Partial<TripCostSettings> | null;
}

/** The API's fields for a trip; the budget is whole ETB. */
export function tripToApiInput(trip: Partial<Trip>): ApiTripInput {
  const input: ApiTripInput = {};
  if (trip.title !== undefined) input.title = trip.title;
  if (trip.stops !== undefined)
    input.stopPlaceIds = [...trip.stops].sort((a, b) => a.order - b.order).map((s) => s.placeId);
  if ("templateId" in trip) input.templateId = trip.templateId ?? null;
  if ("budget" in trip) input.budget = trip.budget === undefined ? null : Math.round(trip.budget);
  if ("costSettings" in trip) input.costSettings = trip.costSettings ?? null;
  return input;
}

export function apiTripToTrip(trip: ApiTrip): Trip {
  const createdAt = trip.createdAt ?? new Date().toISOString();
  return {
    id: trip.id,
    title: trip.title,
    stops: trip.stopPlaceIds.map((placeId, order) => ({ placeId, order })),
    templateId: trip.templateId,
    budget: trip.budget,
    costSettings: trip.costSettings,
    createdAt,
    updatedAt: trip.updatedAt ?? createdAt,
  };
}
