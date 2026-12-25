import { createFileRoute, Link, Navigate, useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { AuthForm } from "@/components/AuthForm";
import { useAppStore } from "@/hooks/use-app-store";
import { dashboardPathFor } from "@/lib/dashboard-routes";
import { BRAND } from "@/lib/brand";
import { safeRedirect } from "@/lib/auth-redirect";

export const Route = createFileRoute("/login")({
  // ?redirect=/trips/build brings people back to what they were doing after signing in.
  validateSearch: (search: Record<string, unknown>): { redirect?: string } => {
    const redirect = safeRedirect(search.redirect);
    return redirect ? { redirect } : {};
  },
  component: LoginPage,
  head: () => ({ meta: [{ title: `Sign in — ${BRAND}` }] }),
});

/** The one sign-in page for travelers, business owners and event organizers. */
function LoginPage() {
  const { user } = useAppStore();
  const { redirect } = Route.useSearch();
  const router = useRouter();
  // Set once someone signs in here: the form then shows the PIN step and moves on by itself.
  const [signingIn, setSigningIn] = useState(false);
  const alreadySignedIn = Boolean(user && !signingIn);

  useEffect(() => {
    if (alreadySignedIn && redirect) router.history.replace(redirect);
  }, [alreadySignedIn, redirect, router]);

  // Already signed in: go back where they came from, or to the right dashboard.
  if (alreadySignedIn && user) {
    return redirect ? null : <Navigate to={dashboardPathFor(user.role)} replace />;
  }

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-md">
        <AuthForm
          onAuthStart={() => setSigningIn(true)}
          onSuccess={redirect ? () => router.history.push(redirect) : undefined}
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
