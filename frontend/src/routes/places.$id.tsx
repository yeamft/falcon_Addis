import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo } from "react";
import {
  ArrowLeft,
  Bookmark,
  CalendarDays,
  CheckCircle2,
  Clock,
  Download,
  MapPin,
  Navigation,
  Phone,
  Route as RouteIcon,
  Share2,
  ShieldCheck,
  Star,
} from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { PlaceDetailExtras } from "@/components/place/PlaceDetailExtras";
import { PhotoCredit } from "@/components/place/PhotoCredit";
import { PlaceContact } from "@/components/place/PlaceContact";
import { PlaceFacts } from "@/components/place/PlaceFacts";
import { PlacePriceList } from "@/components/place/PlacePriceList";
import { PlaceReviews } from "@/components/place/PlaceReviews";
import { ReportIssueForm } from "@/components/place/ReportIssueForm";
import { PlaceDetailWeb } from "@/components/web/PlaceDetailWeb";
import { ResponsiveLayout, WebPageShell } from "@/components/web/layout";
import { useAppStore } from "@/hooks/use-app-store";
import { useI18n } from "@/i18n/context";
import { BRAND } from "@/lib/brand";
import { TYPE_LABEL } from "@/lib/categories";
import type { Destination } from "@/lib/mock-data";
import { curatedDetails, googleMapsHref, splitDescription } from "@/lib/place-details";
import { usePlaceReviews } from "@/lib/place-reviews";
import { usePlacesCatalog } from "@/lib/places-catalog";
import { isMenuItem, placePriceLabel, PRICE_NOT_LISTED } from "@/lib/pricing";
import { sharePlace, shareTelegram, shareWhatsApp } from "@/lib/share";
import { miniAppLink } from "@/lib/telegram-mini-app";
import { LazyImage } from "@/components/ui/lazy-image";
import { PlaceDetailSkeleton } from "@/components/skeletons";

export const Route = createFileRoute("/places/$id")({
  component: PlaceDetail,
});

function PlaceDetail() {
  const { id } = Route.useParams();
  const { getById, isLoading } = usePlacesCatalog();
  const d = getById(id);

  useEffect(() => {
    if (d) document.title = `${d.name} — ${BRAND}`;
  }, [d]);

  // Still loading: don't say "not found" before the catalog has arrived.
  if (!d && isLoading) {
    return (
      <ResponsiveLayout
        web={
          <WebPageShell title="Loading…">
            <PlaceDetailSkeleton className="max-w-4xl" />
          </WebPageShell>
        }
        mobile={
          <AppShell hideNav>
            <PlaceDetailSkeleton className="p-4" />
          </AppShell>
        }
      />
    );
  }

  if (!d) {
    return (
      <ResponsiveLayout
        web={
          <WebPageShell title="Place not found">
            <div className="web-card p-12 text-center">
              <p className="font-semibold text-[var(--web-brown-dark)]">
                We couldn't find this place
              </p>
              <p className="mt-1 text-sm text-[var(--web-muted)]">
                It may have been removed or the link is wrong.
              </p>
              <Link to="/places" className="web-btn-primary mt-6 inline-flex">
                Browse places
              </Link>
            </div>
          </WebPageShell>
        }
        mobile={
          <AppShell>
            <div className="p-8 text-center">
              <p className="font-semibold">We couldn't find this place</p>
              <Link to="/places" className="mt-4 inline-block text-primary">
                Browse places
              </Link>
            </div>
          </AppShell>
        }
      />
    );
  }

  return <ResponsiveLayout web={<PlaceDetailWeb d={d} />} mobile={<PlaceDetailMobile d={d} />} />;
}

