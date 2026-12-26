import type { ReactNode } from "react";
import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  Bookmark,
  CalendarCheck,
  CalendarDays,
  Compass,
  Globe,
  History,
  Home,
  type LucideIcon,
  Map as MapIcon,
  MapPin,
  Plus,
  Route as RouteIcon,
  Settings,
  Star,
  User,
} from "lucide-react";
import { toast } from "sonner";
import {
  PortalAccessGate,
  PortalDashboardShell,
  type PortalNavItem,
} from "@/components/portal/PortalDashboardShell";
import { AccountPanel } from "@/components/portal/AccountPanel";
import { TripActions } from "@/components/TripActions";
import { TripStops, TripSummary } from "@/components/TripDetails";
import { useAppStore } from "@/hooks/use-app-store";
import { useHashSection } from "@/hooks/use-hash-section";
import { dashboardPathFor } from "@/lib/dashboard-routes";
import { usePlacesCatalog } from "@/lib/places-catalog";
import { formatRange } from "@/lib/pricing";
import { estimateTrip, withCostDefaults } from "@/lib/trip-cost";
import { isRated } from "@/lib/rating";
import { BRAND } from "@/lib/brand";
import { LazyImage } from "@/components/ui/lazy-image";

const card = "rounded-2xl border border-[var(--pc-border)] bg-white";

const SIDEBAR_FOOTER = [{ label: "Back to site", to: "/" as const, icon: Globe }];

const SECTIONS = ["#home", "#trips", "#saved", "#activity", "#notifications", "#account"] as const;

/** The four things travelers come here to do, as big tap targets. */
const QUICK_ACTIONS: {
  to: "/trips/build" | "/places" | "/events" | "/map";
  label: string;
  icon: LucideIcon;
  tint: string;
}[] = [
  { to: "/trips/build", label: "Plan a day", icon: RouteIcon, tint: "bg-primary/10 text-primary" },
  {
    to: "/places",
    label: "Find places",
    icon: MapPin,
    tint: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400",
  },
  {
    to: "/events",
    label: "What's on",
    icon: CalendarDays,
    tint: "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400",
  },
  {
    to: "/map",
    label: "Open map",
    icon: MapIcon,
    tint: "bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-400",
  },
];

export const Route = createFileRoute("/dashboard")({
  // ?trip=<id> opens that trip inside the My trips section.
  validateSearch: (search: Record<string, unknown>): { trip?: string } =>
    typeof search.trip === "string" ? { trip: search.trip } : {},
  component: UserDashboardPage,
  head: () => ({ meta: [{ title: `My dashboard — ${BRAND}` }] }),
});

