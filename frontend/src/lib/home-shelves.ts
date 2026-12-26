/**
 * Rows shown on the home page when nothing is searched: a few themed, scrollable
 * lists so people can browse without having to choose filters first.
 */
import type { DestinationType } from "@/lib/categories";
import type { Destination } from "@/lib/mock-data";
import { frontRank } from "@/lib/places-catalog";
import { estimateStop, withCostDefaults } from "@/lib/trip-cost";

export interface HomeShelf {
  id: string;
  title: string;
  subtitle: string;
  items: Destination[];
  /** Quick category to apply for "See all"; events link to /events instead. */
  quickCategory?: string;
}

const SHELF_SIZE = 10;
const BUDGET_LIMIT_ETB = 300;

const byRating = (a: Destination, b: Destination) =>
  b.reviewCount > 0 && a.reviewCount > 0 ? b.rating - a.rating : b.reviewCount - a.reviewCount;

const ofTypes = (items: Destination[], types: DestinationType[]) =>
  items.filter((d) => types.includes(d.type)).sort(byRating);

/** Cheapest required cost for one adult: structured prices first, else the price-level guess. */
export function cheapestPerPerson(d: Destination): number {
  return estimateStop(d, withCostDefaults({ adults: 1, children: 0 })).min;
}

export function buildHomeShelves(destinations: Destination[], events: Destination[]): HomeShelf[] {
  // Newest first, with or without a photo.
  const latest = [...destinations]
    .sort(
      (a, b) =>
        frontRank(a.id) - frontRank(b.id) || (b.addedAt ?? "").localeCompare(a.addedAt ?? ""),
    )
    .slice(0, SHELF_SIZE);
  const shelves: HomeShelf[] = [
    {
      id: "latest",
      title: "Latest places",
      subtitle: "New and recently updated",
      items: latest,
    },
    {
      id: "popular",
      title: "Popular right now",
      subtitle: "The best-reviewed places in Addis",
      // Without reviews to rank by, this would mostly repeat the row above.
      items: destinations
        .filter((d) => d.reviewCount > 0 || !latest.includes(d))
        .sort(byRating)
        .slice(0, SHELF_SIZE),
    },
    {
      id: "eat",
      title: "Eat & drink",
      subtitle: "Restaurants and cafés",
      items: ofTypes(destinations, ["restaurant", "cafe"]).slice(0, SHELF_SIZE),
      quickCategory: "restaurants",
    },
    {
      id: "do",
      title: "Things to do",
      subtitle: "Museums, parks, pools, markets and more",
      items: ofTypes(destinations, [
        "museum",
        "park",
        "attraction",
        "market",
        "entertainment",
        "pool",
        "resort",
      ]).slice(0, SHELF_SIZE),
      quickCategory: "attractions",
    },
    {
      id: "stay",
      title: "Places to stay",
      subtitle: "Hotels and lodges",
      items: ofTypes(destinations, ["hotel"]).slice(0, SHELF_SIZE),
      quickCategory: "hotels",
    },
    {
      id: "budget",
      title: `Free or under ${BUDGET_LIMIT_ETB} ETB`,
      subtitle: "Cheapest cost per person",
      items: destinations
        .filter((d) => cheapestPerPerson(d) <= BUDGET_LIMIT_ETB)
        .sort((a, b) => cheapestPerPerson(a) - cheapestPerPerson(b))
        .slice(0, SHELF_SIZE),
    },
    {
      id: "events",
      title: "Happening soon",
      subtitle: "Concerts, fairs and nights out",
      items: events.slice(0, SHELF_SIZE),
    },
  ];
  return shelves.filter((s) => s.items.length > 0);
}
