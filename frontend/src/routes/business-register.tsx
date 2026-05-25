import { createFileRoute } from "@tanstack/react-router";
import { Store } from "lucide-react";
import { RoleRegistrationPanel } from "@/components/RoleRegistrationPanel";
import { PortalLoginShell } from "@/components/portal/PortalDashboardShell";

export const Route = createFileRoute("/business-register")({
  component: BusinessRegisterPage,
  head: () => ({ meta: [{ title: "Business registration — TRIP" }] }),
});

function BusinessRegisterPage() {
  return (
    <PortalLoginShell
      brand="Business"
      title="Business registration"
      description="Register your business first. Admins review and approve the account before dashboard login is enabled."
      icon={Store}
    >
      <RoleRegistrationPanel role="business" />
    </PortalLoginShell>
  );
}
