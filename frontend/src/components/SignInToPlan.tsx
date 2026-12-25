import { Link } from "@tanstack/react-router";
import { Route as RouteIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/** Shown instead of trip planning to signed-out visitors: trips live in the account. */
export function SignInToPlan({
  redirect,
  title = "Sign in to plan a trip",
  className,
}: {
  /** Where to come back to after signing in. */
  redirect: string;
  title?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center gap-3 rounded-2xl border border-border bg-card p-8 text-center",
        className,
      )}
    >
      <span className="grid h-12 w-12 place-items-center rounded-full bg-primary/10 text-primary">
        <RouteIcon className="h-6 w-6" />
      </span>
      <p className="font-display text-xl font-bold">{title}</p>
      <p className="max-w-sm text-sm text-muted-foreground">
        Your trips are saved to your account, so you'll find them in your dashboard on any device.
      </p>
      <Link
        to="/login"
        search={{ redirect }}
        className="mt-1 inline-flex items-center justify-center rounded-xl bg-primary px-6 py-3 text-sm font-bold text-primary-foreground transition hover:brightness-110"
      >
        Sign in or create an account
      </Link>
    </div>
  );
}
