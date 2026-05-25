import bcrypt from "bcryptjs";
import type {
  AuthUser,
  Bounty,
  BusinessListing,
  CheckInRecord,
  Place,
  PlaceReviewRecord,
  ReportIssue,
  RoleApplication,
  SavedPlaceRecord,
  ScoutSubmission,
  Trip,
} from "../types";

const adminHash = bcrypt.hashSync("admin123", 10);
const businessHash = bcrypt.hashSync("business123", 10);
const scoutHash = bcrypt.hashSync("scout123", 10);
const customerHash = bcrypt.hashSync("customer123", 10);
const organizerHash = bcrypt.hashSync("organizer123", 10);

const now = () => new Date().toISOString();

function seedPlace(
  p: Pick<Place, "id" | "name" | "neighborhood" | "category"> &
    Partial<Pick<Place, "ownerId" | "description" | "eventDate" | "eventPrice" | "status">>,
): Place {
  const kind = p.category.toLowerCase().includes("event") ? "event" : "place";
  const t = now();
  return {
    kind,
    status: "active",
    description: p.description,
    ownerId: p.ownerId,
    eventDate: p.eventDate,
    eventPrice: p.eventPrice,
    createdAt: t,
    updatedAt: t,
    ...p,
  };
}

export const db = {
  users: [
    {
      id: "u-admin-1",
      name: "Admin User",
      email: "admin@addiscompass.et",
      passwordHash: adminHash,
      role: "admin",
    },
    {
      id: "u-business-1",
      name: "Business Owner",
      email: "business@addiscompass.et",
      passwordHash: businessHash,
      role: "business",
    },
    {
      id: "u-scout-1",
      name: "Scout User",
      email: "scout@addiscompass.et",
      passwordHash: scoutHash,
      role: "scout",
    },
    {
      id: "u-customer-1",
      name: "Abel Tadesse",
      email: "customer@addiscompass.et",
      passwordHash: customerHash,
      role: "customer",
    },
    {
      id: "u-organizer-1",
      name: "Event Organizer",
      email: "organizer@addiscompass.et",
      passwordHash: organizerHash,
      role: "organizer",
    },
  ] as AuthUser[],
  roleApplications: [] as RoleApplication[],
  places: [
    seedPlace({
      id: "yod-abyssinia",
      name: "Yod Abyssinia",
      neighborhood: "Bole",
      category: "Restaurant",
      ownerId: "u-business-1",
    }),
    seedPlace({
      id: "kaldis-bole",
      name: "Kaldi's Coffee",
      neighborhood: "Bole",
      category: "Cafe",
      ownerId: "u-business-1",
    }),
    seedPlace({ id: "sky-lounge", name: "Sky Lounge", neighborhood: "Kazanchis", category: "Restaurant" }),
    seedPlace({ id: "garden-cafe", name: "The Garden", neighborhood: "Kazanchis", category: "Cafe" }),
    seedPlace({ id: "national-museum", name: "National Museum", neighborhood: "Piazza", category: "Attraction" }),
    seedPlace({ id: "entoto-park", name: "Entoto Park", neighborhood: "Entoto", category: "Park" }),
    seedPlace({ id: "merkato-spice", name: "Merkato Spice Market", neighborhood: "Merkato", category: "Market" }),
    seedPlace({ id: "tomoca", name: "Tomoca Coffee", neighborhood: "Piazza", category: "Cafe" }),
    seedPlace({
      id: "jazz-night",
      name: "Mulatu Astatke Tribute Night",
      neighborhood: "Hilton District",
      category: "Event",
      ownerId: "u-organizer-1",
      eventDate: "Fri · 20:00",
      eventPrice: "500 ETB",
    }),
    seedPlace({
      id: "rooftop-mix",
      name: "Sunset Rooftop Sessions",
      neighborhood: "Bole",
      category: "Event",
      ownerId: "u-organizer-1",
      eventDate: "Sat · 17:00",
      eventPrice: "300 ETB",
    }),
    seedPlace({ id: "addis-university-cafe", name: "4 Kilo Campus Café", neighborhood: "4 Kilo", category: "Cafe" }),
    seedPlace({ id: "sheraton-lounge", name: "Sheraton Addis Lounge", neighborhood: "Kazanchis", category: "Hotel" }),
  ] as Place[],
  trips: [] as Trip[],
  bounties: [
    {
      id: "b-1",
      title: "Verify route signage",
      neighborhood: "Bole",
      reward: 80,
      status: "open",
    },
    {
      id: "b-2",
      title: "Photo Entoto Park entrance",
      neighborhood: "Entoto",
      reward: 60,
      status: "open",
    },
    {
      id: "b-3",
      title: "Confirm Merkato market hours",
      neighborhood: "Merkato",
      reward: 45,
      status: "open",
    },
  ] as Bounty[],
  scoutSubmissions: [] as ScoutSubmission[],
  businessListings: [
    {
      placeId: "yod-abyssinia",
      ownerId: "u-business-1",
      isOpen: true,
      crowd: "lively",
      powerStatus: "on",
      wifiStatus: "on",
      views: 1240,
      navigations: 89,
      checkIns: 34,
    },
    {
      placeId: "kaldis-bole",
      ownerId: "u-business-1",
      isOpen: true,
      crowd: "packed",
      powerStatus: "on",
      wifiStatus: "on",
      views: 2100,
      navigations: 156,
      checkIns: 78,
    },
  ] as BusinessListing[],
  reports: [] as ReportIssue[],
  savedPlaces: [] as SavedPlaceRecord[],
  placeReviews: [] as PlaceReviewRecord[],
  checkIns: [] as CheckInRecord[],
};
