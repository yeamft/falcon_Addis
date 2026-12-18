import { useQuery } from "@tanstack/react-query";
import { useAppStore } from "@/hooks/use-app-store";
import { apiClient } from "@/lib/api-client";
import type { Destination } from "@/lib/mock-data";

export interface ShownReview {
  key: string;
  author: string;
  text: string;
  rating: number;
  createdAt: string;
  /** Written on this device and not yet confirmed by the server. */
  pending?: boolean;
}

/**
 * Reviews everyone sees (from the API), plus ones written on this device that the server
 * hasn't returned yet. The rating comes from the server when it answers, otherwise from
 * the catalog.
 */
export function usePlaceReviews(place: Destination) {
  const { reviews: localReviews } = useAppStore();
  const query = useQuery({
    queryKey: ["place", place.id],
    queryFn: () => apiClient.getPlace(place.id),
    staleTime: 30_000,
    retry: false,
  });

  const server: ShownReview[] = (query.data?.reviews ?? []).map((r) => ({
    key: r.id,
    author: r.author,
    text: r.text,
    rating: r.rating,
    createdAt: r.createdAt,
  }));
  const seen = new Set(server.map((r) => `${r.author}\n${r.text}`));
  const local: ShownReview[] = localReviews
    .filter((r) => r.placeId === place.id && !seen.has(`${r.author}\n${r.text}`))
    .map((r) => ({ ...r, key: `local-${r.createdAt}`, pending: true }));
  const reviews = [...local, ...server].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const apiPlace = query.data?.place;
  const fromServer = typeof apiPlace?.reviewCount === "number";
  const reviewCount = fromServer ? apiPlace!.reviewCount! : place.reviewCount;
  const rating = fromServer ? (apiPlace!.rating ?? 0) : place.rating;

  return { reviews, rating, reviewCount, refetch: query.refetch };
}
