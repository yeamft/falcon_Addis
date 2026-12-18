import { useQuery } from "@tanstack/react-query";
import { apiClient, type ApiPlace, type ImageCredit } from "@/lib/api-client";
import { categoryToType } from "@/lib/categories";
import { categoryArt } from "@/lib/category-art";
import { timeAgo } from "@/lib/time-ago";
import { PHOTOS } from "@/lib/place-photos";
import { priceLevelFromPrices } from "@/lib/pricing";
import {
  destinations as mockDestinations,
  events as mockEvents,
  getById as mockGetById,
  type Destination,
} from "@/lib/mock-data";

function apiPlaceType(p: ApiPlace): Destination["type"] {
  return categoryToType(p.category, p.kind);
}

function hashSeed(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0;
  return Math.abs(h);
}

function stubFromApi(place: ApiPlace): Destination {
  const type = apiPlaceType(place);
  const cat = place.category.toLowerCase();
  const seed = hashSeed(place.id);
  // No invented ratings: new places show as "New" until they get reviews.
  const priceLevel = priceLevelFromPrices(place.prices) ?? 2;
  const crowds: Destination["crowd"][] = ["quiet", "lively", "packed"];
  const crowd = crowds[seed % 3];
  const tags = [
    ...new Set(
      cat
        .split(/[\s,/]+/)
        .map((t) => t.trim())
        .filter((t) => t.length > 1),
    ),
  ];
  // The whole category ("live music") and the listing's own tags (e.g. "jazz"), so
  // discovery filters find it.
  tags.push(cat);
  tags.push(...(place.tags ?? []).map((t) => t.toLowerCase()));
  if (type === "event") tags.push("tonight");
  if (cat.includes("museum")) tags.push("museum", "attraction");
  if (cat.includes("market")) tags.push("market", "shopping");
  if (cat.includes("park")) tags.push("park", "nature", "attraction");
  if (cat.includes("cafe") || cat.includes("coffee")) tags.push("wifi");
  if (cat.includes("restaurant") || cat.includes("ethiopian")) tags.push("groups");
  const cuisine = cat.includes("ethiopian")
    ? "Ethiopian"
    : cat.includes("international")
      ? "International"
      : undefined;

  return {
    id: place.id,
    type,
    name: place.name,
    tagline: place.description?.slice(0, 80) ?? `${place.category} in ${place.neighborhood}`,
    neighborhood: place.neighborhood,
    cuisine,
    // No photo yet: the category's card, never another place's photo.
    image: place.images?.[0] ?? categoryArt(type, `${place.category} ${tags.join(" ")}`),
    gallery: place.images?.length
      ? place.images
      : [categoryArt(type, `${place.category} ${tags.join(" ")}`)],
    priceLevel,
    priceIsGuess: priceLevelFromPrices(place.prices) === null,
    placeholderInfo: true,
    rating: place.rating ?? 0,
    reviewCount: place.reviewCount ?? 0,
    isOpen: true,
    hours: type === "event" ? "Doors vary" : "Hours vary — confirm with venue",
    verifiedAgo: "Recently listed",
    scoutVerified: false,
    difficulty: seed % 5 === 0 ? "tricky" : seed % 3 === 0 ? "moderate" : "easy",
    crowd,
    tags: tags.length ? tags : [place.category.toLowerCase()],
    description:
      place.description?.trim() ||
      `${place.name} is a ${place.category.toLowerCase()} in ${place.neighborhood}. Scout details are being filled in.`,
    nearestLandmark: place.neighborhood,
    walkFromLandmark: "Ask locally or use in-app navigation",
    lat: place.latitude ?? 9.03 + (seed % 100) / 10000,
    lng: place.longitude ?? 38.76 + (seed % 100) / 10000,
    checkpoints: [],
    eventDate: place.eventDate,
    eventPrice: place.eventPrice,
    prices: place.prices ?? [],
    ...contactFields(place),
  };
}

/** Credits for curated Wikimedia photos, looked up by image URL. */
const CURATED_CREDITS = new Map<string, ImageCredit>(
  Object.values(PHOTOS).map((p) => [p.src, { author: p.author, license: p.license, page: p.page }]),
);

/** A credit for each image, from the API or the curated photo list; null when none needed. */
function creditsFor(place: ApiPlace): (ImageCredit | null)[] {
  return (place.images ?? []).map(
    (src, i) => place.imageCredits?.[i] ?? CURATED_CREDITS.get(src) ?? null,
  );
}

/** Contact details and data source, as stored by the API. */
function contactFields(place: ApiPlace): Partial<Destination> {
  return {
    imageCredits: creditsFor(place),
    goodFor: place.goodFor ?? [],
    parking: place.parking,
    wifi: place.wifi,
    phoneVerifiedAt: place.phoneVerifiedAt,
    lastVerifiedAt: place.lastVerifiedAt,
    // The "verified" badges follow the team's real check, not sample data.
    scoutVerified: Boolean(place.lastVerifiedAt),
    verifiedAgo: place.lastVerifiedAt
      ? `Checked ${timeAgo(place.lastVerifiedAt)}`
      : "Not yet verified",
    address: place.address,
    phone: place.phone,
    website: place.website,
    source: place.source,
    sourceLicense: place.sourceLicense,
  };
}

export function mergePlacesCatalog(apiPlaces: ApiPlace[] | undefined) {
  const byId = new Map<string, Destination>();
  for (const d of mockDestinations) byId.set(d.id, d);
  for (const e of mockEvents) byId.set(e.id, e);
  if (apiPlaces?.length) {
    for (const p of apiPlaces) {
      const existing = byId.get(p.id);
      if (existing) {
        byId.set(p.id, {
          ...existing,
          name: p.name,
          neighborhood: p.neighborhood,
          type: apiPlaceType(p),
          eventDate: p.eventDate ?? existing.eventDate,
          eventPrice: p.eventPrice ?? existing.eventPrice,
          prices: p.prices ?? existing.prices,
          priceLevel: priceLevelFromPrices(p.prices) ?? existing.priceLevel,
          tagline: p.description?.slice(0, 80) ?? existing.tagline,
          ...(p.images?.length ? { image: p.images[0], gallery: p.images } : {}),
          ...contactFields(p),
          lat: p.latitude ?? existing.lat,
          lng: p.longitude ?? existing.lng,
          // Real review totals from the backend replace the sample numbers.
          ...(typeof p.reviewCount === "number"
            ? { rating: p.rating ?? 0, reviewCount: p.reviewCount }
            : {}),
        });
      } else {
        byId.set(p.id, stubFromApi(p));
      }
    }
  }
  const all = [...byId.values()];
  const destinations = all.filter((d) => d.type !== "event");
  const events = all.filter((d) => d.type === "event");
  const getById = (id: string) => byId.get(id) ?? mockGetById(id);
  return { destinations, events, allItems: all, getById };
}

const staticCatalog = mergePlacesCatalog(undefined);

export function usePlacesCatalog() {
  const query = useQuery({
    queryKey: ["places-catalog"],
    queryFn: async () => {
      try {
        const { places } = await apiClient.getPlaces();
        return mergePlacesCatalog(places);
      } catch {
        return staticCatalog;
      }
    },
    staleTime: 60_000,
    placeholderData: staticCatalog,
  });
  return {
    ...staticCatalog,
    ...query.data,
    isLoading: query.isLoading,
    refetch: query.refetch,
  };
}
