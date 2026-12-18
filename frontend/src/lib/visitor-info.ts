import type { GoodFor } from "@/lib/api-client";

/** Labels for the "good for" tags, in display order. */
export const GOOD_FOR_LABEL: Record<GoodFor, string> = {
  couples: "Couples",
  romantic: "Romantic",
  working: "Working",
  family: "Family-friendly",
  birthday: "Birthdays",
  groups: "Groups",
};
export const GOOD_FOR = Object.keys(GOOD_FOR_LABEL) as GoodFor[];

export const PARKING_LABEL = {
  none: "No parking",
  street: "Street parking",
  free: "Free parking",
  paid: "Paid parking",
} as const;

export const WIFI_LABEL = {
  none: "No Wi-Fi",
  slow: "Slow Wi-Fi",
  good: "Good Wi-Fi",
  fast: "Fast Wi-Fi",
} as const;

/** "12 Dec 2026" in Addis Ababa time. */
export function verifiedDate(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Addis_Ababa",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(iso));
}
