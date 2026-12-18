/**
 * Place categories, shared by the catalog, map, filters and listing forms.
 * Keep PLACE_CATEGORIES / EVENT_CATEGORIES in step with backend/src/types.ts.
 */

export type DestinationType =
  | "restaurant"
  | "cafe"
  | "hotel"
  | "park"
  | "museum"
  | "resort"
  | "entertainment"
  | "pool"
  | "attraction"
  | "market"
  | "event";

/** Category names as stored by the API, mapped to the app's destination type. */
export const CATEGORY_TO_TYPE = {
  Restaurant: "restaurant",
  Cafe: "cafe",
  Hotel: "hotel",
  Park: "park",
  Museum: "museum",
  Resort: "resort",
  Entertainment: "entertainment",
  "Swimming pool": "pool",
  Attraction: "attraction",
  Market: "market",
} as const satisfies Record<string, Exclude<DestinationType, "event">>;

export const PLACE_CATEGORIES = Object.keys(CATEGORY_TO_TYPE) as (keyof typeof CATEGORY_TO_TYPE)[];
export const EVENT_CATEGORIES = [
  "Event",
  "Live music",
  "Nightlife",
  "Comedy",
  "Arts & culture",
  "Festival",
  "Food & drink",
  "Sports",
  "Family",
  "Pop-up market",
  "Conference",
  "Workshop",
] as const;

/** Plural labels for filters, in display order. */
export const TYPE_LABELS: Record<DestinationType, string> = {
  restaurant: "Restaurants",
  cafe: "Cafés",
  hotel: "Hotels",
  park: "Parks",
  museum: "Museums",
  resort: "Resorts",
  entertainment: "Entertainment",
  pool: "Pools",
  attraction: "Attractions",
  market: "Markets",
  event: "Events",
};

/** Singular labels for cards and headers. */
export const TYPE_LABEL: Record<DestinationType, string> = {
  restaurant: "Restaurant",
  cafe: "Café",
  hotel: "Hotel",
  park: "Park",
  museum: "Museum",
  resort: "Resort",
  entertainment: "Entertainment",
  pool: "Swimming pool",
  attraction: "Attraction",
  market: "Market",
  event: "Event",
};

/** Types where people sit down to eat or drink (menus, table service, group dining). */
export function isFoodVenue(type: DestinationType): boolean {
  return type === "restaurant" || type === "cafe";
}

/**
 * Works out a destination type from a free-text API category.
 * Exact category names win; otherwise keywords catch older or custom categories.
 */
export function categoryToType(category: string, kind?: "place" | "event"): DestinationType {
  if (kind === "event") return "event";
  const exact = CATEGORY_TO_TYPE[category as keyof typeof CATEGORY_TO_TYPE];
  if (exact) return exact;
  const c = category.toLowerCase();
  if (
    (EVENT_CATEGORIES as readonly string[]).some((e) => e.toLowerCase() === c) ||
    c.includes("event")
  ) {
    return "event";
  }
  if (c.includes("cafe") || c.includes("café") || c.includes("coffee")) return "cafe";
  if (c.includes("hotel") || c.includes("lodge")) return "hotel";
  if (c.includes("museum") || c.includes("gallery")) return "museum";
  if (c.includes("park") || c.includes("garden")) return "park";
  if (c.includes("resort")) return "resort";
  if (c.includes("pool") || c.includes("swim")) return "pool";
  if (c.includes("market")) return "market";
  if (c.includes("game") || c.includes("cinema") || c.includes("entertain")) return "entertainment";
  if (c.includes("attraction") || c.includes("landmark") || c.includes("monument"))
    return "attraction";
  return "restaurant";
}
