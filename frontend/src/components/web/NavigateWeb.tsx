import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Flag,
  MapPin,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";
import { toast } from "sonner";
import { WebHeader } from "./WebHeader";
import { webCard } from "./layout";
import type { Destination } from "@/lib/mock-data";
import { enrichPlace } from "@/lib/enrich-place";
import { useAppStore } from "@/hooks/use-app-store";
import { useI18n } from "@/i18n/context";

export function NavigateWeb({ d }: { d: Destination }) {
  const { submitNavFeedback, cacheOffline, checkIn } = useAppStore();
  const { t, lang } = useI18n();
  const [step, setStep] = useState(0);
  const [arrived, setArrived] = useState(false);
  const [showAm, setShowAm] = useState(lang === "am");

  useEffect(() => {
    cacheOffline(d.id);
  }, [d, cacheOffline]);

  const place = enrichPlace(d);
  const steps = d.checkpoints;
  const current = steps[step];
  const isLast = step === steps.length - 1;
  const mapsHref = `https://www.google.com/maps/search/?api=1&query=${d.lat},${d.lng}`;
  const distM = place.checkpointDistancesM[step + 1] ?? 0;

  if (arrived) {
    return (
      <div className="min-h-dvh bg-[var(--web-bg)]">
        <WebHeader />
        <div className="mx-auto flex max-w-lg flex-col items-center px-6 py-20 text-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[var(--web-olive)]/20">
            <Flag className="h-10 w-10 text-[var(--web-olive)]" />
          </div>
          <h1 className="mt-6 font-display text-3xl font-bold text-[var(--web-brown-dark)]">
            {t("arrived")}
          </h1>
          <p className="mt-2 text-[var(--web-muted)]">
            Welcome to <span className="font-semibold">{d.name}</span>
          </p>
          <div className="mt-8 flex w-full gap-3">
            <button
              type="button"
              onClick={() => {
                submitNavFeedback(d.id, "worked");
                toast.success("Route confirmed!");
              }}
              className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[var(--web-olive)] py-3 text-sm font-semibold text-white"
            >
              <ThumbsUp className="h-4 w-4" /> {t("routeWorked")}
            </button>
            <button
              type="button"
              onClick={() => {
                submitNavFeedback(d.id, "lost");
                toast.info("Scout will re-verify this route");
              }}
              className="flex flex-1 items-center justify-center gap-2 rounded-full bg-white py-3 text-sm font-semibold ring-1 ring-[var(--web-border)]"
            >
              <ThumbsDown className="h-4 w-4" /> {t("gotLost")}
            </button>
          </div>
          <button
            type="button"
            onClick={() => {
              checkIn(d.id);
              toast.success("Check-in recorded!");
            }}
            className="mt-4 w-full rounded-full bg-[var(--web-brown)] py-3 text-sm font-semibold text-white"
          >
            {t("checkIn")}
          </button>
          <Link to="/places/$id" params={{ id: d.id }} className="mt-4 text-sm font-semibold text-[var(--web-tan)]">
            Back to {d.name}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-[var(--web-bg)]">
      <WebHeader />
      <div className="mx-auto max-w-4xl px-6 py-8 lg:px-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--web-muted)]">
          Guiding you to
        </p>
        <h1 className="font-display text-3xl font-bold text-[var(--web-brown-dark)]">{d.name}</h1>
        <div className="mt-4 flex flex-wrap gap-2">
          <a
            href={mapsHref}
            target="_blank"
            rel="noreferrer"
            className="rounded-full bg-white px-4 py-1.5 text-xs font-semibold ring-1 ring-[var(--web-border)]"
          >
            Maps
          </a>
          <button
            type="button"
            onClick={() => setShowAm(!showAm)}
            className="rounded-full bg-[var(--web-tan)]/20 px-4 py-1.5 text-xs font-semibold text-[var(--web-brown-dark)]"
          >
            {showAm ? "EN" : "አማ"}
          </button>
        </div>
        <div className="mt-6 flex gap-1.5">
          {steps.map((_, i) => (
            <div
              key={i}
              className={`h-2 flex-1 rounded-full ${i <= step ? "bg-[var(--web-olive)]" : "bg-[var(--web-border)]"}`}
            />
          ))}
        </div>
        <p className="mt-2 text-sm text-[var(--web-muted)]">
          Checkpoint {step + 1} of {steps.length}
          {!isLast && distM > 0 && ` · ~${distM}m`}
        </p>
        <div className={`${webCard} mt-6 overflow-hidden`}>
          <div className="relative">
            <img src={current.image} alt="" className="aspect-[16/9] w-full object-cover" />
            <div className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold">
              <MapPin className="h-3.5 w-3.5 text-[var(--web-olive)]" />
              {current.landmark}
            </div>
          </div>
          <div className="p-6">
            <p className="text-xs font-semibold uppercase text-[var(--web-tan)]">Step {step + 1}</p>
            <h2 className="mt-1 font-display text-2xl font-bold text-[var(--web-brown-dark)]">
              {current.title}
            </h2>
            <p className="mt-3 text-[var(--web-brown-dark)]">
              {showAm ? current.instructionAm ?? current.instruction : current.instruction}
            </p>
          </div>
        </div>
        <p className={`${webCard} mt-4 p-4 text-sm text-[var(--web-brown-dark)]`}>
          <span className="font-semibold">Live guidance:</span> Traffic light near checkpoint — wait for
          green if crowded.
        </p>
        <div className="mt-8 flex gap-3">
          <button
            type="button"
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            className="flex h-12 w-12 items-center justify-center rounded-full bg-white ring-1 ring-[var(--web-border)] disabled:opacity-40"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          {isLast ? (
            <button
              type="button"
              onClick={() => setArrived(true)}
              className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-[var(--web-olive)] text-base font-semibold text-white"
            >
              <Check className="h-5 w-5" /> I've arrived
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setStep((s) => s + 1)}
              className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-[var(--web-brown)] text-base font-semibold text-white"
            >
              I see this landmark
              <ChevronRight className="h-5 w-5" />
            </button>
          )}
        </div>
        <Link
          to="/places/$id"
          params={{ id: d.id }}
          className="mt-6 inline-block text-sm font-semibold text-[var(--web-tan)]"
        >
          ← Place details
        </Link>
      </div>
    </div>
  );
}
