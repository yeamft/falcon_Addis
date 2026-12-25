import { createFileRoute } from "@tanstack/react-router";
import { BackToHome } from "@/components/BackToHome";
import { RoleLoginPanel } from "@/components/RoleLoginPanel";
import { BRAND } from "@/lib/brand";

export const Route = createFileRoute("/admin-login")({
  component: AdminLoginPage,
  head: () => ({ meta: [{ title: `Admin login — ${BRAND}` }] }),
});

function AdminLoginPage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-background px-4 py-10 text-foreground">
      <div className="w-full max-w-md">
        <BackToHome />
        <RoleLoginPanel portal="admin" variant="web" redirectTo="/admin" showHeader={false} />
      </div>
    </main>
  );
}
