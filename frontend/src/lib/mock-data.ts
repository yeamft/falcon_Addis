import place1 from "@/assets/place-1.jpg";
import place2 from "@/assets/place-2.jpg";
import place3 from "@/assets/place-3.jpg";
import place4 from "@/assets/place-4.jpg";
import event1 from "@/assets/event-1.jpg";
import cp1 from "@/assets/checkpoint-1.jpg";
import cp2 from "@/assets/checkpoint-2.jpg";
import cp3 from "@/assets/checkpoint-3.jpg";

export type Difficulty = "easy" | "moderate" | "tricky";
import type { DestinationType } from "@/lib/categories";
import type { GoodFor, PlacePrice } from "@/lib/api-client";
import { spendBand } from "@/lib/pricing";
import { demoDestinations, demoEvents } from "@/lib/demo-listings";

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
  checkpoints: Checkpoint[];
  eventDate?: string;
  eventPrice?: string;
  /** Structured prices from the API; empty until real pricing is added for the place. */
  prices?: PlacePrice[];
  address?: string;
  phone?: string;
  website?: string;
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

const baseCheckpoints: Checkpoint[] = [
  {
    id: "c1",
    title: "Start at Edna Mall",
    instruction: "Face Dashen Bank with Edna Mall behind you.",
    instructionAm: "ኢድና ሞል በጀትባው ዳሽን ባንክ ይመልከቱ።",
    landmark: "Edna Mall, Bole",
    image: cp1,
  },
  {
    id: "c2",
    title: "Walk down the side street",
    instruction: "Take the small road beside Dashen Bank, past the kiosks.",
    instructionAm: "ዳሽን ባንክ ያለፍኩትን ትንሽ መንገድ ይዘው ይሂዱ።",
    landmark: "Antika shop on your left",
    image: cp2,
  },
  {
    id: "c3",
    title: "Wooden door, you're here",
    instruction: "Look for the wooden door with the red sign — that's the entrance.",
    instructionAm: "ቀይ ምልክት ያለውን የእንጨት በር ይፈልጉ።",
    landmark: "Hand-painted Restaurant sign",
    image: cp3,
  },
];

