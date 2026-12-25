/**
 * Extra detail for a place (menu, services, seating, vibe, tips) — only what has been
 * written for that specific place in PLACE_PROFILES. Nothing is generated from the
 * category or price level: a place without a profile simply shows fewer sections.
 */
import type { Destination } from "@/lib/mock-data";
import { PLACE_PROFILES, type MenuItem, type PlaceService } from "@/lib/place-profiles";

export type { MenuItem, PlaceService };

export interface PlaceDetails {
  menu: MenuItem[];
  menuNote?: string;
  services: PlaceService[];
  vibe?: {
    crowd?: string;
    noise?: string;
    atmosphere?: string;
    music?: string;
    bestFor?: string[];
  };
  seating?: Partial<{
    summary: string;
    indoor: string;
    outdoor: string;
    capacity: string;
    reservations: string;
    waitTime: string;
  }>;
  goodToKnow: string[];
  dressCode?: string;
}

/** Curated details for the place, or null when nobody has written any. */
export function curatedDetails(d: Pick<Destination, "id">): PlaceDetails | null {
  const profile = PLACE_PROFILES[d.id];
  if (!profile) return null;
  const vibe = profile.vibe && Object.values(profile.vibe).some(Boolean) ? profile.vibe : undefined;
  const seating =
    profile.seating && Object.values(profile.seating).some(Boolean) ? profile.seating : undefined;
  return {
    menu: profile.menu ?? [],
    menuNote: profile.menuNote,
    services: profile.services ?? [],
    vibe,
    seating,
    goodToKnow: profile.goodToKnow ?? [],
    dressCode: profile.dressCode,
  };
}

export function menuByCategory(menu: MenuItem[]): Record<string, MenuItem[]> {
  return menu.reduce<Record<string, MenuItem[]>>((acc, item) => {
    (acc[item.category] ??= []).push(item);
    return acc;
  }, {});
}

/** The listing's own map link, then coordinates when real, otherwise a search by name and area. */
export function googleMapsHref(
  d: Pick<Destination, "name" | "neighborhood" | "lat" | "lng" | "placeholderInfo" | "mapUrl">,
) {
  if (d.mapUrl && /^https:\/\//.test(d.mapUrl)) return d.mapUrl;
  const query = d.placeholderInfo
    ? `${d.name}, ${d.neighborhood}, Addis Ababa`
    : `${d.lat},${d.lng}`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

/**
 * Splits a description into its text, opening hours and extra phone numbers. The places list
 * stores the last two as sentences: "… Hours: Mon–Sat 08:00–22:00. Also: +2519…, +2519…."
 */
export function splitDescription(description: string): {
  about: string;
  hours: string[];
  phones: string[];
} {
  const hours = description.match(/\bHours: ([^.]*\d{2}:\d{2}[^.]*)\./);
  const also = description.match(/\bAlso: (\+?\d[\d\s+,]*)\./);
  let about = description;
  for (const found of [hours, also]) if (found) about = about.replace(found[0], "");
  const list = (found: RegExpMatchArray | null) =>
    found ? found[1].split(",").map((x) => x.trim()) : [];
  return { about: about.replace(/\s+/g, " ").trim(), hours: list(hours), phones: list(also) };
}