function PlaceDetailMobile({ d }: { d: Destination }) {
  const navigate = useNavigate();
  const {
    user,
    savedPlaceIds,
    trips,
    toggleSave,
    markVisited,
    checkIn,
    addStopToTrip,
    createTrip,
    cacheOffline,
    offlinePlaceIds,
  } = useAppStore();
  const { t } = useI18n();
  const { reviews, rating, reviewCount, refetch } = usePlaceReviews(d);
  const details = useMemo(() => curatedDetails(d), [d]);

  useEffect(() => {
    markVisited(d.id);
  }, [d.id, markVisited]);

  const isSaved = savedPlaceIds.includes(d.id);
  const isOffline = offlinePlaceIds.includes(d.id);
  const price = placePriceLabel(d);
  const showLiveInfo = !d.placeholderInfo;
  const { about, hours, phones } = useMemo(() => splitDescription(d.description), [d.description]);
  const hasMenu = (d.prices ?? []).some(isMenuItem);
  const hasPrices = (d.prices ?? []).length > 0;
  // Imported places repeat the start of their description as the tagline; "About" has it in full.
  const tagline = d.tagline && !d.description.startsWith(d.tagline) ? d.tagline : null;
  const difficultyLabel = {
    easy: "Easy to find",
    moderate: "A bit tricky to find",
    tricky: "Hard to find, use the guide",
  }[d.difficulty];

  const goBack = () => {
    if (window.history.length > 1) window.history.back();
    else void navigate({ to: "/places" });
  };
  const addToTrip = async () => {
    if (!user) {
      toast.info("Sign in to plan a trip");
      void navigate({ to: "/login", search: { redirect: `/places/${d.id}` } });
      return;
    }
    const tripId = trips[0]?.id;
    try {
      if (tripId) await addStopToTrip(tripId, d.id);
      else await createTrip({ title: `Trip with ${d.name}`, stops: [{ placeId: d.id, order: 0 }] });
      toast.success(tripId ? `Added to ${trips[0].title}` : "Started a new trip");
    } catch (error) {
      toast.error(
        `Couldn't update your trip: ${error instanceof Error ? error.message : "Please try again"}`,
      );
    }
  };

  const priceSection = (
    <MobileSection title={d.type === "event" ? "Tickets" : hasMenu ? "Menu" : "Prices"}>
      <div className="rounded-2xl bg-card p-4 ring-1 ring-border">
        <PlacePriceList place={d} variant="mobile" />
      </div>
    </MobileSection>
  );

  return (
    <AppShell hideNav>
      {/* Photo */}
      <div className="relative">
        <LazyImage
          eager
          src={d.image}
          alt={d.name}
          className="aspect-[16/10] w-full object-cover"
        />
        <PhotoCredit
          place={d}
          className="absolute right-2 bottom-7 rounded bg-black/50 px-2 py-0.5 text-white [&_a]:text-white"
        />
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

      <div className="relative z-10 -mt-5 space-y-6 rounded-t-3xl bg-background px-5 pt-6 pb-28">
        {/* Summary */}
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            {d.cuisine ?? TYPE_LABEL[d.type]} · {d.neighborhood}
          </p>
          <h1 className="mt-1 font-display text-[26px] font-bold leading-tight">{d.name}</h1>
          {tagline && <p className="mt-1 text-sm text-muted-foreground">{tagline}</p>}
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
            <a href="#reviews" className="inline-flex items-center gap-1 font-semibold">
              <Star className="h-4 w-4 fill-amber-500 text-amber-500" />
              {reviewCount > 0 ? (
                <>
                  {rating.toFixed(1)}
                  <span className="font-normal text-muted-foreground">
                    ({reviewCount.toLocaleString()})
                  </span>
                </>
              ) : (
                <span className="font-normal text-muted-foreground">New</span>
              )}
            </a>
            {showLiveInfo && d.type !== "event" && (
              <span className={`font-semibold ${d.isOpen ? "text-success" : "text-destructive"}`}>
                {d.isOpen ? "Open now" : "Closed"}
              </span>
            )}
            {d.scoutVerified && (
              <span className="inline-flex items-center gap-1 text-success">
                <ShieldCheck className="h-4 w-4" /> Verified
              </span>
            )}
          </div>
        </div>

        {/* Quick actions */}
        <div className={`grid gap-2 ${d.phone ? "grid-cols-5" : "grid-cols-4"}`}>
          {d.phone && (
            <QuickAction label="Call" href={`tel:${d.phone.replace(/[^\d+]/g, "")}`}>
              <Phone className="h-5 w-5" />
            </QuickAction>
          )}
          <QuickAction label="Directions" href={googleMapsHref(d)}>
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

        {/* Key info */}
        <ul className="divide-y divide-border rounded-2xl bg-card ring-1 ring-border">
          {d.type === "event" && d.eventDate && (
            <InfoRow icon={<CalendarDays className="h-4 w-4" />} title={d.eventDate}>
              {d.neighborhood}
            </InfoRow>
          )}
          {showLiveInfo && d.type !== "event" && (
            <InfoRow icon={<Clock className="h-4 w-4" />} title={d.hours}>
              {d.isOpen ? "Open now" : "Closed now"}
            </InfoRow>
          )}
          {!showLiveInfo && hours.length > 0 && (
            <InfoRow icon={<Clock className="h-4 w-4" />} title="Opening hours">
              {hours.map((h) => (
                <span key={h} className="block">
                  {h}
                </span>
              ))}
            </InfoRow>
          )}
          <InfoRow
            icon={<MapPin className="h-4 w-4" />}
            title={showLiveInfo ? `Near ${d.nearestLandmark}` : (d.address ?? d.neighborhood)}
          >
            {showLiveInfo
              ? `${d.walkFromLandmark} · ${difficultyLabel}`
              : d.address
                ? d.neighborhood
                : "Exact directions not added yet"}
          </InfoRow>
          {d.scoutVerified && (
            <InfoRow icon={<ShieldCheck className="h-4 w-4" />} title="Checked by a scout">
              {d.verifiedAgo}
            </InfoRow>
          )}
        </ul>

        {hasPrices && priceSection}
        {details && details.menu.length > 0 && (
          <PlaceDetailExtras
            place={d}
            details={{
              menu: details.menu,
              menuNote: details.menuNote,
              services: [],
              goodToKnow: [],
            }}
            variant="mobile"
          />
        )}

        {about && (
          <MobileSection title="About">
            <p className="text-[15px] leading-relaxed text-muted-foreground">{about}</p>
          </MobileSection>
        )}

        <MobileSection title="Good to know">
          <PlaceFacts place={d} variant="mobile" />
        </MobileSection>

        {(d.phone || d.website || d.source === "overture" || (showLiveInfo && d.address)) && (
          <MobileSection title="Contact">
            {/* The address is already in the key info above, unless directions took its place. */}
            <PlaceContact
              place={showLiveInfo ? d : { ...d, address: undefined }}
              variant="mobile"
              extraPhones={phones}
            />
          </MobileSection>
        )}

        {d.gallery.length > 1 && (
          <MobileSection title="Photos">
            <div className="no-scrollbar -mx-5 flex snap-x gap-2 overflow-x-auto px-5">
              {d.gallery.map((src, i) => (
                <LazyImage
                  key={i}
                  src={src}
                  alt={`${d.name} photo ${i + 1}`}
                  className="h-32 w-44 shrink-0 snap-start rounded-xl object-cover"
                />
              ))}
            </div>
          </MobileSection>
        )}

        {/* With no listed prices this only says so; skip it when our own notes above have some. */}
        {!hasPrices && !details?.menu.length && priceSection}

        {details && (
          <PlaceDetailExtras place={d} details={{ ...details, menu: [] }} variant="mobile" />
        )}

        <section id="reviews" className="scroll-mt-4">
          <h2 className="mb-3 font-display text-lg font-bold">
            {t("reviews")}
            {reviewCount > 0 && (
              <span className="ml-1.5 font-sans text-sm font-normal text-muted-foreground">
                {rating.toFixed(1)} · {reviewCount}
              </span>
            )}
          </h2>
          <PlaceReviews
            place={d}
            reviews={reviews}
            variant="mobile"
            onPosted={() => void refetch()}
          />
        </section>

        <ReportIssueForm placeId={d.id} variant="mobile" />

        <div className="flex items-center justify-center gap-4 text-xs text-muted-foreground">
          <span>Share on</span>
          <button
            type="button"
            onClick={() => shareWhatsApp(d.name, window.location.href)}
            className="font-semibold"
          >
            WhatsApp
          </button>
          <button
            type="button"
            onClick={() =>
              shareTelegram(
                d.name,
                miniAppLink(d.type === "event" ? "event" : "place", d.id) ?? window.location.href,
              )
            }
            className="font-semibold"
          >
            Telegram
          </button>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-[480px] border-t border-border bg-background/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur">
        <div className="flex items-center gap-3">
          {price !== PRICE_NOT_LISTED && (
            <div className="min-w-0">
              <p className="text-[11px] text-muted-foreground">
                {d.type === "event"
                  ? "Entry"
                  : price.startsWith("Est.")
                    ? "Typical spend"
                    : hasMenu
                      ? "Menu"
                      : "Price"}
              </p>
              <p className="truncate font-display text-base font-bold">
                {price.replace(/^Est\. /, "~")}
              </p>
            </div>
          )}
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
}

function MobileSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-2 font-display text-lg font-bold">{title}</h2>
      {children}
    </section>
  );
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
  const newTab = href && !href.startsWith("tel:");
  return href ? (
    <a href={href} {...(newTab && { target: "_blank", rel: "noreferrer" })} className={cls}>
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
