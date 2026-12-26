export type Difficulty = "easy" | "moderate" | "tricky";
import type { DestinationType } from "@/lib/categories";
import type { GoodFor, PlacePrice } from "@/lib/api-client";
import { spendBand } from "@/lib/pricing";

export type { DestinationType };

export interface Checkpoint {
  id: string;
  title: string;
  titleAm?: string;
  instruction: string;
  instructionAm?: string;
  landmark: string;
  image: string;
}

export interface Destination {
  id: string;
  type: DestinationType;
  name: string;
  tagline: string;
  neighborhood: string;
  cuisine?: string;
  image: string;
  gallery: string[];
  rating: number;
  reviewCount: number;
  priceLevel: 1 | 2 | 3 | 4;
  /** True when priceLevel is a placeholder: no structured prices and no curated level. */
  priceIsGuess?: boolean;
  /**
   * True for places known only from the API: hours, crowd, how hard it is to find and the
   * landmark are placeholders, so detail pages hide them.
   */
  placeholderInfo?: boolean;
  isOpen: boolean;
  hours: string;
  verifiedAgo: string;
  scoutVerified: boolean;
  difficulty: Difficulty;
  crowd: "quiet" | "lively" | "packed";
  tags: string[];
  description: string;
  nearestLandmark: string;
  walkFromLandmark: string;
  lat: number;
  lng: number;
  /** False when lat/lng are a stand-in (the listing has no coordinates): keep it off the map. */
  hasCoords?: boolean;
  /** The listing's own map link (e.g. a Google Maps place), preferred for directions. */
  mapUrl?: string;
  checkpoints: Checkpoint[];
  eventDate?: string;
  eventPrice?: string;
  /** Structured prices from the API; empty until real pricing is added for the place. */
  prices?: PlacePrice[];
  address?: string;
  phone?: string;
  website?: string;
  /** When it was added to the site (ISO). */
  addedAt?: string;
  goodFor?: GoodFor[];
  parking?: "none" | "street" | "free" | "paid";
  wifi?: "none" | "slow" | "good" | "fast";
  phoneVerifiedAt?: string;
  lastVerifiedAt?: string;
  /** Credit per gallery image (same order); null where none is needed. */
  imageCredits?: ({ author: string; license: string; page: string } | null)[];
  /** Set for listings imported from an open dataset, for the attribution line. */
  source?: string;
  sourceLicense?: string;
}

export const popularAreas = [
  { name: "Piassa", count: 89, vibe: "Historic, lively", lat: 9.03, lng: 38.75 },
  { name: "Merkato", count: 56, vibe: "Busy, markets", lat: 9.03, lng: 38.735 },
  { name: "Entoto", count: 34, vibe: "Nature, views", lat: 9.08, lng: 38.74 },
  { name: "4 Kilo", count: 72, vibe: "Universities, cafes", lat: 9.04, lng: 38.76 },
] as const;

export const quickCategories = [
  {
    id: "restaurants",
    label: "Restaurants",
    chip: "Restaurants",
    tone: "tan" as const,
    icon: "utensils",
  },
  { id: "hotels", label: "Hotels", chip: "Hotels", tone: "tan" as const, icon: "hotel" },
  {
    id: "attractions",
    label: "Attractions",
    chip: "Attractions",
    tone: "green" as const,
    icon: "landmark",
  },
  { id: "coffee", label: "Coffee", chip: "Cafés", tone: "tan" as const, icon: "coffee" },
  { id: "parks", label: "Parks", chip: "Parks", tone: "green" as const, icon: "trees" },
  { id: "nightlife", label: "Nightlife", chip: "Nightlife", tone: "brown" as const, icon: "moon" },
  { id: "markets", label: "Markets", chip: "Markets", tone: "brown" as const, icon: "store" },
  { id: "pools", label: "Pools & resorts", chip: "Pools", tone: "green" as const, icon: "waves" },
  {
    id: "fun",
    label: "Fun & games",
    chip: "Entertainment",
    tone: "brown" as const,
    icon: "gamepad",
  },
  { id: "tours", label: "Tours", chip: "Tours", tone: "tan" as const, icon: "map" },
] as const;

