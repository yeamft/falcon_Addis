import { createFileRoute } from "@tanstack/react-router";
import { Shield } from "lucide-react";
import { PortalLoginShell } from "@/components/portal/PortalDashboardShell";
import { RoleLoginPanel } from "@/components/RoleLoginPanel";
import { BRAND } from "@/lib/brand";

export const Route = createFileRoute("/admin-login")({
  component: AdminLoginPage,
  head: () => ({ meta: [{ title: `Admin login — ${BRAND}` }] }),
});

function AdminLoginPage() {
  return (
    <PortalLoginShell
      brand="Admin"
      title="Admin login"
      description="Separate sign in for platform admins, moderation, approvals, and scout payouts."
      icon={Shield}
    >
      <RoleLoginPanel portal="admin" variant="web" redirectTo="/admin" showHeader={false} />
    </PortalLoginShell>
  );
}
