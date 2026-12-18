/**
 * Demo data for local development: accounts for every role, two tenant organizations,
 * sample places with prices, and a small moderation queue. Runs only when the database
 * has no users, and never in production (see env.seedDemo).
 */
import { count } from "drizzle-orm";
import { hashPassword } from "../lib/password";
import { logger } from "../lib/logger";
import type { Database } from "./client";
import * as s from "./schema";

const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

export const DEMO = {
  admin: id(1),
  business: id(2),
  scout: id(3),
  customer: id(4),
  organizer: id(5),
  bizOrg: id(101),
  eventsOrg: id(102),
} as const;

export async function seedDemoData(db: Database) {
  const [{ n }] = await db.select({ n: count() }).from(s.users);
  if (n > 0) return;

  const [admin, business, scout, customer, organizer] = await Promise.all(
    ["admin123", "business123", "scout123", "customer123", "organizer123"].map(hashPassword),
  );

  await db.transaction(async (tx) => {
    await tx.insert(s.users).values([
      { id: DEMO.admin, name: "Admin User", email: "admin@addiscompass.et", passwordHash: admin, role: "admin" },
      { id: DEMO.business, name: "Business Owner", email: "business@addiscompass.et", passwordHash: business, role: "business", neighborhood: "Bole" },
      { id: DEMO.scout, name: "Scout User", email: "scout@addiscompass.et", passwordHash: scout, role: "scout", neighborhood: "Piazza" },
      { id: DEMO.customer, name: "Abel Tadesse", email: "customer@addiscompass.et", passwordHash: customer, role: "customer", neighborhood: "Bole" },
      { id: DEMO.organizer, name: "Event Organizer", email: "organizer@addiscompass.et", passwordHash: organizer, role: "organizer", neighborhood: "Bole" },
    ]);

    await tx.insert(s.organizations).values([
      { id: DEMO.bizOrg, slug: "bole-hospitality", name: "Bole Hospitality Group", type: "business", neighborhood: "Bole" },
      { id: DEMO.eventsOrg, slug: "addis-live", name: "Addis Live Events", type: "organizer", neighborhood: "Bole" },
    ]);
    await tx.insert(s.organizationMembers).values([
      { organizationId: DEMO.bizOrg, userId: DEMO.business, role: "owner" },
      { organizationId: DEMO.eventsOrg, userId: DEMO.organizer, role: "owner" },
    ]);

    const place = (
      p: Pick<typeof s.places.$inferInsert, "id" | "name" | "neighborhood" | "category"> &
        Partial<typeof s.places.$inferInsert>,
    ): typeof s.places.$inferInsert => ({
      kind: p.category === "Event" ? "event" : "place",
      ...p,
    });
    await tx.insert(s.places).values([
      place({ id: "yod-abyssinia", name: "Yod Abyssinia", neighborhood: "Bole", category: "Restaurant", organizationId: DEMO.bizOrg, createdBy: DEMO.business, description: "Traditional Ethiopian food and cultural music experience." }),
      place({ id: "kaldis-bole", name: "Kaldi's Coffee", neighborhood: "Bole", category: "Cafe", organizationId: DEMO.bizOrg, createdBy: DEMO.business }),
      place({ id: "sky-lounge", name: "Sky Lounge", neighborhood: "Kazanchis", category: "Restaurant" }),
      place({ id: "garden-cafe", name: "The Garden", neighborhood: "Kazanchis", category: "Cafe" }),
      place({ id: "national-museum", name: "National Museum", neighborhood: "Piazza", category: "Museum" }),
      place({ id: "entoto-park", name: "Entoto Park", neighborhood: "Entoto", category: "Park" }),
      place({ id: "merkato-spice", name: "Merkato Spice Market", neighborhood: "Merkato", category: "Market" }),
      place({ id: "tomoca", name: "Tomoca Coffee", neighborhood: "Piazza", category: "Cafe", description: "Historic Addis coffee stop." }),
      place({ id: "jazz-night", name: "Mulatu Astatke Tribute Night", neighborhood: "Hilton District", category: "Event", organizationId: DEMO.eventsOrg, createdBy: DEMO.organizer, eventDate: "Tonight · 20:00", eventPrice: "500 ETB" }),
      place({ id: "rooftop-mix", name: "Sunset Rooftop Sessions", neighborhood: "Bole", category: "Event", organizationId: DEMO.eventsOrg, createdBy: DEMO.organizer, eventDate: "Sat · 17:00", eventPrice: "300 ETB" }),
      place({ id: "addis-university-cafe", name: "4 Kilo Campus Café", neighborhood: "4 Kilo", category: "Cafe" }),
      place({ id: "sheraton-lounge", name: "Sheraton Addis Lounge", neighborhood: "Kazanchis", category: "Hotel" }),
      place({ id: "abuna-petros-cafe", name: "Abuna Petros Corner Café", neighborhood: "Piazza", category: "Cafe", createdBy: DEMO.scout, status: "pending", description: "Small coffee stand added by a scout; needs review before it goes live." }),
    ]);

    type PriceIn = typeof s.placePrices.$inferInsert;
    const price = (p: PriceIn): PriceIn => ({ notes: "Sample price, not yet verified.", ...p });
    await tx.insert(s.placePrices).values([
      price({ placeId: "yod-abyssinia", label: "Dinner with cultural show", pricingType: "MENU_BASED", minPrice: 450, maxPrice: 900, unit: "person" }),
      price({ placeId: "kaldis-bole", label: "Coffee and a snack", pricingType: "MENU_BASED", minPrice: 120, maxPrice: 350, unit: "person" }),
      price({ placeId: "sky-lounge", label: "Dinner and drinks", pricingType: "RANGE", minPrice: 900, maxPrice: 2000, weekendMinPrice: 1100, weekendMaxPrice: 2400, unit: "person" }),
      price({ placeId: "garden-cafe", label: "Brunch", pricingType: "MENU_BASED", minPrice: 100, maxPrice: 300, unit: "person" }),
      price({ placeId: "national-museum", label: "Entrance", pricingType: "FIXED", minPrice: 10, maxPrice: 10, unit: "person", audience: "local" }),
      price({ placeId: "national-museum", label: "Entrance", pricingType: "FIXED", minPrice: 200, maxPrice: 200, unit: "person", audience: "foreign" }),
      price({ placeId: "national-museum", label: "Guide", pricingType: "PER_GROUP", minPrice: 300, maxPrice: 500, unit: "group", groupSize: 10, isOptional: true }),
      price({ placeId: "entoto-park", label: "Entrance", pricingType: "PER_PERSON", minPrice: 100, maxPrice: 100, unit: "person", audience: "adult" }),
      price({ placeId: "entoto-park", label: "Entrance", pricingType: "PER_PERSON", minPrice: 50, maxPrice: 50, unit: "person", audience: "child" }),
      price({ placeId: "entoto-park", label: "Horse riding", pricingType: "PER_HOUR", minPrice: 300, maxPrice: 400, unit: "hour", isOptional: true }),
      price({ placeId: "merkato-spice", label: "Entrance", pricingType: "FREE", minPrice: 0, maxPrice: 0, unit: "visit", notes: "Free to walk around; shopping is optional. Sample price, not yet verified." }),
      price({ placeId: "tomoca", label: "Coffee", pricingType: "MENU_BASED", minPrice: 60, maxPrice: 200, unit: "person" }),
      price({ placeId: "addis-university-cafe", label: "Coffee and a snack", pricingType: "MENU_BASED", minPrice: 40, maxPrice: 150, unit: "person" }),
      price({ placeId: "sheraton-lounge", label: "Standard room", pricingType: "PER_NIGHT", minPrice: 18000, maxPrice: 30000, unit: "night" }),
      price({ placeId: "sheraton-lounge", label: "Lounge drinks", pricingType: "MENU_BASED", minPrice: 600, maxPrice: 1500, unit: "person" }),
      price({ placeId: "jazz-night", label: "Ticket", pricingType: "FIXED", minPrice: 500, maxPrice: 500, unit: "person" }),
      price({ placeId: "rooftop-mix", label: "Ticket", pricingType: "FIXED", minPrice: 300, maxPrice: 300, unit: "person" }),
    ]);

    await tx.insert(s.businessListings).values([
      { placeId: "yod-abyssinia", organizationId: DEMO.bizOrg, isOpen: true, crowd: "lively", powerStatus: "on", wifiStatus: "on", views: 1240, navigations: 89, checkIns: 34 },
      { placeId: "kaldis-bole", organizationId: DEMO.bizOrg, isOpen: true, crowd: "packed", powerStatus: "on", wifiStatus: "on", views: 2100, navigations: 156, checkIns: 78 },
    ]);

    const [, , merkatoBounty] = await tx
      .insert(s.bounties)
      .values([
        { title: "Verify route signage", neighborhood: "Bole", reward: 80 },
        { title: "Photo Entoto Park entrance", neighborhood: "Entoto", reward: 60 },
        { title: "Confirm Merkato market hours", neighborhood: "Merkato", reward: 45, status: "submitted", claimedBy: DEMO.scout, placeId: "merkato-spice" },
      ])
      .returning();
    await tx.insert(s.scoutSubmissions).values({
      bountyId: merkatoBounty.id,
      scoutId: DEMO.scout,
      note: "Spice section open 07:30–18:30, Mon–Sat. Closed Sundays. Photo of the sign attached.",
    });

    const ago = (ms: number) => new Date(Date.now() - ms);
    await tx.insert(s.reports).values([
      { placeId: "kaldis-bole", type: "hours", message: "Closes at 21:00 now, not 22:00.", createdAt: ago(45 * 60_000) },
      { placeId: "entoto-park", type: "price", message: "Entrance is 150 ETB for adults since last month.", createdAt: ago(5 * 3600_000) },
      { placeId: "tomoca", type: "navigation", message: "Entrance moved to the side street; the map pin points to the old door.", createdAt: ago(26 * 3600_000) },
    ]);

    await tx.insert(s.roleApplications).values({
      name: "Hanna Bekele",
      email: "hanna@lalibela-kitchen.example",
      passwordHash: business,
      requestedRole: "business",
      organizationName: "Lalibela Kitchen",
      phone: "+251 91 555 0101",
      neighborhood: "Bole",
      notes: "Family restaurant near Edna Mall. We'd like to list our menu prices.",
      createdAt: ago(2 * 3600_000),
    });
  });

  logger.info("Seeded demo data (admin@addiscompass.et / admin123, business@… / business123, …)");
}
