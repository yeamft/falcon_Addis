import type { BountyTask, BusinessListing, Trip, UserRole } from "@/types/app";

const TOKEN_KEY = "addis-compass-api-token";

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, "") ?? "http://localhost:4000/api";

export interface ApiUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  neighborhood?: string;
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
export type ApiPlaceStatus = "active" | "pending";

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

export interface ApiPlace {
  id: string;
  name: string;
  neighborhood: string;
  category: string;
  kind?: ApiPlaceKind;
  description?: string;
  ownerId?: string;
  status?: ApiPlaceStatus;
  eventDate?: string;
  eventPrice?: string;
  prices?: PlacePrice[];
  createdAt?: string;
  updatedAt?: string;
}

export interface CreatePlaceInput {
  name: string;
  neighborhood: string;
  category: string;
  description?: string;
  kind?: ApiPlaceKind;
  eventDate?: string;
  eventPrice?: string;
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

  const response = await fetch(`${API_BASE_URL}${path}`, { ...options, headers });
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: response.statusText }));
    throw new Error(error.message ?? "API request failed");
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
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
  login: async (email: string, password: string) => {
    const data = await request<{ token: string; user: ApiUser }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    setApiToken(data.token);
    return data;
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

  getPlaces: () => request<{ places: ApiPlace[] }>("/places"),

  getMyPlaces: () => request<{ places: ApiPlace[] }>("/places/mine"),

  createPlace: (input: CreatePlaceInput) =>
    request<{ place: ApiPlace }>("/places", { method: "POST", body: JSON.stringify(input) }),

  updatePlace: (id: string, input: Partial<CreatePlaceInput>) =>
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

  getTrips: () =>
    request<{ trips: { id: string; title: string; stopPlaceIds: string[]; createdAt: string }[] }>(
      "/trips",
    ),

  getBounties: () => request<{ bounties: BountyTask[] }>("/scout/bounties"),

  getBusinessListings: () => request<{ listings: BusinessListing[] }>("/business/listings"),

  getAdminDashboard: () => request<AdminDashboardData>("/admin/dashboard"),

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

  createTrip: (title: string, stopPlaceIds: string[]) =>
    request<{ trip: { id: string; title: string; stopPlaceIds: string[]; createdAt: string } }>(
      "/trips",
      {
        method: "POST",
        body: JSON.stringify({ title, stopPlaceIds }),
      },
    ),

  deleteTrip: (tripId: string) => request(`/trips/${tripId}`, { method: "DELETE" }),

  updateTrip: (tripId: string, input: { title?: string; stopPlaceIds?: string[] }) =>
    request<{ trip: { id: string; title: string; stopPlaceIds: string[]; createdAt: string } }>(
      `/trips/${tripId}`,
      { method: "PATCH", body: JSON.stringify(input) },
    ),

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
    email: user.email,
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

export function apiTripToTrip(trip: {
  id: string;
  title: string;
  stopPlaceIds: string[];
  createdAt: string;
}): Trip {
  const now = trip.createdAt ?? new Date().toISOString();
  return {
    id: trip.id,
    title: trip.title,
    stops: trip.stopPlaceIds.map((placeId, order) => ({ placeId, order })),
    createdAt: now,
    updatedAt: now,
  };
}
