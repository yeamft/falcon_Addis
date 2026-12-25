import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { PlaceDetailExtras } from "@/components/place/PlaceDetailExtras";
import { PhotoCredit } from "@/components/place/PhotoCredit";
import { PlaceContact } from "@/components/place/PlaceContact";
import { PlaceFacts } from "@/components/place/PlaceFacts";
import { PlacePriceList } from "@/components/place/PlacePriceList";
import { PlaceReviews } from "@/components/place/PlaceReviews";
import { ReportIssueForm } from "@/components/place/ReportIssueForm";
import { PlaceDetailBookingPanel } from "./PlaceDetailBookingPanel";
import { WebAppLayout, WebBreadcrumb } from "./layout";
import type { Destination } from "@/lib/mock-data";
import { curatedDetails, googleMapsHref } from "@/lib/place-details";
import { usePlaceReviews } from "@/lib/place-reviews";
import { isMenuItem } from "@/lib/pricing";
import { sharePlace } from "@/lib/share";
import { useAppStore } from "@/hooks/use-app-store";
import { useI18n } from "@/i18n/context";
import { LazyImage } from "@/components/ui/lazy-image";

export function PlaceDetailWeb({ d }: { d: Destination }) {
  const {
    user,
    savedPlaceIds,
    trips,
    toggleSave,
    markVisited,
    checkIn,
    addStopToTrip,
    createTrip,
  } = useAppStore();
  const navigate = useNavigate();
  const { t } = useI18n();
  const { reviews, rating, reviewCount, refetch } = usePlaceReviews(d);
  const details = useMemo(() => curatedDetails(d), [d]);
  const [heroIndex, setHeroIndex] = useState(0);

  const hasMenu = (d.prices ?? []).some(isMenuItem);
  const sections = [
    { id: "overview", label: "Overview" },
    { id: "prices", label: d.type === "event" ? "Tickets" : hasMenu ? "Menu" : "Prices" },
    ...(details ? [{ id: "details", label: "Details" }] : []),
    { id: "reviews", label: reviewCount > 0 ? `Reviews (${reviewCount})` : "Reviews" },
  ];
  const [active, setActive] = useState("overview");

  const isSaved = savedPlaceIds.includes(d.id);
  const mapsHref = googleMapsHref(d);
  const gallery = d.gallery.length ? d.gallery : [d.image];

  useEffect(() => {
    markVisited(d.id);
  }, [d.id, markVisited]);

  // Highlight the section in view as the page scrolls.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-140px 0px -55% 0px" },
    );
    for (const s of sections) {
      const el = document.getElementById(s.id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [d.id, details]);

  const scrollTo = (id: string) =>
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

  const panel = (
    <PlaceDetailBookingPanel
      d={d}
      rating={rating}
      reviewCount={reviewCount}
      isSaved={isSaved}
      mapsHref={mapsHref}
      onSave={() => {
        toggleSave(d.id);
        toast.success(isSaved ? "Removed from saved" : "Saved");
      }}
      onShare={() => sharePlace(d.name, d.tagline)}
      onCheckIn={() => {
        checkIn(d.id);
        toast.success("Checked in!");
      }}
      onAddToTrip={async () => {
        if (!user) {
          toast.info("Sign in to plan a trip");
          void navigate({ to: "/login", search: { redirect: `/places/${d.id}` } });
          return;
        }
        const tripId = trips[0]?.id;
        try {
          if (tripId) await addStopToTrip(tripId, d.id);
          else
            await createTrip({
              title: `Trip with ${d.name}`,
              stops: [{ placeId: d.id, order: 0 }],
            });
          toast.success(tripId ? `Added to ${trips[0].title}` : "Started a new trip");
        } catch (error) {
          toast.error(
            `Couldn't update your trip: ${error instanceof Error ? error.message : "Please try again"}`,
          );
        }
      }}
      onShowReviews={() => scrollTo("reviews")}
      labels={{
        save: t("save"),
        saved: t("saved"),
        share: t("share"),
        checkIn: t("checkIn"),
        addToTrip: t("addToTrip"),
        guideMe: t("guideMe"),
      }}
    />
  );

  return (
    <WebAppLayout>
      <div className="web-container pb-16 pt-4">
        {/* Breadcrumb + section tabs */}
        <div className="sticky top-[4.25rem] z-30 -mx-6 border-b border-[var(--web-border)] bg-[var(--web-bg)]/95 px-6 py-2.5 backdrop-blur-md lg:-mx-10 lg:px-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <WebBreadcrumb
              items={[
                d.type === "event"
                  ? { label: "Events", to: "/events" }
                  : { label: "Places", to: "/places" },
                { label: d.name },
              ]}
            />
            <nav className="flex gap-1 overflow-x-auto" aria-label="Page sections">
              {sections.map(({ id, label }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => scrollTo(id)}
                  aria-current={active === id ? "true" : undefined}
                  className={`web-tab whitespace-nowrap ${active === id ? "web-tab-active" : ""}`}
                >
                  {label}
                </button>
              ))}
            </nav>
          </div>
        </div>

        <div className="mt-6 grid gap-8 md:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_380px]">
          {/* Main column */}
          <div className="min-w-0 space-y-12">
            <div className="space-y-2">
              <div className="overflow-hidden rounded-2xl bg-muted shadow-[var(--web-shadow-md)]">
                <LazyImage
                  eager
                  src={gallery[heroIndex] ?? d.image}
                  alt={d.name}
                  className="aspect-[16/9] w-full object-cover"
                />
              </div>
              <PhotoCredit
                place={d}
                index={gallery[heroIndex] ? heroIndex : 0}
                className="text-[var(--web-muted)]"
              />
              {gallery.length > 1 && (
                <div className="grid grid-cols-5 gap-2">
                  {gallery.slice(0, 5).map((src, i) => (
                    <button
                      key={`${src}-${i}`}
                      type="button"
                      onClick={() => setHeroIndex(i)}
                      aria-label={`Show photo ${i + 1}`}
                      className={`web-gallery-thumb ${heroIndex === i ? "web-gallery-thumb-active" : ""}`}
                    >
                      <LazyImage src={src} alt="" className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Narrow screens: summary card under the photos */}
            <div className="md:hidden">{panel}</div>

            <Section
              id="overview"
              title={d.type === "event" ? "About this event" : "About this place"}
            >
              <p className="max-w-3xl text-[15px] leading-[1.75] text-[var(--web-brown-dark)]/90">
                {d.description}
              </p>
              {d.tags.length > 0 && (
                <div className="mt-5 flex flex-wrap gap-2">
                  {d.tags.map((tag) => (
                    <span key={tag} className="web-pill !py-1 !text-xs capitalize">
                      {tag}
                    </span>
                  ))}
                </div>
              )}
              <div className="mt-6 grid max-w-3xl gap-6 sm:grid-cols-2">
                <PlaceFacts place={d} variant="web" />
                <PlaceContact place={d} variant="web" />
              </div>
            </Section>

            <Section
              id="prices"
              title={d.type === "event" ? "Tickets" : hasMenu ? "Menu" : "Prices"}
              subtitle={
                hasMenu
                  ? "Dishes and drinks, as listed"
                  : d.prices?.length
                    ? "What a visit costs, as listed"
                    : undefined
              }
            >
              <div className="web-card p-6">
                <PlacePriceList place={d} variant="web" />
              </div>
            </Section>

            {details && (
              <Section id="details" title="Plan your visit">
                <PlaceDetailExtras place={d} details={details} variant="web" />
              </Section>
            )}

            <Section
              id="reviews"
              title={t("reviews")}
              subtitle={
                reviewCount > 0
                  ? `${rating.toFixed(1)} average from ${reviewCount} review${reviewCount === 1 ? "" : "s"}`
                  : undefined
              }
            >
              <PlaceReviews
                place={d}
                reviews={reviews}
                variant="web"
                onPosted={() => void refetch()}
              />
            </Section>

            <ReportIssueForm placeId={d.id} variant="web" />
          </div>

          {/* Side column */}
          <aside className="hidden md:block">{panel}</aside>
        </div>
      </div>
    </WebAppLayout>
  );
}

function Section({
  id,
  title,
  subtitle,
  children,
}: {
  id: string;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-36" aria-labelledby={`${id}-title`}>
      <div className="mb-4">
        <h2 id={`${id}-title`} className="web-page-title !text-2xl">
          {title}
        </h2>
        {subtitle && <p className="mt-1 text-sm text-[var(--web-muted)]">{subtitle}</p>}
      </div>
      {children}
    </section>
  );
}
