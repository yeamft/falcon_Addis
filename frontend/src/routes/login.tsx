import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { AuthForm } from "@/components/AuthForm";
import { useAppStore } from "@/hooks/use-app-store";
import { dashboardPathFor } from "@/lib/dashboard-routes";
import { BRAND } from "@/lib/brand";

export const Route = createFileRoute("/login")({
  component: LoginPage,
  head: () => ({ meta: [{ title: `Sign in — ${BRAND}` }] }),
});

/** The one sign-in page for travelers, business owners and event organizers. */
function LoginPage() {
  const { user } = useAppStore();

  // Already signed in: go straight to the right dashboard.
  if (user) return <Navigate to={dashboardPathFor(user.role)} replace />;

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-md">
        <AuthForm
          footer={
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4" /> Back to {BRAND}
            </Link>
          }
        />
      </div>
    </main>
  );
}
