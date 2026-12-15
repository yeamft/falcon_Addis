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
  CheckCircle2,
  ChevronDown,
  Download,
  Route as RouteIcon,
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
import { TYPE_LABEL } from "@/lib/categories";
import { fromPriceLabel } from "@/lib/pricing";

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
  const { t } = useI18n();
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

  const difficultyLabel = {
    easy: "Easy to find",
    moderate: "A bit tricky to find",
    tricky: "Hard to find, use the guide",
  }[d.difficulty];
  const place = enrichPlace(d);
  const isSaved = savedPlaceIds.includes(d.id);
  const isOffline = offlinePlaceIds.includes(d.id);
  const placeReviews = reviews.filter((r) => r.placeId === d.id);
  const mapsHref = `https://www.google.com/maps/search/?api=1&query=${d.lat},${d.lng}`;

  const price = d.eventPrice ?? fromPriceLabel(d.prices) ?? "$".repeat(d.priceLevel);
  const goBack = () => {
    if (window.history.length > 1) window.history.back();
    else void navigate({ to: "/places" });
  };
  const addToTrip = () => {
    const tripId = trips[0]?.id;
    if (tripId) addStopToTrip(tripId, d.id);
    else void createTrip({ title: `Trip with ${d.name}`, stops: [{ placeId: d.id, order: 0 }] });
    toast.success("Added to your trip");
  };

  const mobile = (
    <AppShell hideNav>
      {/* Photo */}
      <div className="relative">
        <img src={d.image} alt={d.name} className="aspect-[4/3] w-full object-cover" />
        <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4">
          <RoundButton label="Back" onClick={goBack}>
            <ArrowLeft className="h-5 w-5" />
          </RoundButton>
          <div className="flex gap-2">
            <RoundButton
              label={isSaved ? "Remove from saved" : "Save"}
              active={isSaved}
              onClick={() => {
                toggleSave(d.id);
                toast.success(isSaved ? "Removed from saved" : "Saved");
              }}
            >
              <Bookmark className={`h-5 w-5 ${isSaved ? "fill-current" : ""}`} />
            </RoundButton>
            <RoundButton label="Share" onClick={() => sharePlace(d.name, d.tagline)}>
              <Share2 className="h-5 w-5" />
            </RoundButton>
          </div>
        </div>
      </div>

      <div className="relative z-10 -mt-5 rounded-t-3xl bg-background px-5 pt-6 pb-28">
        {/* Summary */}
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {TYPE_LABEL[d.type]} · {d.neighborhood}
        </p>
        <h1 className="mt-1 font-display text-[26px] font-bold leading-tight">{d.name}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{d.tagline}</p>
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
          <span className="inline-flex items-center gap-1 font-semibold">
            <Star className="h-4 w-4 fill-warning text-warning" />
            {ratingText(d)}
            {isRated(d) && (
              <span className="font-normal text-muted-foreground">
                ({d.reviewCount.toLocaleString()})
              </span>
            )}
          </span>
          <span className={`font-semibold ${d.isOpen ? "text-success" : "text-destructive"}`}>
            {d.isOpen ? "Open now" : "Closed"}
          </span>
          {d.scoutVerified && (
            <span className="inline-flex items-center gap-1 text-success">
              <ShieldCheck className="h-4 w-4" /> Verified
            </span>
          )}
        </div>

        {/* Quick actions */}
        <div className="mt-5 grid grid-cols-4 gap-2">
          <QuickAction label="Directions" href={mapsHref}>
            <MapPin className="h-5 w-5" />
          </QuickAction>
          <QuickAction label="Add to trip" onClick={addToTrip}>
            <RouteIcon className="h-5 w-5" />
          </QuickAction>
          <QuickAction
            label="Check in"
            onClick={() => {
              checkIn(d.id);
              toast.success("Checked in");
            }}
          >
            <CheckCircle2 className="h-5 w-5" />
          </QuickAction>
          <QuickAction
            label={isOffline ? "Saved offline" : "Offline"}
            onClick={() => {
              cacheOffline(d.id);
              toast.success(t("offlineReady"));
            }}
          >
            <Download className="h-5 w-5" />
          </QuickAction>
        </div>

        {d.type === "event" && d.eventDate && (
          <section className="mt-5 rounded-2xl bg-primary/10 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              {d.eventDate}
            </p>
            <p className="mt-1 font-display text-lg font-bold">{d.eventPrice}</p>
            <p className="text-xs text-muted-foreground">At the door · cash or transfer</p>
          </section>
        )}

        {/* Key info */}
        <ul className="mt-5 divide-y divide-border rounded-2xl bg-card ring-1 ring-border">
          <InfoRow icon={<Clock className="h-4 w-4" />} title={d.hours}>
            {d.isOpen ? "Open now" : "Closed now"}
          </InfoRow>
          <InfoRow icon={<Navigation className="h-4 w-4" />} title={`Near ${d.nearestLandmark}`}>
            {d.walkFromLandmark} · {difficultyLabel}
          </InfoRow>
          <InfoRow icon={<Users className="h-4 w-4" />} title="Crowd">
            <span className="capitalize">{d.crowd}</span>
          </InfoRow>
          {d.scoutVerified && (
            <InfoRow icon={<ShieldCheck className="h-4 w-4" />} title="Checked by a scout">
              {d.verifiedAgo}
            </InfoRow>
          )}
        </ul>

        {/* About */}
        <section className="mt-6">
          <h2 className="font-display text-lg font-bold">About</h2>
          <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{d.description}</p>
        </section>

        {/* Photos */}
        {d.gallery.length > 0 && (
          <section className="mt-6">
            <h2 className="font-display text-lg font-bold">Photos</h2>
            <div className="no-scrollbar -mx-5 mt-3 flex snap-x gap-2 overflow-x-auto px-5">
              {d.gallery.map((src, i) => (
                <img
                  key={i}
                  src={src}
                  alt={`${d.name} photo ${i + 1}`}
                  loading="lazy"
                  className="h-32 w-44 shrink-0 snap-start rounded-xl object-cover"
                />
              ))}
            </div>
          </section>
        )}

        <PlaceDetailExtras place={d} enriched={place} variant="mobile" />

        {/* Reviews */}
        <section className="mt-6">
          <button
            type="button"
            onClick={() => setShowReviews(!showReviews)}
            aria-expanded={showReviews}
            className="flex w-full items-center justify-between rounded-2xl bg-card px-4 py-3.5 ring-1 ring-border"
          >
            <span className="font-display text-base font-bold">
              {t("reviews")}
              {placeReviews.length > 0 && (
                <span className="ml-1.5 font-sans text-sm font-normal text-muted-foreground">
                  {placeReviews.length}
                </span>
              )}
            </span>
            <ChevronDown
              className={`h-5 w-5 text-muted-foreground transition ${showReviews ? "rotate-180" : ""}`}
            />
          </button>
          {showReviews && (
            <>
              <div className="mt-3 space-y-2">
                {placeReviews.length === 0 ? (
                  <p className="px-1 text-sm text-muted-foreground">
                    No reviews yet. Be the first.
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
                <div className="flex gap-1" role="radiogroup" aria-label="Your rating">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      role="radio"
                      aria-checked={reviewRating === n}
                      aria-label={`${n} stars`}
                      onClick={() => setReviewRating(n)}
                      className="p-1"
                    >
                      <Star
                        className={`h-6 w-6 ${n <= reviewRating ? "fill-warning text-warning" : "text-muted-foreground/40"}`}
                      />
                    </button>
                  ))}
                </div>
                <textarea
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  placeholder="Share a useful tip…"
                  rows={3}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
                />
                <button
                  type="button"
                  disabled={!reviewText.trim()}
                  onClick={() => {
                    addReview({
                      placeId: d.id,
                      author: user?.name ?? "Guest",
                      text: reviewText.trim(),
                      rating: reviewRating,
                    });
                    setReviewText("");
                    setReviewRating(5);
                    toast.success("Review posted, thank you!");
                  }}
                  className="w-full rounded-lg bg-primary px-3 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-50"
                >
                  Post review
                </button>
              </div>
            </>
          )}
        </section>

        <div className="mt-6 flex items-center justify-center gap-4 text-xs text-muted-foreground">
          <button type="button" onClick={() => shareWhatsApp(d.name, window.location.href)}>
            WhatsApp
          </button>
          <span aria-hidden>·</span>
          <button type="button" onClick={() => shareTelegram(d.name, window.location.href)}>
            Telegram
          </button>
          <span aria-hidden>·</span>
          <button
            type="button"
            onClick={() => {
              reportIssue(d.id, "listing", "Out of date");
              toast.success("Thanks, a scout will check it.");
            }}
            className="inline-flex items-center gap-1"
          >
            <AlertTriangle className="h-3.5 w-3.5" /> Report
          </button>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-[480px] border-t border-border bg-background/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur">
        <div className="flex items-center gap-3">
          <div className="min-w-0">
            <p className="text-[11px] text-muted-foreground">
              {d.type === "event" ? "Entry" : "Price"}
            </p>
            <p className="truncate font-display text-base font-bold">{price}</p>
          </div>
          <Link
            to="/map"
            search={{ to: d.id }}
            className="ml-auto flex h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-primary px-4 text-[15px] font-semibold text-primary-foreground"
          >
            <Navigation className="h-5 w-5" />
            {t("guideMe")}
          </Link>
        </div>
      </div>
    </AppShell>
  );

  return <ResponsiveLayout web={<PlaceDetailWeb d={d} />} mobile={mobile} />;
}

