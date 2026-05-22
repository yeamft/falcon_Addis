import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  Bookmark,
  Navigation,
  Share2,
  Star,
  ShieldCheck,
  Clock,
  MapPin,
  AlertTriangle,
} from "lucide-react";
import { toast } from "sonner";
import { PlaceDetailExtras } from "@/components/place/PlaceDetailExtras";
import { WebHeader } from "./WebHeader";
import { webCard } from "./layout";
import type { Destination } from "@/lib/mock-data";
import { enrichPlace } from "@/lib/enrich-place";
import { sharePlace } from "@/lib/share";
import { useAppStore } from "@/hooks/use-app-store";
import { useI18n } from "@/i18n/context";

export function PlaceDetailWeb({ d }: { d: Destination }) {
  const {
    user,
    savedPlaceIds,
    trips,
    toggleSave,
    addReview,
    reviews,
    markVisited,
    checkIn,
    addStopToTrip,
    createTrip,
    reportIssue,
  } = useAppStore();
  const { t } = useI18n();
  const [reviewText, setReviewText] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const place = enrichPlace(d);
  const isSaved = savedPlaceIds.includes(d.id);
  const placeReviews = reviews.filter((r) => r.placeId === d.id);
  const mapsHref = `https://www.google.com/maps/search/?api=1&query=${d.lat},${d.lng}`;

  useEffect(() => {
    markVisited(d.id);
  }, [d.id, markVisited]);

  return (
    <div className="min-h-dvh bg-[var(--web-bg)]">
      <WebHeader />
      <div className="mx-auto max-w-7xl px-6 py-8 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-2">
          <div>
            <img src={d.image} alt={d.name} className="aspect-[4/3] w-full rounded-3xl object-cover" />
            <div className="mt-4 flex gap-2 overflow-x-auto">
              {d.gallery.map((src, i) => (
                <img key={i} src={src} alt="" className="h-24 w-32 shrink-0 rounded-xl object-cover" />
              ))}
            </div>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-[var(--web-muted)]">
              {d.type === "event" ? "Event" : (d.cuisine ?? d.type)} · {d.neighborhood}
            </p>
            <h1 className="font-display text-4xl font-bold text-[var(--web-brown-dark)]">{d.name}</h1>
            <p className="mt-2 text-[var(--web-muted)]">{d.tagline}</p>
            <div className="mt-4 flex items-center gap-3">
              <div className="flex items-center gap-1">
                <Star className="h-5 w-5 fill-[var(--web-tan)] text-[var(--web-tan)]" />
                <span className="font-bold text-[var(--web-brown-dark)]">{d.rating}</span>
                <span className="text-sm text-[var(--web-muted)]">({d.reviewCount})</span>
              </div>
              {d.scoutVerified && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[var(--web-olive)]/15 px-3 py-1 text-xs font-semibold text-[var(--web-olive)]">
                  <ShieldCheck className="h-3.5 w-3.5" /> Scout verified
                </span>
              )}
            </div>
            <div className="mt-4 flex flex-wrap gap-2 text-sm text-[var(--web-muted)]">
              <span className={`${webCard} inline-flex items-center gap-1 px-3 py-1.5`}>
                <Clock className="h-4 w-4" /> {d.isOpen ? "Open" : "Closed"} · {d.hours}
              </span>
              <span className={`${webCard} inline-flex items-center gap-1 px-3 py-1.5`}>
                <MapPin className="h-4 w-4" /> {d.nearestLandmark}
              </span>
            </div>
            {d.type === "event" && d.eventDate && (
              <div className={`${webCard} mt-4 p-4`}>
                <p className="text-xs font-semibold uppercase text-[var(--web-tan)]">{d.eventDate}</p>
                <p className="font-display text-xl font-bold text-[var(--web-brown-dark)]">{d.eventPrice}</p>
              </div>
            )}
            <p className="mt-6 text-sm leading-relaxed text-[var(--web-brown-dark)]">{d.description}</p>
            <div className="mt-6 flex flex-wrap gap-2">
              {d.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-[var(--web-bg)] px-3 py-1 text-xs font-medium ring-1 ring-[var(--web-border)]"
                >
                  #{tag}
                </span>
              ))}
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  toggleSave(d.id);
                  toast.success(isSaved ? "Removed from saved" : "Saved");
                }}
                className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold ${
                  isSaved ? "bg-[var(--web-olive)] text-white" : "bg-[var(--web-brown)] text-white"
                }`}
              >
                <Bookmark className="h-4 w-4" /> {isSaved ? t("saved") : t("save")}
              </button>
              <button
                type="button"
                onClick={() => sharePlace(d.name, d.tagline)}
                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold ring-1 ring-[var(--web-border)]"
              >
                <Share2 className="h-4 w-4" /> {t("share")}
              </button>
              <Link
                to="/navigate/$id"
                params={{ id: d.id }}
                className="inline-flex items-center gap-2 rounded-full bg-[var(--web-olive)] px-5 py-2.5 text-sm font-semibold text-white"
              >
                <Navigation className="h-4 w-4" /> {t("guideMe")}
              </Link>
              <a
                href={mapsHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold ring-1 ring-[var(--web-border)]"
              >
                Open in Maps
              </a>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  checkIn(d.id);
                  toast.success("Checked in!");
                }}
                className="rounded-full bg-[var(--web-bg)] px-4 py-2 text-xs font-semibold ring-1 ring-[var(--web-border)]"
              >
                {t("checkIn")}
              </button>
              <button
                type="button"
                onClick={() => {
                  const tripId = trips[0]?.id;
                  if (tripId) addStopToTrip(tripId, d.id);
                  else void createTrip({ title: `Trip with ${d.name}`, stops: [{ placeId: d.id, order: 0 }] });
                  toast.success(t("addToTrip"));
                }}
                className="rounded-full bg-[var(--web-bg)] px-4 py-2 text-xs font-semibold ring-1 ring-[var(--web-border)]"
              >
                {t("addToTrip")}
              </button>
            </div>
          </div>
        </div>

        <PlaceDetailExtras place={d} enriched={place} variant="web" />

        <section className="mt-10 border-t border-[var(--web-border)] pt-10">
          <h2 className="font-display text-xl font-bold text-[var(--web-brown-dark)]">{t("reviews")}</h2>
          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <div className="space-y-2">
              {placeReviews.length === 0 ? (
                <p className={`${webCard} p-4 text-sm text-[var(--web-muted)]`}>No reviews yet.</p>
              ) : (
                placeReviews.slice(0, 4).map((r) => (
                  <div key={r.createdAt} className={`${webCard} p-4`}>
                    <p className="font-semibold text-[var(--web-brown-dark)]">
                      {r.author} · {r.rating}★
                    </p>
                    <p className="text-sm text-[var(--web-muted)]">{r.text}</p>
                  </div>
                ))
              )}
            </div>
            <div className={`${webCard} space-y-3 p-4`}>
              <p className="text-xs font-semibold text-[var(--web-muted)]">Add your review</p>
              <select
                value={reviewRating}
                onChange={(e) => setReviewRating(Number(e.target.value))}
                className="w-full rounded-lg border border-[var(--web-border)] px-2 py-2 text-sm"
              >
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>
                    {n} stars
                  </option>
                ))}
              </select>
              <textarea
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                placeholder="Share a useful local tip..."
                className="w-full rounded-lg border border-[var(--web-border)] px-3 py-2 text-sm"
              />
              <button
                type="button"
                onClick={() => {
                  if (!reviewText.trim()) return;
                  addReview({
                    placeId: d.id,
                    author: user?.name ?? "Guest",
                    text: reviewText.trim(),
                    rating: reviewRating,
                  });
                  setReviewText("");
                  toast.success("Review posted!");
                }}
                className="w-full rounded-full bg-[var(--web-brown)] py-2 text-sm font-semibold text-white"
              >
                Submit review
              </button>
            </div>
          </div>
        </section>

        <button
          type="button"
          onClick={() => {
            reportIssue(d.id, "listing", "Out of date");
            toast.success("Report submitted");
          }}
          className="mt-6 flex items-center justify-center gap-2 text-sm text-[var(--web-muted)]"
        >
          <AlertTriangle className="h-4 w-4" />
          Report something out of date
        </button>
      </div>
    </div>
  );
}
