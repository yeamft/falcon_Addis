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

function stubFromApi(place: ApiPlace): Destination {
  const type = apiPlaceType(place);
  return {
    id: place.id,
    type,
    name: place.name,
    tagline: place.description?.slice(0, 80) ?? `${place.category} in ${place.neighborhood}`,
    neighborhood: place.neighborhood,
    image: place1,
    gallery: [place1],
    rating: 4.2,
    reviewCount: 12,
    priceLevel: 2,
    isOpen: true,
    hours: "Hours vary",
    verifiedAgo: "Recently",
    scoutVerified: false,
    difficulty: "moderate",
    crowd: "lively",
    tags: [place.category.toLowerCase()],
    description: `${place.name} — ${place.neighborhood}, Addis Ababa.`,
    nearestLandmark: place.neighborhood,
    walkFromLandmark: "Ask locally",
    lat: 9.03,
    lng: 38.76,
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
