import { Link } from "@tanstack/react-router";
import {
  Bookmark,
  CalendarDays,
  Clock,
  MapPin,
  Navigation,
  Route,
  Share2,
  ShieldCheck,
  Wifi,
} from "lucide-react";
import type { Destination } from "@/lib/mock-data";
import { placePriceLabel } from "@/lib/pricing";
import { TYPE_LABEL } from "@/lib/categories";
import { Stars } from "@/components/place/PlaceReviews";

/** Sticky summary card: name, rating, price, the essentials, and the main actions. */
export function PlaceDetailBookingPanel({
  d,
  rating,
  reviewCount,
  isSaved,
  mapsHref,
  onSave,
  onShare,
  onCheckIn,
  onAddToTrip,
  onShowReviews,
  labels,
}: {
  d: Destination;
  rating: number;
  reviewCount: number;
  isSaved: boolean;
  mapsHref: string;
  onSave: () => void;
  onShare: () => void;
  onCheckIn: () => void;
  onAddToTrip: () => void;
  onShowReviews: () => void;
  labels: {
    save: string;
    saved: string;
    share: string;
    checkIn: string;
    addToTrip: string;
    guideMe: string;
  };
}) {
  const price = placePriceLabel(d);
  const isEstimate = price.startsWith("Est.");
  const showLiveInfo = !d.placeholderInfo;

  return (
    <div className="web-card overflow-hidden md:sticky md:top-[8.5rem]">
      <div className="space-y-3 px-5 pt-5 pb-4">
        <p className="web-eyebrow">
          {d.cuisine ?? TYPE_LABEL[d.type]} · {d.neighborhood}
        </p>
        <h1 className="font-display text-2xl font-bold leading-tight tracking-tight text-[var(--web-brown-dark)] xl:text-[1.75rem]">
          {d.name}
        </h1>
        {d.tagline && (
          <p className="text-sm leading-relaxed text-[var(--web-muted)]">{d.tagline}</p>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onShowReviews}
            className="flex items-center gap-2 rounded-lg bg-[var(--web-bg)] px-2.5 py-1.5 text-sm transition hover:bg-[var(--web-surface)]"
          >
            {reviewCount > 0 ? (
              <>
                <span className="font-bold text-[var(--web-brown-dark)]">{rating.toFixed(1)}</span>
                <Stars value={rating} size="h-3.5 w-3.5" />
                <span className="text-xs text-[var(--web-muted)]">
                  {reviewCount.toLocaleString()} review{reviewCount === 1 ? "" : "s"}
                </span>
              </>
            ) : (
              <span className="font-medium text-[var(--web-muted)]">New · no reviews yet</span>
            )}
          </button>
          {d.scoutVerified && (
            <span className="web-badge web-badge-olive">
              <ShieldCheck className="h-3 w-3" />
              Scout verified
            </span>
          )}
        </div>
      </div>

      <div className="border-t border-[var(--web-border)] px-5 py-4">
        <p className="web-eyebrow">
          {d.type === "event" ? "Entry" : isEstimate ? "Typical spend" : "Price"}
        </p>
        <p className="mt-0.5 text-xl font-bold text-[var(--web-brown-dark)]">
          {isEstimate ? price.replace(/^Est\. /, "~") : price}
        </p>
        {isEstimate && (
          <p className="text-xs text-[var(--web-muted)]">
            Estimate. This place hasn't listed prices yet.
          </p>
        )}

        <ul className="mt-4 space-y-3 text-sm">
          {d.type === "event" && d.eventDate && (
            <InfoLine icon={<CalendarDays className="h-4 w-4" />} title={d.eventDate} />
          )}
          {showLiveInfo && d.type !== "event" && (
            <InfoLine
              icon={<Clock className="h-4 w-4" />}
              title={d.isOpen ? "Open now" : "Closed now"}
              tone={d.isOpen ? "good" : "bad"}
              detail={d.hours}
            />
          )}
          <InfoLine
            icon={<MapPin className="h-4 w-4" />}
            title={showLiveInfo ? `Near ${d.nearestLandmark}` : d.neighborhood}
            detail={showLiveInfo ? d.walkFromLandmark : "Exact directions not added yet"}
          />
          {d.tags.includes("wifi") && (
            <InfoLine icon={<Wifi className="h-4 w-4" />} title="Wi-Fi available" />
          )}
        </ul>
      </div>

      <div className="space-y-2 border-t border-[var(--web-border)] bg-[var(--web-bg)]/40 px-5 py-4">
        <Link to="/map" search={{ to: d.id }} className="web-btn-primary w-full">
          <Navigation className="h-4 w-4" />
          {labels.guideMe}
        </Link>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onSave}
            className={isSaved ? "web-btn-primary w-full" : "web-btn-secondary w-full"}
          >
            <Bookmark className={`h-4 w-4 ${isSaved ? "fill-current" : ""}`} />
            {isSaved ? labels.saved : labels.save}
          </button>
          <button type="button" onClick={onAddToTrip} className="web-btn-secondary w-full">
            <Route className="h-4 w-4" />
            {labels.addToTrip}
          </button>
        </div>
        <div className="flex items-center justify-center gap-1 pt-1 text-xs">
          <a
            href={mapsHref}
            target="_blank"
            rel="noreferrer"
            className="web-btn-ghost !px-2 !text-xs"
          >
            Open in Google Maps
          </a>
          <span className="text-[var(--web-border)]">·</span>
          <button type="button" onClick={onShare} className="web-btn-ghost !px-2 !text-xs">
            <Share2 className="h-3.5 w-3.5" />
            {labels.share}
          </button>
          <span className="text-[var(--web-border)]">·</span>
          <button type="button" onClick={onCheckIn} className="web-btn-ghost !px-2 !text-xs">
            {labels.checkIn}
          </button>
        </div>
      </div>
    </div>
  );
}

function InfoLine({
  icon,
  title,
  detail,
  tone,
}: {
  icon: React.ReactNode;
  title: string;
  detail?: string;
  tone?: "good" | "bad";
}) {
  return (
    <li className="flex items-start gap-3">
      <span className="mt-0.5 text-[var(--web-olive)]">{icon}</span>
      <div className="min-w-0">
        <p
          className={`font-medium ${
            tone === "good"
              ? "text-emerald-700 dark:text-emerald-400"
              : tone === "bad"
                ? "text-red-600"
                : "text-[var(--web-brown-dark)]"
          }`}
        >
          {title}
        </p>
        {detail && <p className="text-[var(--web-muted)]">{detail}</p>}
      </div>
    </li>
  );
}
