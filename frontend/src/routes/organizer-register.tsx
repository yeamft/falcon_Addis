import { createFileRoute } from "@tanstack/react-router";
import { BackToHome } from "@/components/BackToHome";
import { RoleRegistrationPanel } from "@/components/RoleRegistrationPanel";
import { BRAND } from "@/lib/brand";

export const Route = createFileRoute("/organizer-register")({
  component: OrganizerRegisterPage,
  head: () => ({ meta: [{ title: `Organizer registration — ${BRAND}` }] }),
});

function OrganizerRegisterPage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-md">
        <BackToHome />
        <RoleRegistrationPanel role="organizer" />
      </div>
    </main>
  );
}
