export type UserRole = "customer" | "scout" | "business" | "admin" | "organizer";
export type Language = "en" | "am";
export type Theme = "light" | "dark" | "system";
export type AccentPalette = "terracotta" | "teal" | "indigo" | "ochre";

export interface UserPreferences {
  interests: string[];
  dietary: string[];
  safetyPriority: "low" | "medium" | "high";
  transport: "walk" | "taxi" | "both";
  budgetMax: number;
  notifications: boolean;
  fastingAware: boolean;
}

export interface AppUser {
  id: string;
  name: string;
  email: string;
  neighborhood: string;
  role: UserRole;
  avatar?: string;
  bio?: string;
  scoutLevel?: string;
  scoutPoints?: number;
  scoutAccuracy?: number;
  telebirrPhone?: string;
  preferences: UserPreferences;
}

export interface PlaceReview {
  placeId: string;
  author: string;
  text: string;
  rating: number;
  createdAt: string;
}

export interface CheckIn {
  placeId: string;
  note?: string;
  createdAt: string;
}

export interface TripStop {
  placeId: string;
  order: number;
  plannedTime?: string;
}

export type TransportMode = "walk" | "minibus" | "ride" | "custom";

/** Who is going and how, used to estimate a trip's cost. */
export interface TripCostSettings {
  adults: number;
  children: number;
  /** Picks local or foreign rates where a place has both. */
  visitor: "local" | "foreign";
  /** Use weekend prices where a place has them. */
  weekend: boolean;
  transportMode: TransportMode;
  /** Total transport cost for the group when transportMode is "custom". */
  customTransport: number;
  /** Time at each stop, for hourly prices. */
  hoursPerStop: number;
  /** Nights, for per-night prices such as hotels. */
  nights: number;
}

export interface Trip {
  id: string;
  title: string;
  description?: string;
  stops: TripStop[];
  templateId?: string;
  budget?: number;
  costSettings?: Partial<TripCostSettings>;
  createdAt: string;
  updatedAt: string;
  shared?: boolean;
}

export interface ScoutSubmission {
  id?: string;
  bountyId: string;
  missionTitle: string;
  neighborhood: string;
  note: string;
  photoNote?: string;
  status: "pending" | "approved" | "rejected";
  reward: number;
  createdAt: string;
}

export interface NavFeedback {
  placeId: string;
  result: "worked" | "lost";
  issue?: string;
  createdAt: string;
}

export interface BountyTask {
  id: string;
  title: string;
  titleAm: string;
  type: "verification" | "photos" | "guidance" | "menu" | "route";
  neighborhood: string;
  placeId?: string;
  reward: number;
  urgency: string;
  claimedBy?: string;
  status: "open" | "claimed" | "submitted" | "approved";
}

export interface BusinessListing {
  placeId: string;
  /** Organization (tenant) that manages the listing. */
  organizationId?: string;
  ownerId?: string;
  claimedAt: string;
  isOpen: boolean;
  crowd: "quiet" | "lively" | "packed";
  powerStatus: "on" | "off" | "unknown";
  wifiStatus: "on" | "off" | "unknown";
  views: number;
  navigations: number;
  checkIns: number;
}

export interface DiscoverFilters {
  query: string;
  chip: string;
  quickCategory: string | null;
  neighborhood: string | null;
  priceLevel: number | null;
  openNow: boolean;
  recentlyVerified: boolean;
  cashOnly: boolean;
  vibe: string | null;
  /** "Good for" occasion: couples, romantic, working, family, birthday, groups. */
  goodFor: string | null;
  viewMode: "grid" | "map";
}

export interface ReportIssue {
  id: string;
  placeId: string;
  type: string;
  message: string;
  createdAt: string;
  bountyCreated?: boolean;
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  /** In-app path it's about, e.g. "/places/tomoca". */
  link?: string;
  read: boolean;
  createdAt: string;
}
