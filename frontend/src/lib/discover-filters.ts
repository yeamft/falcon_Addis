import type { DiscoverFilters } from "@/types/app";

/** Every discovery filter at its default (the grid/map choice is a preference, so it stays). */
export const CLEARED_FILTERS: Omit<DiscoverFilters, "viewMode"> = {
  query: "",
  chip: "All",
  quickCategory: null,
  neighborhood: null,
  priceLevel: null,
  openNow: false,
  recentlyVerified: false,
  cashOnly: false,
  vibe: null,
  goodFor: null,
};
