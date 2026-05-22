import { useQuery } from "@tanstack/react-query";
import { apiClient, checkApiHealth, getApiToken } from "@/lib/api-client";

export function useApiHealth() {
  return useQuery({
    queryKey: ["api-health"],
    queryFn: checkApiHealth,
    staleTime: 30_000,
    retry: 1,
  });
}

export function usePlacesQuery() {
  return useQuery({
    queryKey: ["places"],
    queryFn: async () => {
      const { places } = await apiClient.getPlaces();
      return places;
    },
    staleTime: 60_000,
    retry: 1,
  });
}

export function useBountiesQuery(enabled = true) {
  return useQuery({
    queryKey: ["bounties"],
    queryFn: async () => {
      const { bounties } = await apiClient.getBounties();
      return bounties;
    },
    enabled,
    staleTime: 30_000,
    retry: 1,
  });
}

export function useTripsQuery(enabled = Boolean(getApiToken())) {
  return useQuery({
    queryKey: ["trips"],
    queryFn: async () => {
      const { trips } = await apiClient.getTrips();
      return trips;
    },
    enabled,
    staleTime: 30_000,
    retry: 1,
  });
}
