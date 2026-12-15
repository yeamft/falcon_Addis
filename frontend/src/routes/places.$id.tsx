import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Star,
  ShieldCheck,
  MapPin,
  Clock,
  Users,
  Navigation,
  Bookmark,
  Share2,
  AlertTriangle,
  Camera,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { PlaceDetailWeb } from "@/components/web/PlaceDetailWeb";
import { ResponsiveLayout, WebPageShell } from "@/components/web/layout";
import { usePlacesCatalog } from "@/lib/places-catalog";
import { PlaceDetailExtras } from "@/components/place/PlaceDetailExtras";
import { enrichPlace } from "@/lib/enrich-place";
import { sharePlace, shareTelegram, shareWhatsApp } from "@/lib/share";
import { useAppStore } from "@/hooks/use-app-store";
import { useI18n } from "@/i18n/context";
import { toast } from "sonner";
import { isRated, ratingText } from "@/lib/rating";

export const Route = createFileRoute("/places/$id")({
  component: PlaceDetail,
});

function PlaceDetail() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const { getById } = usePlacesCatalog();
  const d = getById(id);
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
    cacheOffline,
    offlinePlaceIds,
    reportIssue,
  } = useAppStore();
  const { t, lang } = useI18n();
  const [reviewText, setReviewText] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [showReviews, setShowReviews] = useState(false);

  useEffect(() => {
    if (d) markVisited(d.id);
  }, [d?.id, markVisited]);

  if (!d) {
    return (
      <ResponsiveLayout
        web={
          <WebPageShell title="Place not found">
            <Link to="/" className="text-[var(--web-tan)]">
              ← Back to discover
            </Link>
          </WebPageShell>
        }
        mobile={
          <AppShell>
            <div className="p-8 text-center">
              <p className="text-muted-foreground">Place not found.</p>
              <Link to="/" className="mt-4 inline-block text-primary">
                ← Back to discover
              </Link>
            </div>
          </AppShell>
        }
      />
    );
  }

  const difficultyMeta = {
    easy: { color: "bg-success text-success-foreground", label: "Easy to find" },
    moderate: { color: "bg-warning text-warning-foreground", label: "Moderate" },
    tricky: { color: "bg-destructive text-destructive-foreground", label: "Tricky — use guide" },
  }[d.difficulty];
  const place = enrichPlace(d);
  const isSaved = savedPlaceIds.includes(d.id);
  const isOffline = offlinePlaceIds.includes(d.id);
  const placeReviews = reviews.filter((r) => r.placeId === d.id);
  const mapsHref = `https://www.google.com/maps/search/?api=1&query=${d.lat},${d.lng}`;

  useEffect(() => {
    markVisited(d.id);
  }, [d.id, markVisited]);

  const mobile = (
    <AppShell hideNav>
      {/* Hero */}
      <div className="relative">
        <img src={d.image} alt={d.name} className="aspect-[4/3] w-full object-cover" />
        <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4">
          <button
            onClick={() => navigate({ to: "/" })}
            aria-label="Back"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-background/90 text-foreground shadow backdrop-blur"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div className="flex gap-2">
            <button
              onClick={() => {
                const wasSaved = isSaved;
                toggleSave(d.id);
                toast.success(wasSaved ? "Removed from saved" : "Saved to your list");
              }}
              aria-label="Save"
              className={`flex h-10 w-10 items-center justify-center rounded-full shadow backdrop-blur ${
                isSaved ? "bg-primary text-primary-foreground" : "bg-background/90 text-foreground"
              }`}
            >
              <Bookmark className="h-5 w-5" />
            </button>
            <button
              type="button"
              aria-label="Share"
              onClick={() => sharePlace(d.name, d.tagline)}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-background/90 text-foreground shadow backdrop-blur"
            >
              <Share2 className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>

      <div className="-mt-6 rounded-t-3xl bg-background px-5 pt-5 pb-32">
        {/* Title */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              {d.type === "event" ? "Event" : (d.cuisine ?? d.type)}
              {" · "}
              {d.neighborhood}
            </p>
            <h1 className="font-display text-2xl font-bold">{d.name}</h1>
            <p className="mt-1 text-sm text-muted-foreground">{d.tagline}</p>
          </div>
          <div className="shrink-0 rounded-xl bg-secondary px-3 py-2 text-center">
            <div className="flex items-center gap-1">
              <Star className="h-3.5 w-3.5 fill-warning text-warning" />
              <span className="text-sm font-bold">{ratingText(d)}</span>
            </div>
            <p className="text-[10px] text-muted-foreground">
              {isRated(d) ? `${d.reviewCount} reviews` : "No reviews"}
            </p>
          </div>
        </div>

        {/* Trust row */}
        <div className="mt-4 flex flex-wrap gap-2">
          {d.scoutVerified && (
            <Badge icon={<ShieldCheck className="h-3 w-3" />} color="success">
              Scout verified · {d.verifiedAgo}
            </Badge>
          )}
          <Badge icon={<Clock className="h-3 w-3" />} color={d.isOpen ? "success" : "destructive"}>
            {d.isOpen ? "Open now" : "Closed"} · {d.hours}
          </Badge>
          <Badge icon={<Users className="h-3 w-3" />} color="muted">
            {d.crowd}
          </Badge>
        </div>

        {/* Difficulty banner */}
        <div className="mt-4 flex items-start gap-3 rounded-2xl border border-border bg-card p-4">
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${difficultyMeta.color}`}
          >
            <Navigation className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold">{difficultyMeta.label}</p>
            <p className="text-xs text-muted-foreground">
              Nearest landmark:{" "}
              <span className="font-medium text-foreground">{d.nearestLandmark}</span> ·{" "}
              {d.walkFromLandmark}
            </p>
          </div>
        </div>
        <a
          href={mapsHref}
          target="_blank"
          rel="noreferrer"
          className="mt-3 inline-flex items-center gap-2 rounded-xl bg-secondary px-3 py-2 text-xs font-semibold text-secondary-foreground"
        >
          <MapPin className="h-3.5 w-3.5" /> Open in Maps
        </a>

        {/* Description */}
        <section className="mt-6">
          <h2 className="font-display text-base font-bold">About</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{d.description}</p>
        </section>

        <PlaceDetailExtras place={d} enriched={place} variant="mobile" />

        {/* Event extra */}
        {d.type === "event" && (
          <section className="mt-5 rounded-2xl bg-primary/10 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              {d.eventDate}
            </p>
            <p className="mt-1 font-display text-lg font-bold">{d.eventPrice}</p>
            <p className="text-xs text-muted-foreground">at the door · cash or transfer</p>
          </section>
        )}

        {/* Gallery */}
        <section className="mt-6">
          <h2 className="font-display text-base font-bold">Photos</h2>
          <div className="no-scrollbar -mx-5 mt-3 flex gap-2 overflow-x-auto px-5">
            {d.gallery.map((src, i) => (
              <img
                key={i}
                src={src}
                alt={`${d.name} photo ${i + 1}`}
                loading="lazy"
                className="h-28 w-40 shrink-0 rounded-xl object-cover"
              />
            ))}
          </div>
        </section>

        <section className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => shareWhatsApp(d.name, window.location.href)}
            className="rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold"
          >
            WhatsApp
          </button>
          <button
            type="button"
            onClick={() => shareTelegram(d.name, window.location.href)}
            className="rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold"
          >
            Telegram
          </button>
          <button
            type="button"
            onClick={() => {
              cacheOffline(d.id);
              toast.success(t("offlineReady"));
            }}
            className="rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold"
          >
            {isOffline ? "Cached offline" : "Cache offline"}
          </button>
        </section>

        {/* Tags */}
        <section className="mt-6">
          <div className="flex flex-wrap gap-2">
            {d.tags.map((t) => (
              <span
                key={t}
                className="rounded-full bg-secondary px-3 py-1 text-xs font-medium capitalize text-secondary-foreground"
              >
                #{t}
              </span>
            ))}
          </div>
        </section>

        <section className="mt-6">
          <button
            type="button"
            onClick={() => setShowReviews(!showReviews)}
            className="font-display text-base font-bold"
          >
            {t("reviews")} {showReviews ? "▲" : "▼"}
          </button>
          {!showReviews && (
            <p className="mt-1 text-xs text-muted-foreground">
              Local wisdom is prioritized — expand for traditional reviews.
            </p>
          )}
          {showReviews && (
            <>
              <div className="mt-3 space-y-2">
                {placeReviews.length === 0 ? (
                  <p className="rounded-xl bg-card p-3 text-sm text-muted-foreground ring-1 ring-border">
                    No reviews yet.
                  </p>
                ) : (
                  placeReviews.slice(0, 4).map((r) => (
                    <div key={r.createdAt} className="rounded-xl bg-card p-3 ring-1 ring-border">
                      <p className="text-sm font-semibold">
                        {r.author} · {r.rating}★
                      </p>
                      <p className="text-sm text-muted-foreground">{r.text}</p>
                    </div>
                  ))
                )}
              </div>
              <div className="mt-3 space-y-2 rounded-xl bg-card p-3 ring-1 ring-border">
                <p className="text-xs font-semibold">Add your review</p>
                <select
                  value={reviewRating}
                  onChange={(e) => setReviewRating(Number(e.target.value))}
                  className="w-full rounded-lg border border-border bg-background px-2 py-2 text-sm"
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
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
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
                    setReviewRating(5);
                    toast.success("Review posted — thank you!");
                  }}
                  className="w-full rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground"
                >
                  Submit review
                </button>
              </div>
            </>
          )}
        </section>

        {/* Report */}
        <button
          type="button"
          onClick={() => {
            reportIssue(d.id, "listing", "Out of date");
            toast.success("Report submitted — scout may verify.");
          }}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-border py-3 text-xs font-medium text-muted-foreground"
        >
          <AlertTriangle className="h-3.5 w-3.5" />
          Report something out of date
        </button>
      </div>

      {/* Sticky CTA */}
      <div className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-[480px] border-t border-border bg-background/95 p-4 backdrop-blur">
        <div className="mb-2 flex gap-2">
          <button
            type="button"
            onClick={() => {
              checkIn(d.id);
              toast.success("Checked in!");
            }}
            className="flex-1 rounded-xl bg-secondary py-2 text-xs font-semibold"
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
            className="flex-1 rounded-xl bg-secondary py-2 text-xs font-semibold"
          >
            {t("addToTrip")}
          </button>
        </div>
        <div className="flex gap-2">
          <button type="button" className="flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary">
            <Camera className="h-5 w-5" />
          </button>
          <Link
            to="/map"
            search={{ to: d.id }}
            className="flex h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-primary text-base font-semibold text-primary-foreground"
          >
            <Navigation className="h-5 w-5" />
            {t("guideMe")}
          </Link>
        </div>
        <div style={{ height: "env(safe-area-inset-bottom)" }} />
      </div>
    </AppShell>
  );

  return <ResponsiveLayout web={<PlaceDetailWeb d={d} />} mobile={mobile} />;
}

function Badge({
  icon,
  color,
  children,
}: {
  icon: React.ReactNode;
  color: "success" | "destructive" | "muted";
  children: React.ReactNode;
}) {
  const map = {
    success: "bg-success/15 text-success",
    destructive: "bg-destructive/15 text-destructive",
    muted: "bg-secondary text-secondary-foreground",
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ${map[color]}`}
    >
      {icon}
      {children}
    </span>
  );
}
