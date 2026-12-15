import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useAppStore } from "@/hooks/use-app-store";
import { dashboardPathFor } from "@/lib/dashboard-routes";
import { BRAND } from "@/lib/brand";

export const Route = createFileRoute("/profile")({
  component: ProfilePage,
  head: () => ({ meta: [{ title: `Your account — ${BRAND}` }] }),
});

/**
 * The profile lives inside each account's dashboard now: travelers and organizers get an
 * "Account" section there; other roles land on their dashboard.
 */
function ProfilePage() {
  const { user } = useAppStore();
  if (!user) return <Navigate to="/login" replace />;
  const to = dashboardPathFor(user.role);
  const hasAccountSection = user.role === "customer" || user.role === "organizer";
  return <Navigate to={to} hash={hasAccountSection ? "account" : undefined} replace />;
}
