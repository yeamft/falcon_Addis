import { createFileRoute } from "@tanstack/react-router";
import { Calendar } from "lucide-react";
import { RoleRegistrationPanel } from "@/components/RoleRegistrationPanel";
import { PortalLoginShell } from "@/components/portal/PortalDashboardShell";

export const Route = createFileRoute("/organizer-register")({
  component: OrganizerRegisterPage,
  head: () => ({ meta: [{ title: "Organizer registration — TRIP" }] }),
});

function OrganizerRegisterPage() {
  return (
    <PortalLoginShell
      brand="Organizer"
      title="Event organizer registration"
      description="Register as an event organizer first. Admins approve the account before organizer dashboard login is enabled."
      icon={Calendar}
    >
      <RoleRegistrationPanel role="organizer" />
    </PortalLoginShell>
  );
}
