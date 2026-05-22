import { useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient, getApiToken } from "@/lib/api-client";

export function useAdminDashboard(enabled: boolean) {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ["admin-dashboard"],
    queryFn: () => apiClient.getAdminDashboard(),
    enabled: enabled && Boolean(getApiToken()),
    staleTime: 15_000,
    retry: 1,
  });

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });

  return { ...query, refresh };
}
