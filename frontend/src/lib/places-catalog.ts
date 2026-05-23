import { useQuery } from "@tanstack/react-query";
import place1 from "@/assets/place-1.jpg";
import { apiClient, type ApiPlace } from "@/lib/api-client";
import {
  destinations as mockDestinations,
  events as mockEvents,
  getById as mockGetById,
  type Destination,
} from "@/lib/mock-data";

function apiPlaceType(p: ApiPlace): Destination["type"] {
  if (p.kind === "event" || p.category.toLowerCase().includes("event")) return "event";
  if (p.category.toLowerCase().includes("cafe") || p.category.toLowerCase().includes("coffee")) {
    return "cafe";
  }
  return "restaurant";
}

function categoryToType(category: string): Destination["type"] {
  return apiPlaceType({ id: "", name: "", neighborhood: "", category });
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
  const priceLevel = ((seed % 4) + 1) as 1 | 2 | 3 | 4;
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
  if (type === "event") tags.push("tonight");
  if (cat.includes("museum")) tags.push("museum", "attraction");
  if (cat.includes("market")) tags.push("market", "shopping");
  if (cat.includes("park")) tags.push("park", "nature", "attraction");
  if (cat.includes("cafe") || cat.includes("coffee")) tags.push("wifi");
  if (cat.includes("restaurant") || cat.includes("ethiopian")) tags.push("groups");
  const cuisine =
    cat.includes("ethiopian") ? "Ethiopian" : cat.includes("international") ? "International" : undefined;

  return {
    id: place.id,
    type,
    name: place.name,
    tagline: place.description?.slice(0, 80) ?? `${place.category} in ${place.neighborhood}`,
    neighborhood: place.neighborhood,
    cuisine,
    image: place1,
    gallery: [place1],
    rating: 3.8 + (seed % 12) / 10,
    reviewCount: 20 + (seed % 400),
    priceLevel,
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
    lat: 9.03 + (seed % 100) / 10000,
    lng: 38.76 + (seed % 100) / 10000,
    checkpoints: [],
    eventDate: place.eventDate,
    eventPrice: place.eventPrice,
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
          tagline: p.description?.slice(0, 80) ?? existing.tagline,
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