export const destinations: Destination[] = [
  {
    id: "yod-abyssinia",
    type: "restaurant",
    name: "Yod Abyssinia",
    tagline: "Cultural Ethiopian dining with live azmari music",
    neighborhood: "Bole",
    cuisine: "Ethiopian",
    image: place1,
    gallery: [place1, place3, cp3],
    rating: 4.7,
    reviewCount: 1284,
    priceLevel: 2,
    isOpen: true,
    hours: "11:00 – 23:00",
    verifiedAgo: "2 days ago",
    scoutVerified: true,
    difficulty: "easy",
    crowd: "lively",
    tags: ["live music", "groups", "tourist friendly"],
    description:
      "A beloved cultural spot where injera comes with stories. Live azmari music every night, generous shared platters, and warm wooden interiors.",
    nearestLandmark: "Edna Mall",
    walkFromLandmark: "4 min walk",
    lat: 8.9973,
    lng: 38.787,
    checkpoints: baseCheckpoints,
  },
  {
    id: "kaldis-bole",
    type: "cafe",
    name: "Kaldi's Coffee",
    tagline: "Specialty Ethiopian coffee, always reliable",
    neighborhood: "Bole",
    image: place2,
    gallery: [place2, cp2],
    rating: 4.4,
    reviewCount: 902,
    priceLevel: 2,
    isOpen: true,
    hours: "06:30 – 22:00",
    verifiedAgo: "1 day ago",
    scoutVerified: true,
    difficulty: "easy",
    crowd: "packed",
    tags: ["wifi", "breakfast", "to-go"],
    description:
      "The most consistent specialty coffee in Bole. Roast-of-the-day macchiatos, fast wifi, and a quiet upstairs corner most people miss.",
    nearestLandmark: "Friendship Mall",
    walkFromLandmark: "2 min walk",
    lat: 8.9946,
    lng: 38.7903,
    checkpoints: baseCheckpoints.slice(0, 2),
  },
  {
    id: "sky-lounge",
    type: "restaurant",
    name: "Sky Lounge",
    tagline: "Rooftop sunset views over the city",
    neighborhood: "Kazanchis",
    cuisine: "International",
    image: place3,
    gallery: [place3, cp1],
    rating: 4.6,
    reviewCount: 540,
    priceLevel: 3,
    isOpen: true,
    hours: "17:00 – 02:00",
    verifiedAgo: "5 hours ago",
    scoutVerified: true,
    difficulty: "tricky",
    crowd: "lively",
    tags: ["rooftop", "date night", "cocktails"],
    description:
      "Take the unmarked elevator to the 12th floor. The entrance is behind the hotel reception — easy to miss without help.",
    nearestLandmark: "Radisson Blu",
    walkFromLandmark: "Inside the building",
    lat: 9.0132,
    lng: 38.761,
    checkpoints: baseCheckpoints,
  },
  {
    id: "garden-cafe",
    type: "cafe",
    name: "The Garden",
    tagline: "Hidden courtyard café behind a quiet gate",
    neighborhood: "Kazanchis",
    image: place4,
    gallery: [place4, cp2],
    rating: 4.8,
    reviewCount: 312,
    priceLevel: 2,
    isOpen: true,
    hours: "08:00 – 20:00",
    verifiedAgo: "3 days ago",
    scoutVerified: true,
    difficulty: "tricky",
    crowd: "quiet",
    tags: ["garden", "quiet", "brunch"],
    description:
      "A walled garden you'd never guess existed. The gate is unmarked — look for the bougainvillea spilling over a low wall.",
    nearestLandmark: "Italian Embassy",
    walkFromLandmark: "6 min walk",
    lat: 9.0178,
    lng: 38.7592,
    checkpoints: baseCheckpoints,
  },
  {
    id: "national-museum",
    type: "museum",
    name: "National Museum",
    tagline: "Lucy, ancient history, and Ethiopian heritage",
    neighborhood: "Piazza",
    cuisine: "Museum",
    image: place3,
    gallery: [place3, place1],
    rating: 4.5,
    reviewCount: 2100,
    priceLevel: 1,
    isOpen: true,
    hours: "08:30 – 17:00",
    verifiedAgo: "2 days ago",
    scoutVerified: true,
    difficulty: "easy",
    crowd: "quiet",
    tags: ["museum", "history", "attraction"],
    description:
      "Home of Lucy and Ethiopia's archaeological treasures. Quiet galleries, helpful guides.",
    nearestLandmark: "Meskel Square",
    walkFromLandmark: "12 min walk",
    lat: 9.038,
    lng: 38.758,
    checkpoints: baseCheckpoints.slice(0, 2),
  },
  {
    id: "entoto-park",
    type: "park",
    name: "Entoto Park",
    tagline: "Forest trails and city views from the hills",
    neighborhood: "Entoto",
    image: place4,
    gallery: [place4, cp1],
    rating: 4.6,
    reviewCount: 890,
    priceLevel: 2,
    isOpen: true,
    hours: "06:00 – 20:00",
    verifiedAgo: "1 day ago",
    scoutVerified: true,
    difficulty: "moderate",
    crowd: "lively",
    tags: ["park", "nature", "attraction"],
    description: "Eucalyptus forest walks with panoramic views over Addis. Best on clear mornings.",
    nearestLandmark: "Entoto Maryam",
    walkFromLandmark: "Shuttle or taxi",
    lat: 9.08,
    lng: 38.74,
    checkpoints: baseCheckpoints,
  },
  {
    id: "merkato-spice",
    type: "market",
    name: "Merkato Spice Market",
    tagline: "Africa's largest open market — spices, textiles, everything",
    neighborhood: "Merkato",
    image: place2,
    gallery: [place2],
    rating: 4.3,
    reviewCount: 456,
    priceLevel: 1,
    isOpen: true,
    hours: "07:00 – 18:00",
    verifiedAgo: "Today",
    scoutVerified: true,
    difficulty: "tricky",
    crowd: "packed",
    tags: ["market", "shopping", "local"],
    description:
      "Navigate with a scout — easy to get turned around. Incredible berbere and coffee stalls.",
    nearestLandmark: "Merkato bus station",
    walkFromLandmark: "5 min walk",
    lat: 9.03,
    lng: 38.735,
    checkpoints: baseCheckpoints,
  },
  {
    id: "tomoca",
    type: "cafe",
    name: "Tomoca Coffee",
    tagline: "Historic Piazza roaster since 1953",
    neighborhood: "Piazza",
    image: place2,
    gallery: [place2, cp2],
    rating: 4.8,
    reviewCount: 3200,
    priceLevel: 1,
    isOpen: true,
    hours: "06:00 – 21:00",
    verifiedAgo: "5 hours ago",
    scoutVerified: true,
    difficulty: "easy",
    crowd: "packed",
    tags: ["coffee", "historic"],
    description: "Standing-room-only macchiato bar. The smell alone is worth the trip.",
    nearestLandmark: "Piazza roundabout",
    walkFromLandmark: "1 min walk",
    lat: 9.034,
    lng: 38.752,
    checkpoints: baseCheckpoints.slice(0, 2),
  },
  {
    id: "addis-university-cafe",
    type: "cafe",
    name: "4 Kilo Campus Café",
    tagline: "Student-friendly study spot near the university",
    neighborhood: "4 Kilo",
    image: place1,
    gallery: [place1],
    rating: 4.2,
    reviewCount: 412,
    priceLevel: 1,
    isOpen: true,
    hours: "07:00 – 22:00",
    verifiedAgo: "3 days ago",
    scoutVerified: false,
    difficulty: "easy",
    crowd: "lively",
    tags: ["wifi", "study", "university"],
    description: "Quiet upstairs room, reliable wifi, affordable lunch platters.",
    nearestLandmark: "Addis Ababa University",
    walkFromLandmark: "3 min walk",
    lat: 9.04,
    lng: 38.762,
    checkpoints: baseCheckpoints.slice(0, 2),
  },
  {
    id: "sheraton-lounge",
    type: "hotel",
    name: "Sheraton Addis Lounge",
    tagline: "Upscale hotel dining and cocktails",
    neighborhood: "Kazanchis",
    cuisine: "International",
    image: place3,
    gallery: [place3],
    rating: 4.5,
    reviewCount: 678,
    priceLevel: 4,
    isOpen: true,
    hours: "12:00 – 01:00",
    verifiedAgo: "1 week ago",
    scoutVerified: true,
    difficulty: "easy",
    crowd: "quiet",
    tags: ["hotel", "cocktails", "date night"],
    description: "Polished hotel lounge with live piano weekends. Dress smart-casual.",
    nearestLandmark: "Sheraton Addis",
    walkFromLandmark: "Lobby level",
    lat: 9.012,
    lng: 38.765,
    checkpoints: baseCheckpoints.slice(0, 2),
  },
  ...demoDestinations,
];