function formatDate(iso: string) {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

function UserDashboardPage() {
  const {
    user,
    apiSynced,
    signOut,
    trips,
    savedPlaceIds,
    recentPlaceIds,
    checkIns,
    reviews,
    notifications,
    toggleSave,
    markNotificationRead,
  } = useAppStore();
  const { getById } = usePlacesCatalog();
  const { trip: openTripId } = Route.useSearch();
  const [hashSection, setActiveSection] = useHashSection(SECTIONS);
  const activeSection = openTripId ? "#trips" : hashSection;

  if (!user) {
    return (
      <PortalAccessGate
        brand="Traveler"
        title="Your dashboard"
        description="Sign in to see your trips and saved places."
        loginTo="/login"
        loginLabel="Sign in"
        icon={User}
      />
    );
  }

  // This dashboard is for customers; every other role has its own.
  if (user.role !== "customer") return <Navigate to={dashboardPathFor(user.role)} replace />;

  const saved = savedPlaceIds.map(getById).filter((d): d is NonNullable<typeof d> => Boolean(d));
  const recent = recentPlaceIds
    .map(getById)
    .filter((d): d is NonNullable<typeof d> => Boolean(d))
    .slice(0, 4);
  const unread = notifications.filter((n) => !n.read);
  const sortedTrips = [...trips].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const firstName = user.name.split(" ")[0];

  const navItems: PortalNavItem[] = [
    { label: "Home", href: "#home", icon: Home },
    { label: "My trips", href: "#trips", icon: RouteIcon },
    { label: "Saved places", href: "#saved", icon: Bookmark },
    { label: "Activity", href: "#activity", icon: History },
    { label: "Notifications", href: "#notifications", icon: Bell, badge: unread.length },
    { label: "Account", href: "#account", icon: Settings },
  ];

  const activity = [
    ...checkIns.map((c) => ({
      kind: "check-in" as const,
      placeId: c.placeId,
      text: c.note || "",
      createdAt: c.createdAt,
    })),
    ...reviews.map((r) => ({
      kind: "review" as const,
      placeId: r.placeId,
      text: `${"★".repeat(Math.round(r.rating))} ${r.text}`,
      createdAt: r.createdAt,
    })),
  ].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const handleSignOut = () => {
    signOut();
    toast.success("Signed out");
  };

  /* ------------------------------- Home ------------------------------- */

  const latestTrip = sortedTrips[0];
  const home = (
    <div className="space-y-6">
      <section aria-label="Quick actions" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {QUICK_ACTIONS.map((a) => (
          <Link
            key={a.to}
            to={a.to}
            className={`${card} group flex items-center gap-3 p-4 transition hover:border-primary/40 hover:shadow-sm`}
          >
            <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${a.tint}`}>
              <a.icon className="h-5 w-5" />
            </span>
            <span className="flex-1 text-[15px] font-semibold">{a.label}</span>
            <ArrowRight className="hidden h-4 w-4 text-[var(--pc-text-3)] sm:block transition group-hover:translate-x-0.5 group-hover:text-primary" />
          </Link>
        ))}
      </section>

      <section className="grid gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className={`${card} p-5`}>
          <SectionHeader
            title="Continue planning"
            onMore={trips.length > 1 ? () => setActiveSection("#trips") : undefined}
          />
          {latestTrip ? (
            <TripCard trip={latestTrip} getById={getById} />
          ) : (
            <Empty text="No trips yet" to="/trips/build" cta="Plan a day" />
          )}
        </div>
        <div className={`${card} p-5`}>
          <SectionHeader title="Your numbers" />
          <div className="mt-4 grid grid-cols-2 gap-3">
            <Stat
              label="Trips"
              value={trips.length}
              icon={RouteIcon}
              onClick={() => setActiveSection("#trips")}
            />
            <Stat
              label="Saved"
              value={saved.length}
              icon={Bookmark}
              onClick={() => setActiveSection("#saved")}
            />
            <Stat
              label="Check-ins"
              value={checkIns.length}
              icon={CalendarCheck}
              onClick={() => setActiveSection("#activity")}
            />
            <Stat
              label="Reviews"
              value={reviews.length}
              icon={Star}
              onClick={() => setActiveSection("#activity")}
            />
          </div>
        </div>
      </section>

      <section className={`${card} p-5`}>
        <SectionHeader
          title="Saved places"
          onMore={saved.length > 4 ? () => setActiveSection("#saved") : undefined}
        />
        {saved.length === 0 ? (
          <Empty text="Nothing saved yet" to="/places" cta="Find places" />
        ) : (
          <PlaceTiles places={saved.slice(0, 4)} />
        )}
      </section>

      {recent.length > 0 && (
        <section className={`${card} p-5`}>
          <SectionHeader title="Recently viewed" />
          <PlaceTiles places={recent} />
        </section>
      )}
    </div>
  );

  /* ------------------------------ Sections ------------------------------ */

  const tripsSection = (
    <section className={`${card} p-5`}>
      <SectionHeader
        title={`My trips (${trips.length})`}
        action={
          <Link
            to="/trips/build"
            className="inline-flex items-center gap-1 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition hover:brightness-110"
          >
            <Plus className="h-3.5 w-3.5" /> Plan a day
          </Link>
        }
      />
      {sortedTrips.length === 0 ? (
        <Empty text="No trips yet" to="/trips/build" cta="Plan a day" />
      ) : (
        <ul className="mt-4 grid gap-3 md:grid-cols-2">
          {sortedTrips.map((trip) => (
            <li key={trip.id}>
              <TripCard trip={trip} getById={getById} withActions />
            </li>
          ))}
        </ul>
      )}
    </section>
  );

  const openTrip = trips.find((t) => t.id === openTripId);
  const tripSection = (
    <section className={`${card} p-5`}>
      <button
        type="button"
        onClick={() => setActiveSection("#trips")}
        className="inline-flex items-center gap-1.5 text-sm text-[var(--pc-text-2)] hover:text-[var(--pc-text)]"
      >
        <ArrowLeft className="h-4 w-4" /> Back to my trips
      </button>
      {openTrip ? (
        <>
          <h2 className="mt-4 text-xl font-semibold">{openTrip.title}</h2>
          <TripSummary trip={openTrip} className="mt-1 mb-5 text-sm text-[var(--pc-text-2)]" />
          {/* The site's card colour doesn't match the dashboard's dark theme. */}
          <TripStops trip={openTrip} cardClassName="bg-transparent" />
        </>
      ) : (
        <p className="mt-4 text-[var(--pc-text-3)]">
          {apiSynced ? "Trip not found. It may have been deleted." : "Loading your trip…"}
        </p>
      )}
    </section>
  );

  const savedSection = (
    <section className={`${card} p-5`}>
      <SectionHeader title={`Saved places (${saved.length})`} />
      {saved.length === 0 ? (
        <Empty text="Nothing saved yet" to="/places" cta="Find places" />
      ) : (
        <ul className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {saved.map((p) => (
            <li
              key={p.id}
              className="flex gap-3 rounded-xl border border-[var(--pc-border-soft)] p-3"
            >
              <LazyImage
                src={p.image}
                alt=""
                className="h-16 w-16 shrink-0 rounded-lg object-cover"
              />
              <div className="min-w-0 flex-1">
                <Link
                  to="/places/$id"
                  params={{ id: p.id }}
                  className="block truncate font-semibold hover:text-primary"
                >
                  {p.name}
                </Link>
                <p className="truncate text-xs text-[var(--pc-text-3)]">
                  {p.neighborhood} · {isRated(p) ? `★ ${p.rating.toFixed(1)}` : "New"}
                </p>
                <div className="mt-2 flex gap-4 text-xs font-semibold">
                  <Link to="/map" search={{ to: p.id }} className="text-primary">
                    Directions
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      toggleSave(p.id);
                      toast.success(`Removed ${p.name}`);
                    }}
                    className="text-[var(--pc-text-3)] hover:text-[var(--pc-text)]"
                  >
                    Remove
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );

  const activitySection = (
    <section className={`${card} p-5`}>
      <SectionHeader title="Activity" />
      {activity.length === 0 ? (
        <Empty text="No check-ins or reviews yet" to="/places" cta="Find places" />
      ) : (
        <ol className="mt-4 space-y-3">
          {activity.map((a, i) => {
            const place = getById(a.placeId);
            const Icon = a.kind === "review" ? Star : CalendarCheck;
            return (
              <li key={`${a.kind}-${a.placeId}-${i}`} className="flex gap-3">
                <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1 border-b border-[var(--pc-border-soft)] pb-3">
                  <p>
                    {a.kind === "review" ? "Reviewed " : "Checked in at "}
                    {place ? (
                      <Link
                        to="/places/$id"
                        params={{ id: place.id }}
                        className="font-semibold text-primary"
                      >
                        {place.name}
                      </Link>
                    ) : (
                      "a place"
                    )}
                  </p>
                  {a.text && (
                    <p className="mt-0.5 line-clamp-2 text-xs text-[var(--pc-text-2)]">{a.text}</p>
                  )}
                  <p className="mt-1 text-xs text-[var(--pc-text-3)]">{formatDate(a.createdAt)}</p>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );

  const notificationsSection = (
    <section className={`${card} p-5`}>
      <SectionHeader
        title="Notifications"
        action={
          unread.length > 0 ? (
            <button
              type="button"
              onClick={() => unread.forEach((n) => markNotificationRead(n.id))}
              className="text-xs font-semibold text-primary"
            >
              Mark all read
            </button>
          ) : undefined
        }
      />
      {notifications.length === 0 ? (
        <p className="mt-4 text-[var(--pc-text-3)]">You're all caught up.</p>
      ) : (
        <ul className="mt-4 space-y-2">
          {notifications.map((n) => (
            <li
              key={n.id}
              className={`flex items-start gap-3 rounded-xl p-3 ${n.read ? "" : "bg-primary/5"}`}
            >
              <span
                className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${n.read ? "bg-transparent" : "bg-primary"}`}
                aria-label={n.read ? undefined : "Unread"}
              />
              <div className="min-w-0 flex-1">
                <p className="font-semibold">
                  {n.link ? (
                    <a
                      href={n.link}
                      onClick={() => !n.read && markNotificationRead(n.id)}
                      className="hover:underline"
                    >
                      {n.title}
                    </a>
                  ) : (
                    n.title
                  )}
                </p>
                <p className="text-[var(--pc-text-2)]">{n.body}</p>
                <p className="mt-1 text-xs text-[var(--pc-text-3)]">{formatDate(n.createdAt)}</p>
              </div>
              {!n.read && (
                <button
                  type="button"
                  onClick={() => markNotificationRead(n.id)}
                  className="shrink-0 text-xs font-semibold text-primary"
                >
                  Mark read
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );

  const sections: Record<string, ReactNode> = {
    "#home": home,
    "#trips": openTripId ? tripSection : tripsSection,
    "#saved": savedSection,
    "#activity": activitySection,
    "#notifications": notificationsSection,
    "#account": <AccountPanel onSignOut={handleSignOut} />,
  };
  const current = navItems.find((n) => n.href === activeSection) ?? navItems[0];

  return (
    <PortalDashboardShell
      brand="Traveler"
      title={activeSection === "#home" ? `Hi, ${firstName}` : current.label}
      userName={user.name}
      userEmail={user.email}
      icon={Compass}
      navItems={navItems}
      activeHref={activeSection}
      onNavigate={(item) => setActiveSection(item.href)}
      onSignOut={handleSignOut}
      sidebarTheme="light"
      sidebarFooter={SIDEBAR_FOOTER}
    >
      {sections[activeSection]}
    </PortalDashboardShell>
  );
}

/* ------------------------------ Pieces ------------------------------ */

type GetById = ReturnType<typeof usePlacesCatalog>["getById"];
type Place = NonNullable<ReturnType<GetById>>;

function TripCard({
  trip,
  getById,
  withActions = false,
}: {
  trip: ReturnType<typeof useAppStore>["trips"][number];
  getById: GetById;
  /** Adds Open, Share, Duplicate and Delete under the card (the My trips section). */
  withActions?: boolean;
}) {
  const places = [...trip.stops]
    .sort((a, b) => a.order - b.order)
    .map((stop) => getById(stop.placeId))
    .filter((p): p is Place => Boolean(p));
  const cost = places.length > 0 ? estimateTrip(places, withCostDefaults(trip.costSettings)) : null;
  const first = places[0];

  const summary = (
    <Link
      to="/dashboard"
      search={{ trip: trip.id }}
      className={
        withActions
          ? "flex gap-4 p-3"
          : "mt-4 flex gap-4 rounded-xl border border-[var(--pc-border-soft)] p-3 transition hover:border-primary/40"
      }
    >
      {first ? (
        <LazyImage
          src={first.image}
          alt=""
          className="h-20 w-20 shrink-0 rounded-lg object-cover"
        />
      ) : (
        <span className="grid h-20 w-20 shrink-0 place-items-center rounded-lg bg-[var(--pc-hover)]">
          <RouteIcon className="h-6 w-6 text-[var(--pc-text-3)]" />
        </span>
      )}
      <div className="min-w-0 flex-1">
        <p className="truncate text-[15px] font-semibold">{trip.title}</p>
        <p className="mt-0.5 truncate text-xs text-[var(--pc-text-3)]">
          {places.length === 0 ? "No stops yet" : places.map((p) => p.name).join(" → ")}
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
          <span className="text-[var(--pc-text-2)]">
            {trip.stops.length} stop{trip.stops.length === 1 ? "" : "s"}
          </span>
          {cost && (
            <span className="rounded-full bg-primary/10 px-2 py-0.5 font-semibold text-primary">
              ≈ {formatRange(cost.total)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
  if (!withActions) return summary;

  const button =
    "inline-flex items-center gap-1 rounded-lg border border-[var(--pc-border)] px-2.5 py-1.5 text-xs font-semibold transition hover:border-primary/40 hover:text-primary";
  return (
    <div className="mt-4 rounded-xl border border-[var(--pc-border-soft)] transition hover:border-primary/40">
      {summary}
      <div className="flex flex-wrap items-center gap-2 border-t border-[var(--pc-border-soft)] px-3 py-2.5">
        <Link
          to="/dashboard"
          search={{ trip: trip.id }}
          className="inline-flex items-center gap-1 rounded-lg bg-primary px-2.5 py-1.5 text-xs font-semibold text-primary-foreground transition hover:brightness-110"
        >
          Open <ArrowRight className="h-3.5 w-3.5" />
        </Link>
        <TripActions
          trip={trip}
          buttonClassName={button}
          deleteClassName="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-500/10"
        />
      </div>
    </div>
  );
}

function PlaceTiles({ places }: { places: Place[] }) {
  return (
    <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
      {places.map((p) => (
        <li key={p.id}>
          <Link to="/places/$id" params={{ id: p.id }} className="group block">
            <LazyImage
              src={p.image}
              alt=""
              className="aspect-[4/3] w-full rounded-xl object-cover transition group-hover:brightness-95"
            />
            <p className="mt-2 truncate font-semibold group-hover:text-primary">{p.name}</p>
            <p className="truncate text-xs text-[var(--pc-text-3)]">{p.neighborhood}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function Stat({
  label,
  value,
  icon: Icon,
  onClick,
}: {
  label: string;
  value: number;
  icon: LucideIcon;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-xl bg-[var(--pc-bg)] p-3 text-left transition hover:bg-primary/5"
    >
      <Icon className="h-4 w-4 text-primary" />
      <p className="mt-2 text-2xl font-semibold tabular-nums">{value}</p>
      <p className="text-xs text-[var(--pc-text-2)]">{label}</p>
    </button>
  );
}

function SectionHeader({
  title,
  onMore,
  action,
}: {
  title: string;
  onMore?: () => void;
  action?: ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <h2 className="text-base font-semibold">{title}</h2>
      {action}
      {onMore && (
        <button type="button" onClick={onMore} className="text-xs font-semibold text-primary">
          See all
        </button>
      )}
    </div>
  );
}

function Empty({ text, to, cta }: { text: string; to: "/places" | "/trips/build"; cta: string }) {
  return (
    <div className="mt-4 flex flex-col items-center gap-2 rounded-xl border border-dashed border-[var(--pc-border)] p-6 text-center">
      <p className="text-[var(--pc-text-3)]">{text}</p>
      <Link to={to} className="font-semibold text-primary">
        {cta} →
      </Link>
    </div>
  );
}
