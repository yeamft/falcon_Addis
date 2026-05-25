export type UserRole = "customer" | "scout" | "business" | "admin" | "organizer";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
}

export interface RoleApplication {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  requestedRole: Extract<UserRole, "business" | "organizer">;
  organizationName: string;
  phone?: string;
  neighborhood?: string;
  notes?: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
}

export type PlaceKind = "place" | "event";
export type PlaceStatus = "active" | "pending";

export interface Place {
  id: string;
  name: string;
  neighborhood: string;
  category: string;
  kind: PlaceKind;
  description?: string;
  ownerId?: string;
  status: PlaceStatus;
  eventDate?: string;
  eventPrice?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Trip {
  id: string;
  title: string;
  ownerId: string;
  stopPlaceIds: string[];
  createdAt: string;
}

export interface Bounty {
  id: string;
  title: string;
  neighborhood: string;
  reward: number;
  status: "open" | "claimed" | "submitted" | "approved";
  claimedBy?: string;
  placeId?: string;
}

export interface ScoutSubmission {
  id: string;
  bountyId: string;
  scoutId: string;
  note: string;
  status: "pending" | "approved" | "rejected";
}

export interface BusinessListing {
  placeId: string;
  ownerId: string;
  isOpen: boolean;
  crowd: "quiet" | "lively" | "packed";
  powerStatus: "on" | "off" | "unknown";
  wifiStatus: "on" | "off" | "unknown";
  views: number;
  navigations: number;
  checkIns: number;
}

export interface ReportIssue {
  id: string;
  placeId: string;
  type: string;
  message: string;
  createdAt: string;
  bountyCreated: boolean;
  reporterId?: string;
}

export interface PlaceReviewRecord {
  id: string;
  placeId: string;
  userId: string;
  author: string;
  text: string;
  rating: number;
  createdAt: string;
}

export interface CheckInRecord {
  id: string;
  placeId: string;
  userId: string;
  note?: string;
  createdAt: string;
}

export interface SavedPlaceRecord {
  userId: string;
  placeId: string;
  createdAt: string;
}

export interface UserActivity {
  savedPlaceIds: string[];
  recentPlaceIds: string[];
  reviews: PlaceReviewRecord[];
  checkIns: CheckInRecord[];
}