export const events: Destination[] = [
  {
    id: "jazz-night",
    type: "event",
    name: "Mulatu Astatke Tribute Night",
    tagline: "Ethio-jazz live at African Jazz Village",
    neighborhood: "Hilton District",
    image: event1,
    gallery: [event1, place3],
    rating: 4.9,
    reviewCount: 87,
    priceLevel: 3,
    isOpen: true,
    hours: "Doors 20:00",
    verifiedAgo: "1 hour ago",
    scoutVerified: true,
    difficulty: "moderate",
    crowd: "packed",
    tags: ["live music", "jazz", "tonight"],
    description:
      "An intimate tribute to the father of Ethio-jazz. Limited seating — arrive by 19:30. The entrance is through the Ghion Hotel basement.",
    nearestLandmark: "Ghion Hotel",
    walkFromLandmark: "Hotel basement",
    lat: 9.0206,
    lng: 38.7617,
    checkpoints: baseCheckpoints,
    eventDate: "Tonight · 20:00",
    eventPrice: "500 ETB",
  },
  {
    id: "rooftop-mix",
    type: "event",
    name: "Sunset Rooftop Sessions",
    tagline: "DJ Rophnan b2b local talent",
    neighborhood: "Bole",
    image: place3,
    gallery: [place3],
    rating: 4.7,
    reviewCount: 156,
    priceLevel: 3,
    isOpen: true,
    hours: "Doors 17:00",
    verifiedAgo: "Today",
    scoutVerified: true,
    difficulty: "easy",
    crowd: "packed",
    tags: ["dj", "rooftop", "saturday"],
    description:
      "Weekly sunset to midnight rooftop session. Best to arrive before sunset for the skyline.",
    nearestLandmark: "Bole Medhanealem",
    walkFromLandmark: "3 min walk",
    lat: 8.9936,
    lng: 38.7871,
    checkpoints: baseCheckpoints,
    eventDate: "Sat · 17:00",
    eventPrice: "300 ETB",
  },
  ...demoEvents,
];

export const allItems = [...destinations, ...events];

export function getById(id: string): Destination | undefined {
  return allItems.find((d) => d.id === id);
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
