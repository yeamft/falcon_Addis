import type { LucideIcon } from "lucide-react";
import { Baby, Drama, Laugh, Music, Sparkles, Store, Trophy, UtensilsCrossed } from "lucide-react";
import type { Destination } from "@/lib/mock-data";

export type EventCategoryId =
  | "music"
  | "nightlife"
  | "comedy"
  | "arts"
  | "markets"
  | "food"
  | "sports"
  | "family";

export interface EventCategory {
  id: EventCategoryId;
  label: string;
  icon: LucideIcon;
  /** Tags that put an event in this category; the first matching category wins. */
  tags: string[];
}

export const EVENT_CATEGORIES: EventCategory[] = [
  { id: "music", label: "Music", icon: Music, tags: ["live music", "jazz", "concert", "band"] },
  { id: "comedy", label: "Comedy", icon: Laugh, tags: ["comedy", "stand-up"] },
  {
    id: "arts",
    label: "Arts & culture",
    icon: Drama,
    tags: ["art", "exhibition", "theatre", "film", "poetry", "culture"],
  },
  { id: "markets", label: "Markets & fairs", icon: Store, tags: ["market", "fair", "bazaar"] },
  {
    id: "food",
    label: "Food & drink",
    icon: UtensilsCrossed,
    tags: ["food", "coffee ceremony", "tasting", "brunch"],
  },
  {
    id: "sports",
    label: "Sports & outdoors",
    icon: Trophy,
    tags: ["run", "sports", "hike", "football"],
  },
  { id: "family", label: "Family", icon: Baby, tags: ["family", "kids"] },
  {
    id: "nightlife",
    label: "Nightlife",
    icon: Sparkles,
    tags: ["dj", "nightlife", "club", "party"],
  },
];

/**
 * The category an event belongs to, from its tags. Specific categories are checked first and
 * nightlife last, so "comedy, nightlife" counts as comedy; no match counts as nightlife.
 */
export function eventCategoryOf(e: Pick<Destination, "tags">): EventCategoryId {
  const tags = e.tags.map((t) => t.toLowerCase());
  return EVENT_CATEGORIES.find((c) => c.tags.some((t) => tags.includes(t)))?.id ?? "nightlife";
}

export const EVENT_CATEGORY_LABEL = Object.fromEntries(
  EVENT_CATEGORIES.map((c) => [c.id, c.label]),
) as Record<EventCategoryId, string>;

/** "Tonight · 20:00" → true. The event's own date wins over a "tonight" tag. */
export function isTonight(e: Pick<Destination, "eventDate" | "tags">): boolean {
  return e.eventDate ? e.eventDate.toLowerCase().includes("tonight") : e.tags.includes("tonight");
}

/** Saturday or Sunday events ("Sat · 10:00", "Sun · 15:00"). */
export function isWeekend(e: Pick<Destination, "eventDate">): boolean {
  return /^(sat|sun)/i.test(e.eventDate ?? "");
}

export function isFreeEvent(e: Pick<Destination, "eventPrice">): boolean {
  return /free/i.test(e.eventPrice ?? "");
}
