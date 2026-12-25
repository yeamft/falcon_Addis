import { createFileRoute } from "@tanstack/react-router";
import { BackToHome } from "@/components/BackToHome";
import { RoleRegistrationPanel } from "@/components/RoleRegistrationPanel";
import { BRAND } from "@/lib/brand";

export const Route = createFileRoute("/business-register")({
  component: BusinessRegisterPage,
  head: () => ({ meta: [{ title: `Business registration — ${BRAND}` }] }),
});

function BusinessRegisterPage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-md">
        <BackToHome />
        <RoleRegistrationPanel role="business" />
      </div>
    </main>
  );
}
