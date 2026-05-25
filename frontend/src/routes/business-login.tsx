import { createFileRoute } from "@tanstack/react-router";
import { Store } from "lucide-react";
import { PortalLoginShell } from "@/components/portal/PortalDashboardShell";
import { RoleLoginPanel } from "@/components/RoleLoginPanel";

export const Route = createFileRoute("/business-login")({
  component: BusinessLoginPage,
  head: () => ({ meta: [{ title: "Business login — TRIP" }] }),
});

function BusinessLoginPage() {
  return (
    <PortalLoginShell
      brand="Business"
      title="Business login"
      description="Separate sign in for verified business owners managing places, live status, and insights."
      icon={Store}
    >
      <RoleLoginPanel portal="business" variant="web" redirectTo="/business" />
    </PortalLoginShell>
  );
}
