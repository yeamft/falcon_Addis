import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AlertTriangle, ChevronLeft, Star } from "lucide-react";
import { toast } from "sonner";
import { PlaceDetailExtras } from "@/components/place/PlaceDetailExtras";
import { PlaceDetailBookingPanel } from "./PlaceDetailBookingPanel";
import { WebAppLayout } from "./layout";
import type { Destination } from "@/lib/mock-data";
import { enrichPlace } from "@/lib/enrich-place";
import { sharePlace } from "@/lib/share";
import { useAppStore } from "@/hooks/use-app-store";
import { useI18n } from "@/i18n/context";

const DETAIL_SECTIONS = [
  { id: "overview", label: "Overview" },
  { id: "details", label: "Details & menu" },
  { id: "reviews", label: "Reviews" },
] as const;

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
  const [activeSection, setActiveSection] = useState<(typeof DETAIL_SECTIONS)[number]["id"]>("overview");
  const [heroIndex, setHeroIndex] = useState(0);

  const place = enrichPlace(d);
  const details = place.details;
  const isSaved = savedPlaceIds.includes(d.id);
  const placeReviews = reviews.filter((r) => r.placeId === d.id);
  const mapsHref = `https://www.google.com/maps/search/?api=1&query=${d.lat},${d.lng}`;
  const gallery = d.gallery.length ? d.gallery : [d.image];
  const heroSrc = gallery[heroIndex] ?? d.image;

  useEffect(() => {
    markVisited(d.id);
  }, [d.id, markVisited]);

  const scrollTo = (id: string) => {
    setActiveSection(id as (typeof DETAIL_SECTIONS)[number]["id"]);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleSave = () => {
    toggleSave(d.id);
    toast.success(isSaved ? "Removed from saved" : "Saved");
  };

  const handleAddToTrip = () => {
    const tripId = trips[0]?.id;
    if (tripId) addStopToTrip(tripId, d.id);
    else void createTrip({ title: `Trip with ${d.name}`, stops: [{ placeId: d.id, order: 0 }] });
    toast.success(t("addToTrip"));
  };

  const bookingPanel = (
    <PlaceDetailBookingPanel
      d={d}
      place={place}
      isSaved={isSaved}
      mapsHref={mapsHref}
      onSave={handleSave}
      onShare={() => sharePlace(d.name, d.tagline)}
      onCheckIn={() => {
        checkIn(d.id);
        toast.success("Checked in!");
      }}
      onAddToTrip={handleAddToTrip}
      guideMeLabel={t("guideMe")}
      saveLabel={t("save")}
      savedLabel={t("saved")}
      shareLabel={t("share")}
      checkInLabel={t("checkIn")}
      addToTripLabel={t("addToTrip")}
    />
  );

  return (
    <WebAppLayout>
      <div className="web-detail-page web-container pb-16 pt-6 lg:pt-8">
        {/* Toolbar */}
        <div className="web-detail-toolbar sticky top-[4.25rem] z-30 -mx-6 border-b border-[var(--web-border)] bg-[var(--web-bg)]/95 px-6 py-3 backdrop-blur-md lg:-mx-10 lg:px-10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Link
              to={d.type === "event" ? "/events" : "/places"}
              className="web-btn-ghost !pl-0"
            >
              <ChevronLeft className="h-4 w-4" />
              Back to {d.type === "event" ? "events" : "places"}
            </Link>
            <nav className="flex gap-1 rounded-lg border border-[var(--web-border)] bg-[var(--web-surface)] p-1 shadow-sm" aria-label="Page sections">
              {DETAIL_SECTIONS.map(({ id, label }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => scrollTo(id)}
                  className={`web-tab ${activeSection === id ? "web-tab-active" : ""}`}
                >
                  {label}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Gallery + booking side-by-side (tablet/desktop) */}
        <div className="web-detail-hero-grid mt-8 grid gap-8 md:grid-cols-[minmax(0,1.65fr)_minmax(280px,360px)] md:items-start xl:grid-cols-[minmax(0,1.75fr)_minmax(300px,380px)]">
          <div className="min-w-0 space-y-3">
            <div className="web-gallery-main web-gallery-main--detail shadow-[var(--web-shadow-md)]">
              <img src={heroSrc} alt={d.name} className="h-full w-full object-cover" />
            </div>
            {gallery.length > 1 && (
              <div className="grid grid-cols-5 gap-2">
                {gallery.slice(0, 5).map((src, i) => (
                  <button
                    key={`${src}-${i}`}
                    type="button"
                    onClick={() => setHeroIndex(i)}
                    className={`web-gallery-thumb ${heroIndex === i ? "web-gallery-thumb-active" : ""}`}
                  >
                    <img src={src} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
            {/* Narrow viewports: booking below gallery */}
            <div className="md:hidden">{bookingPanel}</div>
          </div>

          {/* Side booking column */}
          <div className="hidden md:block">{bookingPanel}</div>
        </div>

        {/* Full-width content */}
        <div className="mt-12 space-y-14">
          <section id="overview" className="web-detail-anchor scroll-mt-32">
            <div className="web-card p-6 lg:p-8">
              <h2 className="web-section-title">About this place</h2>
              <p className="mt-4 max-w-3xl text-[15px] leading-[1.75] text-[var(--web-brown-dark)]/90">
                {d.description}
              </p>
              {place.localWisdom[0] && (
                <blockquote className="mt-6 max-w-2xl border-l-[3px] border-[var(--web-olive)] bg-[var(--web-olive-muted)]/40 py-3 pl-4 pr-4 text-sm italic text-[var(--web-brown-dark)]">
                  {place.localWisdom[0].textEn}
                </blockquote>
              )}
              <div className="mt-6 flex flex-wrap gap-2">
                {d.tags.map((tag) => (
                  <span key={tag} className="web-pill !py-1 !text-xs">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </section>

          <section id="details" className="web-detail-anchor scroll-mt-32">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--web-border)] pb-4">
              <div>
                <h2 className="web-page-title !text-2xl">Plan your visit</h2>
                <p className="mt-1 text-sm text-[var(--web-muted)]">
                  Pricing, vibe, seating, services, and {d.type === "event" ? "tickets" : "menu"}
                </p>
              </div>
              <p className="text-sm font-semibold text-[var(--web-brown)]">{details.priceRangeLabel}</p>
            </div>
            <PlaceDetailExtras place={d} enriched={place} variant="web" layout="grid" />
          </section>

          <section id="reviews" className="web-detail-anchor scroll-mt-32">
            <div className="mb-6 border-b border-[var(--web-border)] pb-4">
              <h2 className="web-page-title !text-2xl">{t("reviews")}</h2>
              <p className="mt-1 text-sm text-[var(--web-muted)]">
                {placeReviews.length > 0
                  ? `${placeReviews.length} community tips`
                  : "Be the first to leave a useful tip"}
              </p>
            </div>

            <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_320px]">
              <div className="space-y-4">
                {placeReviews.length === 0 ? (
                  <div className="web-card flex flex-col items-center justify-center p-16 text-center">
                    <Star className="h-10 w-10 text-[var(--web-border)]" />
                    <p className="mt-4 font-medium text-[var(--web-brown-dark)]">No reviews yet</p>
                  </div>
                ) : (
                  placeReviews.map((r) => (
                    <article key={r.createdAt} className="web-card p-6">
                      <div className="flex items-center justify-between gap-3">
                        <p className="font-semibold text-[var(--web-brown-dark)]">{r.author}</p>
                        <div className="flex gap-0.5">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={`h-4 w-4 ${i < r.rating ? "fill-[var(--web-tan)] text-[var(--web-tan)]" : "text-[var(--web-border)]"}`}
                            />
                          ))}
                        </div>
                      </div>
                      <p className="mt-3 text-sm leading-relaxed text-[var(--web-muted)]">{r.text}</p>
                    </article>
                  ))
                )}
              </div>

              <div className="web-card h-fit space-y-4 p-6 xl:sticky xl:top-28">
                <p className="font-semibold text-[var(--web-brown-dark)]">Write a review</p>
                <select
                  value={reviewRating}
                  onChange={(e) => setReviewRating(Number(e.target.value))}
                  className="web-input !pl-3"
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
                  placeholder="What should visitors know?"
                  rows={6}
                  className="w-full resize-none rounded-lg border border-[var(--web-border)] bg-[var(--web-bg)] px-3 py-2.5 text-sm outline-none focus:border-[var(--web-tan)] focus:ring-[3px] focus:ring-[var(--web-tan)]/15"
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
                  className="web-btn-primary w-full"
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
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-[var(--web-border)] py-4 text-sm text-[var(--web-muted)] transition hover:border-[var(--web-tan)] hover:bg-[var(--web-surface)]"
          >
            <AlertTriangle className="h-4 w-4" />
            Report outdated information
          </button>
        </div>
      </div>
    </WebAppLayout>
  );
}
