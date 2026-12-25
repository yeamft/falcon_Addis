import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";

/** Goes above the card on every sign-in and registration page, so there's always a way out. */
export function BackToHome() {
  return (
    <Link
      to="/"
      className="mb-4 inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-semibold transition hover:border-primary/40 hover:text-primary"
    >
      <ArrowLeft className="h-4 w-4" /> Back to home
    </Link>
  );
}
