import { createFileRoute, Navigate, useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AuthForm } from "@/components/AuthForm";
import { BackToHome } from "@/components/BackToHome";
import { useAppStore } from "@/hooks/use-app-store";
import { dashboardPathFor } from "@/lib/dashboard-routes";
import { BRAND } from "@/lib/brand";
import { safeRedirect } from "@/lib/auth-redirect";

export const Route = createFileRoute("/login")({
  // ?redirect=/trips/build brings people back to what they were doing after signing in.
  // ?create=true opens the sign-up form.
  validateSearch: (search: Record<string, unknown>): { redirect?: string; create?: true } => {
    const redirect = safeRedirect(search.redirect);
    return {
      ...(redirect && { redirect }),
      ...(search.create === true && { create: true as const }),
    };
  },
  component: LoginPage,
  head: () => ({ meta: [{ title: `Sign in — ${BRAND}` }] }),
});

/** The one sign-in page for travelers, business owners and event organizers. */
function LoginPage() {
  const { user } = useAppStore();
  const { redirect, create } = Route.useSearch();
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
        <BackToHome />
        <AuthForm
          startCreating={create}
          onAuthStart={() => setSigningIn(true)}
          onSuccess={redirect ? () => router.history.push(redirect) : undefined}
        />
      </div>
    </main>
  );
}