function RoundButton({
  label,
  active,
  onClick,
  children,
}: {
  label: string;
  active?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`flex h-10 w-10 items-center justify-center rounded-full shadow backdrop-blur ${
        active ? "bg-primary text-primary-foreground" : "bg-background/90 text-foreground"
      }`}
    >
      {children}
    </button>
  );
}

function QuickAction({
  label,
  href,
  onClick,
  children,
}: {
  label: string;
  href?: string;
  onClick?: () => void;
  children: React.ReactNode;
}) {
  const body = (
    <>
      <span className="grid h-12 w-12 place-items-center rounded-full bg-primary/10 text-primary">
        {children}
      </span>
      <span className="text-[11px] font-semibold leading-tight">{label}</span>
    </>
  );
  const cls = "flex flex-col items-center gap-1.5 text-center active:opacity-70";
  return href ? (
    <a href={href} target="_blank" rel="noreferrer" className={cls}>
      {body}
    </a>
  ) : (
    <button type="button" onClick={onClick} className={cls}>
      {body}
    </button>
  );
}

function InfoRow({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <li className="flex items-start gap-3 px-4 py-3">
      <span className="mt-0.5 text-muted-foreground">{icon}</span>
      <div className="min-w-0">
        <p className="text-sm font-semibold">{title}</p>
        <p className="text-xs text-muted-foreground">{children}</p>
      </div>
    </li>
  );
}