export const neighborhoods = [
  { name: "Bole", count: 124, vibe: "Modern, walkable", lat: 8.995, lng: 38.79 },
  { name: "Kazanchis", count: 67, vibe: "Quiet, hidden gems", lat: 9.015, lng: 38.76 },
  { name: "Piazza", count: 89, vibe: "Historic, lively", lat: 9.03, lng: 38.75 },
  { name: "4 Kilo", count: 72, vibe: "Universities, cafes", lat: 9.04, lng: 38.76 },
  { name: "Sarbet", count: 45, vibe: "Local, authentic", lat: 8.98, lng: 38.74 },
  { name: "CMC", count: 38, vibe: "Family, residential", lat: 8.99, lng: 38.81 },
  { name: "Mexico", count: 56, vibe: "Busy, transit hub", lat: 9.01, lng: 38.8 },
  { name: "Megenagna", count: 61, vibe: "Commercial, lively", lat: 9.02, lng: 38.82 },
  { name: "Hilton District", count: 41, vibe: "Hotels, nightlife", lat: 9.02, lng: 38.76 },
];

const VERIFIED_WITHIN_MS = 90 * 24 * 3600 * 1000;

/** Checked by the team in the last 90 days (sample places: their "verified" label). */
function recentlyVerified(d: Destination): boolean {
  if (d.lastVerifiedAt)
    return Date.now() - new Date(d.lastVerifiedAt).getTime() < VERIFIED_WITHIN_MS;
  return ["hour", "Today", "1 day ago", "5 hours ago"].some((v) => d.verifiedAgo.includes(v));
}

export function filterDestinations(
  items: Destination[],
  opts: {
    query?: string;
    chip?: string;
    quickCategory?: string | null;
    neighborhood?: string | null;
    priceLevel?: number | null;
    openNow?: boolean;
    recentlyVerified?: boolean;
    cashOnly?: boolean;
    vibe?: string | null;
    goodFor?: string | null;
  },
): Destination[] {
  const q = (opts.query ?? "").trim().toLowerCase();
  const quick = quickCategories.find((c) => c.id === opts.quickCategory);
  const effectiveChip = quick?.chip ?? opts.chip;

  return items.filter((d) => {
    if (opts.neighborhood && d.neighborhood !== opts.neighborhood) return false;
    if (opts.openNow && !d.isOpen) return false;
    if (opts.priceLevel && spendBand(d) !== opts.priceLevel) return false;
    if (opts.cashOnly && spendBand(d) !== 1) return false;
    if (opts.vibe && d.crowd !== opts.vibe) return false;
    if (opts.goodFor && !d.goodFor?.includes(opts.goodFor as GoodFor)) return false;
    if (opts.recentlyVerified && !recentlyVerified(d)) return false;
    if (q) {
      const hay = [d.name, d.tagline, d.neighborhood, ...d.tags].join(" ").toLowerCase();
      if (!hay.includes(q)) return false;
    }
    switch (effectiveChip) {
      case "Restaurants":
        return d.type === "restaurant";
      case "Cafés":
        return d.type === "cafe";
      case "Events":
        return d.type === "event";
      case "Hidden gems":
        return d.difficulty === "tricky";
      case "Open now":
        return d.isOpen;
      case "Hotels":
        return d.type === "hotel" || d.type === "resort" || d.tags.includes("hotel");
      case "Attractions":
        return (
          d.type === "museum" ||
          d.type === "attraction" ||
          d.tags.some((t) => ["museum", "attraction", "historic"].includes(t))
        );
      case "Parks":
        return d.type === "park" || d.tags.includes("park") || d.tags.includes("nature");
      case "Nightlife":
        return d.tags.some((t) => ["live music", "dj", "rooftop", "cocktails"].includes(t));
      case "Markets":
        return d.type === "market" || d.tags.includes("market") || d.tags.includes("shopping");
      case "Pools":
        return d.type === "pool" || d.type === "resort" || d.tags.includes("pool");
      case "Entertainment":
        return d.type === "entertainment";
      case "Tours":
        return d.scoutVerified && d.difficulty !== "easy";
      default:
        return effectiveChip !== "Events";
    }
  });
}
