import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import {
  ArrowLeft,
  Check,
  Flag,
  MapPin,
  ChevronLeft,
  ChevronRight,
  ThumbsUp,
  ThumbsDown,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { getById } from "@/lib/mock-data";
import { useMvpStore } from "@/hooks/use-mvp-store";

export const Route = createFileRoute("/navigate/$id")({
  component: NavigateView,
});

function NavigateView() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const d = getById(id);
  const { submitNavFeedback } = useMvpStore();
  const [step, setStep] = useState(0);
  const [arrived, setArrived] = useState(false);

  if (!d) return null;
  const steps = d.checkpoints;
  const current = steps[step];
  const isLast = step === steps.length - 1;
  const mapsHref = `https://www.google.com/maps/search/?api=1&query=${d.lat},${d.lng}`;

  if (arrived) {
    return (
      <AppShell hideNav>
        <div className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-success/20">
            <Flag className="h-10 w-10 text-success" />
          </div>
          <h1 className="mt-6 font-display text-2xl font-bold">You made it!</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Welcome to <span className="font-semibold text-foreground">{d.name}</span>.
            Help others by confirming the route worked.
          </p>
          <div className="mt-8 flex w-full gap-3">
            <button
              onClick={() => submitNavFeedback(d.id, "worked")}
              className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-success py-3 text-sm font-semibold text-success-foreground"
            >
              <ThumbsUp className="h-4 w-4" /> Route worked
            </button>
            <button
              onClick={() => submitNavFeedback(d.id, "lost")}
              className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-secondary py-3 text-sm font-semibold text-secondary-foreground"
            >
              <ThumbsDown className="h-4 w-4" /> Got lost
            </button>
          </div>
          <Link
            to="/places/$id"
            params={{ id: d.id }}
            className="mt-4 text-sm font-semibold text-primary"
          >
            Back to {d.name}
          </Link>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell hideNav>
      {/* Header */}
      <header className="flex items-center justify-between px-4 pt-4">
        <button
          onClick={() => navigate({ to: "/places/$id", params: { id: d.id } })}
          aria-label="Back"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div className="text-center">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            Guiding you to
          </p>
          <p className="font-display text-sm font-bold">{d.name}</p>
        </div>
        <div className="w-10" />
      </header>
      <div className="px-5 pt-3">
        <a
          href={mapsHref}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold text-secondary-foreground"
        >
          <MapPin className="h-3.5 w-3.5" /> Open destination in Maps
        </a>
      </div>

      {/* Progress */}
      <div className="mt-4 px-5">
        <div className="flex items-center gap-1.5">
          {steps.map((_, i) => (
            <div
              key={i}
              className={`h-1.5 flex-1 rounded-full transition ${
                i <= step ? "bg-primary" : "bg-secondary"
              }`}
            />
          ))}
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          Checkpoint {step + 1} of {steps.length}
        </p>
      </div>

      {/* Checkpoint card */}
      <div className="mt-4 px-5">
        <div className="overflow-hidden rounded-3xl bg-card shadow-sm ring-1 ring-border">
          <div className="relative">
            <img
              src={current.image}
              alt={current.title}
              className="aspect-[4/3] w-full object-cover"
            />
            <div className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-background/90 px-3 py-1 text-xs font-semibold backdrop-blur">
              <MapPin className="h-3.5 w-3.5 text-primary" />
              {current.landmark}
            </div>
          </div>
          <div className="p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              Step {step + 1}
            </p>
            <h2 className="mt-1 font-display text-xl font-bold">{current.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {current.instruction}
            </p>
          </div>
        </div>

        <p className="mt-4 rounded-2xl bg-accent p-3 text-xs leading-relaxed text-accent-foreground">
          <span className="font-semibold">Local tip:</span> If you pass the blue gate on
          your right, you've gone too far — turn back 20 meters.
        </p>
      </div>

      {/* Controls */}
      <div className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-[480px] border-t border-border bg-background/95 p-4 backdrop-blur">
        <div className="flex gap-2">
          <button
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            className="flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary text-secondary-foreground disabled:opacity-40"
            aria-label="Previous step"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          {isLast ? (
            <button
              onClick={() => setArrived(true)}
              className="flex h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-success text-base font-semibold text-success-foreground"
            >
              <Check className="h-5 w-5" /> I've arrived
            </button>
          ) : (
            <button
              onClick={() => setStep((s) => s + 1)}
              className="flex h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-primary text-base font-semibold text-primary-foreground"
            >
              I see this landmark
              <ChevronRight className="h-5 w-5" />
            </button>
          )}
        </div>
        <div style={{ height: "env(safe-area-inset-bottom)" }} />
      </div>
    </AppShell>
  );
}
