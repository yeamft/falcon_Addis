import { Link } from "@tanstack/react-router";
import {
  Bookmark,
  Navigation,
  Clock,
  MapPin,
  Phone,
  Share2,
  ShieldCheck,
  Star,
  Wifi,
} from "lucide-react";
import type { EnrichedDestination } from "@/lib/enrich-place";
import type { Destination } from "@/lib/mock-data";
import { isRated, ratingText } from "@/lib/rating";

const PRICE_LABELS = ["Budget", "Moderate", "Upscale", "Premium"] as const;

export function PlaceDetailBookingPanel({
  d,
  place,
  isSaved,
  mapsHref,
  onSave,
  onShare,
  onCheckIn,
  onAddToTrip,
  saveLabel,
  savedLabel,
  shareLabel,
  checkInLabel,
  addToTripLabel,
  guideMeLabel,
}: {
  d: Destination;
  place: EnrichedDestination;
  isSaved: boolean;
  mapsHref: string;
  onSave: () => void;
  onShare: () => void;
  onCheckIn: () => void;
  onAddToTrip: () => void;
  saveLabel: string;
  savedLabel: string;
  shareLabel: string;
  checkInLabel: string;
  addToTripLabel: string;
  guideMeLabel: string;
}) {
  const details = place.details;
  const typeLabel = d.type === "event" ? "Event" : (d.cuisine ?? d.type);

  return (
    <div className="web-card overflow-hidden md:sticky md:top-[5.5rem]">
      <div className="border-b border-[var(--web-border)] px-5 py-5">
        <p className="web-eyebrow">
          {typeLabel} · {d.neighborhood}
        </p>
        <h1 className="mt-2 font-display text-2xl font-bold leading-tight tracking-tight text-[var(--web-brown-dark)] xl:text-[1.75rem]">
          {d.name}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[var(--web-muted)]">{d.tagline}</p>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-lg bg-[var(--web-bg)] px-2.5 py-1.5">
            <Star className="h-4 w-4 fill-[var(--web-tan)] text-[var(--web-tan)]" />
            <span className="font-bold text-[var(--web-brown-dark)]">{ratingText(d)}</span>
            {isRated(d) && (
              <span className="text-xs text-[var(--web-muted)]">({d.reviewCount})</span>
            )}
          </div>
          {d.scoutVerified && (
            <span className="web-badge web-badge-olive">
              <ShieldCheck className="h-3 w-3" />
              Verified
            </span>
          )}
        </div>
      </div>

      <div className="px-5 py-4">
        {d.type === "event" && d.eventDate && (
          <div className="mb-4 rounded-lg bg-[var(--web-tan-muted)]/60 px-4 py-3">
            <p className="web-eyebrow !text-[var(--web-brown)]">When</p>
            <p className="font-semibold text-[var(--web-brown-dark)]">{d.eventDate}</p>
            {d.eventPrice && <p className="text-lg font-bold text-[var(--web-brown)]">{d.eventPrice}</p>}
          </div>
        )}

        <p className="text-xl font-bold text-[var(--web-brown-dark)]">{details.priceRangeLabel}</p>
        {details.avgSpendPerPerson && (
          <p className="text-xs text-[var(--web-muted)]">~ETB {details.avgSpendPerPerson} typical spend</p>
        )}
        <p className="mt-1 text-xs text-[var(--web-muted)]">
          {PRICE_LABELS[d.priceLevel - 1]} · {details.priceLevelLabel}
        </p>

        <div className="mt-4 space-y-0">
          <div className="web-meta-row">
            <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[var(--web-olive)]" />
            <div>
              <p className="font-medium text-[var(--web-brown-dark)]">{d.isOpen ? "Open now" : "Closed"}</p>
              <p className="text-[var(--web-muted)]">{d.hours}</p>
            </div>
          </div>
          <div className="web-meta-row">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--web-olive)]" />
            <div>
              <p className="font-medium text-[var(--web-brown-dark)]">{d.nearestLandmark}</p>
              <p className="text-[var(--web-muted)]">{d.walkFromLandmark}</p>
            </div>
          </div>
          {place.phone && (
            <div className="web-meta-row">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[var(--web-olive)]" />
              <p className="text-[var(--web-muted)]">{place.phone}</p>
            </div>
          )}
          {place.wifi && (
            <div className="web-meta-row">
              <Wifi className="mt-0.5 h-4 w-4 shrink-0 text-[var(--web-olive)]" />
              <p className="text-[var(--web-muted)]">Wi‑Fi available</p>
            </div>
          )}
        </div>
      </div>

      <div className="space-y-2 border-t border-[var(--web-border)] bg-[var(--web-bg)]/40 px-5 py-4">
        <Link to="/map" search={{ to: d.id }} className="web-btn-primary w-full">
          <Navigation className="h-4 w-4" />
          {guideMeLabel}
        </Link>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onSave}
            className={isSaved ? "web-btn-primary w-full" : "web-btn-secondary w-full"}
          >
            <Bookmark className="h-4 w-4" />
            {isSaved ? savedLabel : saveLabel}
          </button>
          <button type="button" onClick={onShare} className="web-btn-secondary w-full">
            <Share2 className="h-4 w-4" />
            {shareLabel}
          </button>
        </div>
        <a href={mapsHref} target="_blank" rel="noreferrer" className="web-btn-secondary w-full">
          Open in Maps
        </a>
        <div className="flex gap-2">
          <button type="button" onClick={onCheckIn} className="web-btn-ghost flex-1 justify-center text-xs">
            {checkInLabel}
          </button>
          <button type="button" onClick={onAddToTrip} className="web-btn-ghost flex-1 justify-center text-xs">
            {addToTripLabel}
          </button>
        </div>
      </div>

      {place.paymentMethods.length > 0 && (
        <div className="border-t border-[var(--web-border)] px-5 py-3 text-xs text-[var(--web-muted)]">
          <span className="font-semibold text-[var(--web-brown-dark)]">Pay:</span> {place.paymentMethods.join(" · ")}
          {place.cashOnly && " · Cash preferred"}
        </div>
      )}
    </div>
  );
}
