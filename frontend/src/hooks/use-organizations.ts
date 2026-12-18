import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { apiClient, type ApiMembership, type MemberRole } from "@/lib/api-client";
import { useAppStore } from "@/hooks/use-app-store";

const ACTIVE_ORG_KEY = "falcon-active-org";
const RANK: Record<MemberRole, number> = { viewer: 0, editor: 1, admin: 2, owner: 3 };

export const atLeast = (role: MemberRole | undefined, minimum: MemberRole) =>
  !!role && RANK[role] >= RANK[minimum];

/**
 * The signed-in user's organizations and the one they're working in. The choice is kept
 * per device, so people in several organizations don't have to pick every time.
 */
export function useOrganizations() {
  const { user } = useAppStore();
  const query = useQuery({
    queryKey: ["my-organizations", user?.id],
    queryFn: async () => (await apiClient.getMyOrganizations()).organizations,
    enabled: !!user,
    staleTime: 60_000,
  });
  const organizations: ApiMembership[] = query.data ?? [];

  const [activeId, setActiveId] = useState<string | null>(() =>
    typeof window === "undefined" ? null : localStorage.getItem(ACTIVE_ORG_KEY),
  );
  const active =
    organizations.find((o) => o.organizationId === activeId) ?? organizations[0] ?? null;

  useEffect(() => {
    if (active && active.organizationId !== activeId) setActiveId(active.organizationId);
  }, [active, activeId]);

  const select = (id: string) => {
    setActiveId(id);
    localStorage.setItem(ACTIVE_ORG_KEY, id);
  };

  return {
    organizations,
    active,
    select,
    isLoading: query.isLoading,
    canEdit: atLeast(active?.role, "editor"),
    canManageTeam: atLeast(active?.role, "admin"),
  };
}
