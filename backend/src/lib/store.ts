import bcrypt from "bcryptjs";
import type {
  AuthUser,
  Bounty,
  BusinessListing,
  CheckInRecord,
  Place,
  PlacePrice,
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

type StoredPrice = Omit<PlacePrice, "isStale">;

let seedPriceCounter = 0;
/** Sample prices: illustrative only, so they start unverified until a scout or owner confirms them. */
function seedPrice(
  p: Pick<StoredPrice, "placeId" | "label" | "pricingType" | "minPrice" | "maxPrice" | "unit"> &
    Partial<Omit<StoredPrice, "id" | "createdAt" | "updatedAt">>,
): StoredPrice {
  const t = now();
  seedPriceCounter += 1;
  return {
    id: `price-seed-${seedPriceCounter}`,
    currency: "ETB",
    audience: "all",
    isOptional: false,
    verificationStatus: "unverified",
    source: "admin",
    notes: "Sample price, not yet verified.",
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
  // A small demo queue so the admin dashboard has real work to show.
  roleApplications: [
    {
      id: "app-demo-1",
      name: "Hanna Bekele",
      email: "hanna@lalibela-kitchen.example",
      passwordHash: businessHash,
      requestedRole: "business",
      organizationName: "Lalibela Kitchen",
      phone: "+251 91 555 0101",
      neighborhood: "Bole",
      notes: "Family restaurant near Edna Mall. We'd like to list our menu prices.",
      status: "pending",
      createdAt: new Date(Date.now() - 2 * 3600_000).toISOString(),
    },
  ] as RoleApplication[],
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
    seedPlace({ id: "national-museum", name: "National Museum", neighborhood: "Piazza", category: "Museum" }),
    seedPlace({ id: "entoto-park", name: "Entoto Park", neighborhood: "Entoto", category: "Park" }),
    seedPlace({ id: "merkato-spice", name: "Merkato Spice Market", neighborhood: "Merkato", category: "Market" }),
    seedPlace({ id: "tomoca", name: "Tomoca Coffee", neighborhood: "Piazza", category: "Cafe" }),
    seedPlace({
      id: "jazz-night",
      name: "Mulatu Astatke Tribute Night",
      neighborhood: "Hilton District",
      category: "Event",
      ownerId: "u-organizer-1",
      eventDate: "Tonight · 20:00",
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
    seedPlace({
      id: "abuna-petros-cafe",
      name: "Abuna Petros Corner Café",
      neighborhood: "Piazza",
      category: "Cafe",
      description: "Small coffee stand added by a scout; needs review before it goes live.",
      ownerId: "u-scout-1",
      status: "pending",
    }),
  ] as Place[],
  placePrices: [
    seedPrice({ placeId: "yod-abyssinia", label: "Dinner with cultural show", pricingType: "MENU_BASED", minPrice: 450, maxPrice: 900, unit: "person" }),
    seedPrice({ placeId: "kaldis-bole", label: "Coffee and a snack", pricingType: "MENU_BASED", minPrice: 120, maxPrice: 350, unit: "person" }),
    seedPrice({ placeId: "sky-lounge", label: "Dinner and drinks", pricingType: "RANGE", minPrice: 900, maxPrice: 2000, unit: "person", weekendMinPrice: 1100, weekendMaxPrice: 2400 }),
    seedPrice({ placeId: "garden-cafe", label: "Brunch", pricingType: "MENU_BASED", minPrice: 100, maxPrice: 300, unit: "person" }),
    seedPrice({ placeId: "national-museum", label: "Entrance", pricingType: "FIXED", minPrice: 10, maxPrice: 10, unit: "person", audience: "local" }),
    seedPrice({ placeId: "national-museum", label: "Entrance", pricingType: "FIXED", minPrice: 200, maxPrice: 200, unit: "person", audience: "foreign" }),
    seedPrice({ placeId: "national-museum", label: "Guide", pricingType: "PER_GROUP", minPrice: 300, maxPrice: 500, unit: "group", groupSize: 10, isOptional: true }),
    seedPrice({ placeId: "entoto-park", label: "Entrance", pricingType: "PER_PERSON", minPrice: 100, maxPrice: 100, unit: "person", audience: "adult" }),
    seedPrice({ placeId: "entoto-park", label: "Entrance", pricingType: "PER_PERSON", minPrice: 50, maxPrice: 50, unit: "person", audience: "child" }),
    seedPrice({ placeId: "entoto-park", label: "Horse riding", pricingType: "PER_HOUR", minPrice: 300, maxPrice: 400, unit: "hour", isOptional: true }),
    seedPrice({ placeId: "merkato-spice", label: "Entrance", pricingType: "FREE", minPrice: 0, maxPrice: 0, unit: "visit", notes: "Free to walk around; shopping is optional. Sample price, not yet verified." }),
    seedPrice({ placeId: "tomoca", label: "Coffee", pricingType: "MENU_BASED", minPrice: 60, maxPrice: 200, unit: "person" }),
    seedPrice({ placeId: "addis-university-cafe", label: "Coffee and a snack", pricingType: "MENU_BASED", minPrice: 40, maxPrice: 150, unit: "person" }),
    seedPrice({ placeId: "sheraton-lounge", label: "Standard room", pricingType: "PER_NIGHT", minPrice: 18000, maxPrice: 30000, unit: "night" }),
    seedPrice({ placeId: "sheraton-lounge", label: "Lounge drinks", pricingType: "MENU_BASED", minPrice: 600, maxPrice: 1500, unit: "person" }),
    seedPrice({ placeId: "jazz-night", label: "Ticket", pricingType: "FIXED", minPrice: 500, maxPrice: 500, unit: "person" }),
    seedPrice({ placeId: "rooftop-mix", label: "Ticket", pricingType: "FIXED", minPrice: 300, maxPrice: 300, unit: "person" }),
  ] as StoredPrice[],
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
      status: "submitted",
      claimedBy: "u-scout-1",
      placeId: "merkato-spice",
    },
  ] as Bounty[],
  scoutSubmissions: [
    {
      id: "sub-demo-1",
      bountyId: "b-3",
      scoutId: "u-scout-1",
      note: "Spice section open 07:30–18:30, Mon–Sat. Closed Sundays. Photo of the sign attached.",
      status: "pending",
    },
  ] as ScoutSubmission[],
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
  reports: [
    {
      id: "r-demo-1",
      placeId: "kaldis-bole",
      type: "hours",
      message: "Closes at 21:00 now, not 22:00.",
      createdAt: new Date(Date.now() - 45 * 60_000).toISOString(),
      bountyCreated: false,
      status: "open",
    },
    {
      id: "r-demo-2",
      placeId: "entoto-park",
      type: "price",
      message: "Entrance is 150 ETB for adults since last month.",
      createdAt: new Date(Date.now() - 5 * 3600_000).toISOString(),
      bountyCreated: false,
      status: "open",
    },
    {
      id: "r-demo-3",
      placeId: "tomoca",
      type: "navigation",
      message: "Entrance moved to the side street; the map pin points to the old door.",
      createdAt: new Date(Date.now() - 26 * 3600_000).toISOString(),
      bountyCreated: false,
      status: "open",
    },
  ] as ReportIssue[],
  savedPlaces: [] as SavedPlaceRecord[],
  placeReviews: [] as PlaceReviewRecord[],
  checkIns: [] as CheckInRecord[],
};
