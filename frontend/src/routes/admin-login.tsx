import { createFileRoute } from "@tanstack/react-router";
import { Shield } from "lucide-react";
import { PortalLoginShell } from "@/components/portal/PortalDashboardShell";
import { RoleLoginPanel } from "@/components/RoleLoginPanel";

export const Route = createFileRoute("/admin-login")({
  component: AdminLoginPage,
  head: () => ({ meta: [{ title: "Admin login — TRIP" }] }),
});

function AdminLoginPage() {
  return (
    <PortalLoginShell
      brand="Admin"
      title="Admin login"
      description="Separate sign in for platform admins, moderation, approvals, and scout payouts."
      icon={Shield}
    >
      <RoleLoginPanel portal="admin" variant="web" redirectTo="/admin" />
    </PortalLoginShell>
  );
}
