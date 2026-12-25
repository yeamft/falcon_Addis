import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { Car, ExternalLink, Footprints, Loader2, MapPin, Navigation, Star, X } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { MapExplorer } from "@/components/MapExplorer";
import type { MapBounds } from "@/components/MapExplorerInner";
import { ResponsiveLayout, WebPageShell, webPillClass } from "@/components/web/layout";
import { useAppStore } from "@/hooks/use-app-store";
import { useGeolocation, type GeoStatus } from "@/hooks/use-geolocation";
import { useI18n } from "@/i18n/context";
import {
  filterDestinations,
  neighborhoods,
  type Destination,
  type DestinationType,
} from "@/lib/mock-data";
import { TYPE_LABELS } from "@/lib/categories";
import { usePlacesCatalog } from "@/lib/places-catalog";
import {
  externalDirectionsUrl,
  fetchRoute,
  formatDistance,
  formatDuration,
  haversine,
  type LatLng,
  type Route as StreetRoute,
  type TravelMode,
} from "@/lib/routing";
import { ratingText } from "@/lib/rating";
import { cardPriceLabel } from "@/lib/pricing";
import { LazyImage } from "@/components/ui/lazy-image";

export const Route = createFileRoute("/map")({
  validateSearch: (search: Record<string, unknown>): { to?: string } =>
    typeof search.to === "string" && search.to ? { to: search.to } : {},
  component: MapPage,
});

/** Re-request the route once the user has moved this far from where it was computed. */
const REROUTE_METERS = 40;
const ARRIVED_METERS = 30;

type TypeFilter = "all" | DestinationType;

const TYPE_FILTERS: { value: TypeFilter; label: string }[] = [
  { value: "all", label: "All" },
  ...(Object.keys(TYPE_LABELS) as DestinationType[]).map((value) => ({
    value,
    label: TYPE_LABELS[value],
  })),
];

const TYPE_DOT: Record<DestinationType, string> = {
  restaurant: "bg-primary",
  cafe: "bg-[#7a4a2b]",
  hotel: "bg-[#6d28d9]",
  park: "bg-[#15803d]",
  museum: "bg-[#9a3412]",
  resort: "bg-[#0e7490]",
  entertainment: "bg-[#be185d]",
  pool: "bg-[#0284c7]",
  attraction: "bg-[#b45309]",
  market: "bg-[#a16207]",
  event: "bg-[#0f766e]",
};

function inBounds(p: Destination, b: MapBounds) {
  return p.lat <= b.north && p.lat >= b.south && p.lng <= b.east && p.lng >= b.west;
}

function MapPage() {
  const { discover, setDiscover } = useAppStore();
  const { t } = useI18n();
  const { allItems } = usePlacesCatalog();
  const { to: destinationId } = Route.useSearch();
  const navigate = useNavigate({ from: "/map" });
  const geo = useGeolocation();
  const [selectedId, setSelectedId] = useState<string | undefined>(destinationId);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [mode, setMode] = useState<TravelMode>("foot");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [bounds, setBounds] = useState<MapBounds | null>(null);
  const [followMap, setFollowMap] = useState(true);
  const listRef = useRef<HTMLDivElement>(null);

  const places = useMemo(
    () =>
      filterDestinations(
        // Listings without coordinates would land on a made-up spot, so they stay off the map.
        allItems.filter(
          (i) => i.hasCoords !== false && (typeFilter === "all" || i.type === typeFilter),
        ),
        {
          query: discover.query,
          chip: discover.chip,
          quickCategory: discover.quickCategory,
          neighborhood: discover.neighborhood,
          priceLevel: discover.priceLevel,
          openNow: discover.openNow,
          recentlyVerified: discover.recentlyVerified,
          cashOnly: discover.cashOnly,
          vibe: discover.vibe,
        },
      ),
    [allItems, discover, typeFilter],
  );

  const destination = useMemo(
    () => (destinationId ? allItems.find((i) => i.id === destinationId) : undefined),
    [allItems, destinationId],
  );

  // Keep the destination on the map even if the current filters would hide it.
  const mapPlaces = useMemo(
    () =>
      destination && !places.some((p) => p.id === destination.id)
        ? [...places, destination]
        : places,
    [places, destination],
  );

  // List = places in the visible map area (when "search as I move" is on), nearest first.
  const listPlaces = useMemo(() => {
    const visible = followMap && bounds ? places.filter((p) => inBounds(p, bounds)) : places;
    return visible
      .map((p) => ({ p, dist: haversine(geo.position, [p.lat, p.lng]) }))
      .sort((a, b) => a.dist - b.dist);
  }, [places, bounds, followMap, geo.position]);

  // Recenter on a neighborhood filter or on the first GPS fix — not on every position update.
  const center = useMemo((): [number, number] => {
    const n = neighborhoods.find((x) => x.name === discover.neighborhood);
    return n ? [n.lat, n.lng] : geo.position;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [discover.neighborhood, geo.isReal]);

  // When a pin is picked on the map, bring its list row into view.
  useEffect(() => {
    if (!selectedId) return;
    listRef.current
      ?.querySelector<HTMLElement>(`[data-place="${selectedId}"]`)
      ?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }, [selectedId]);

  const nav = useDirections(destination, mode, geo.position, geo.isReal);

  const startDirections = (id: string) => {
    setSelectedId(id);
    void navigate({ search: { to: id }, replace: true });
  };
  const endDirections = () => void navigate({ search: {}, replace: true });

  const mapProps = {
    places: mapPlaces,
    center,
    userLat: geo.position[0],
    userLng: geo.position[1],
    userAccuracy: geo.isReal ? geo.accuracy : null,
    userIsLive: geo.isReal,
    locating: geo.status === "locating",
    onLocate: geo.retry,
    radiusKm: 2,
    selectedId,
    hoveredId,
    onSelect: setSelectedId,
    onHover: setHoveredId,
    onDirections: startDirections,
    onBoundsChange: setBounds,
    route: nav.route?.coordinates,
    routeKey: destination ? `${destination.id}:${mode}:${geo.isReal}` : undefined,
  };

  const panel = destination && (
    <DirectionsPanel
      destination={destination}
      mode={mode}
      onModeChange={setMode}
      nav={nav}
      geoStatus={geo.status}
      isRealPosition={geo.isReal}
      from={geo.isReal ? geo.position : undefined}
      onRetryLocation={geo.retry}
      onClose={endDirections}
    />
  );

  const typeChips = (
    <div className="no-scrollbar flex gap-2 overflow-x-auto">
      {TYPE_FILTERS.map((f) => {
        const count =
          f.value === "all" ? allItems.length : allItems.filter((i) => i.type === f.value).length;
        const active = typeFilter === f.value;
        if (count === 0 && !active) return null;
        return (
          <button
            key={f.value}
            type="button"
            onClick={() => setTypeFilter(f.value)}
            aria-pressed={active}
            className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold shadow-sm ring-1 transition ${
              active
                ? "bg-foreground text-background ring-foreground"
                : "bg-background/95 text-foreground ring-border backdrop-blur hover:bg-secondary"
            }`}
          >
            {f.value !== "all" && <span className={`h-2 w-2 rounded-full ${TYPE_DOT[f.value]}`} />}
            {f.label}
            <span className="opacity-60">{count}</span>
          </button>
        );
      })}
    </div>
  );

  const listHeader = (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
      <p className="text-sm font-semibold">
        {listPlaces.length} {listPlaces.length === 1 ? "place" : "places"}
        {followMap && bounds ? " in this area" : ""}
      </p>
      <label className="flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
        <input
          type="checkbox"
          checked={followMap}
          onChange={(e) => setFollowMap(e.target.checked)}
          className="accent-[var(--primary)]"
        />
        Search as I move the map
      </label>
    </div>
  );

  const emptyArea = (
    <div className="rounded-2xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
      {followMap && places.length > 0 ? (
        <>
          Nothing in this part of the map.{" "}
          <button
            type="button"
            onClick={() => setFollowMap(false)}
            className="font-semibold text-primary"
          >
            Show all {places.length}
          </button>
        </>
      ) : (
        "No places match these filters."
      )}
    </div>
  );

  const rowProps = (id: string) => ({
    selected: selectedId === id,
    hovered: hoveredId === id,
    onSelect: () => setSelectedId(id),
    onHover: (on: boolean) => setHoveredId(on ? id : null),
    onDirections: () => startDirections(id),
  });

  const web = (
    <WebPageShell
      title={t("mapExplorer")}
      searchQuery={discover.query}
      onSearchChange={(query) => setDiscover({ query })}
    >
      <div className="grid gap-6 lg:grid-cols-5">
        <div className="relative lg:col-span-3">
          <div className="h-[560px] overflow-hidden rounded-2xl ring-1 ring-[var(--web-border)]">
            <MapExplorer {...mapProps} />
          </div>
          <div className="pointer-events-none absolute inset-x-3 top-3 z-[500]">
            <div className="pointer-events-auto inline-flex max-w-full">{typeChips}</div>
          </div>
        </div>
        <div className="lg:col-span-2">
          {panel ? (
            panel
          ) : (
            <>
              <div className="mb-3 flex flex-wrap gap-2">
                {neighborhoods.slice(0, 6).map((n) => (
                  <button
                    key={n.name}
                    type="button"
                    onClick={() =>
                      setDiscover({
                        neighborhood: discover.neighborhood === n.name ? null : n.name,
                      })
                    }
                    className={webPillClass(discover.neighborhood === n.name)}
                  >
                    {n.name}
                  </button>
                ))}
              </div>
              {listHeader}
              <div ref={listRef} className="max-h-[470px] space-y-2 overflow-y-auto pr-1">
                {listPlaces.length === 0
                  ? emptyArea
                  : listPlaces.map(({ p, dist }) => (
                      <MapListRow key={p.id} place={p} distance={dist} {...rowProps(p.id)} />
                    ))}
              </div>
            </>
          )}
        </div>
      </div>
    </WebPageShell>
  );

  const mobile = (
    <AppShell>
      <header className="px-5 pt-6">
        <div className="flex items-center gap-2">
          <MapPin className="h-5 w-5 text-primary" />
          <h1 className="font-display text-2xl font-bold">{t("mapExplorer")}</h1>
        </div>
        {!destination && (
          <input
            value={discover.query}
            onChange={(e) => setDiscover({ query: e.target.value })}
            placeholder={t("searchPlaceholder")}
            className="mt-3 w-full rounded-xl bg-secondary px-4 py-2 text-sm outline-none"
          />
        )}
      </header>
      <div className="relative mx-4 mt-3 h-[52vh] min-h-[320px] overflow-hidden rounded-2xl ring-1 ring-border">
        <MapExplorer {...mapProps} />
        <div className="pointer-events-none absolute inset-x-2 top-2 z-[500]">
          <div className="pointer-events-auto">{typeChips}</div>
        </div>
      </div>
      {panel ? (
        <div className="px-4 pb-6 pt-4">{panel}</div>
      ) : (
        <div className="pb-6 pt-3">
          <div className="no-scrollbar flex gap-2 overflow-x-auto px-4">
            {neighborhoods.map((n) => (
              <button
                key={n.name}
                type="button"
                onClick={() =>
                  setDiscover({ neighborhood: discover.neighborhood === n.name ? null : n.name })
                }
                className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                  discover.neighborhood === n.name
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary"
                }`}
              >
                {n.name}
              </button>
            ))}
          </div>
          <div className="mt-3 px-4">{listHeader}</div>
          {listPlaces.length === 0 ? (
            <div className="px-4">{emptyArea}</div>
          ) : (
            <div
              ref={listRef}
              className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2"
            >
              {listPlaces.map(({ p, dist }) => (
                <div key={p.id} className="w-[78%] shrink-0 snap-center">
                  <MapListRow place={p} distance={dist} {...rowProps(p.id)} />
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </AppShell>
  );

  return <ResponsiveLayout web={web} mobile={mobile} />;
}

function MapListRow({
  place: p,
  distance,
  selected,
  hovered,
  onSelect,
  onHover,
  onDirections,
}: {
  place: Destination;
  distance: number;
  selected: boolean;
  hovered: boolean;
  onSelect: () => void;
  onHover: (on: boolean) => void;
  onDirections: () => void;
}) {
  return (
    <article
      data-place={p.id}
      onMouseEnter={() => onHover(true)}
      onMouseLeave={() => onHover(false)}
      className={`flex gap-3 rounded-2xl bg-card p-2.5 ring-1 transition ${
        selected ? "ring-2 ring-primary" : hovered ? "ring-primary/50 shadow-md" : "ring-border"
      }`}
    >
      <button
        type="button"
        onClick={onSelect}
        className="flex min-w-0 flex-1 items-center gap-3 text-left"
        aria-pressed={selected}
      >
        <LazyImage src={p.image} alt="" className="h-16 w-16 shrink-0 rounded-xl object-cover" />
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 truncate text-sm font-semibold">
            <span className={`h-2 w-2 shrink-0 rounded-full ${TYPE_DOT[p.type]}`} />
            <span className="truncate">{p.name}</span>
          </p>
          <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
            <Star className="h-3 w-3 fill-current text-amber-500" />
            {ratingText(p)} · {cardPriceLabel(p) && `${cardPriceLabel(p)} · `}
            {formatDistance(distance)}
          </p>
          <p
            className={`mt-0.5 text-xs font-semibold ${
              p.type === "event" ? "text-[#0f766e]" : p.isOpen ? "text-success" : "text-destructive"
            }`}
          >
            {p.type === "event" ? (p.eventDate ?? "Event") : p.isOpen ? "Open now" : "Closed"}
          </p>
        </div>
      </button>
      <div className="flex shrink-0 flex-col justify-center gap-1.5">
        <button
          type="button"
          onClick={onDirections}
          aria-label={`Directions to ${p.name}`}
          title="Directions"
          className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground"
        >
          <Navigation className="h-4 w-4" />
        </button>
        <Link
          to="/places/$id"
          params={{ id: p.id }}
          aria-label={`Details for ${p.name}`}
          title="Details"
          className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary"
        >
          <ExternalLink className="h-4 w-4" />
        </Link>
      </div>
    </article>
  );
}

interface DirectionsState {
  route: StreetRoute | null;
  loading: boolean;
  error: string | null;
  remaining: number | null;
  nextStep: number;
  arrived: boolean;
  retry: () => void;
}

/** Fetches a street route to the destination and keeps it fresh as the user moves. */
function useDirections(
  destination: Destination | undefined,
  mode: TravelMode,
  position: LatLng,
  isRealPosition: boolean,
): DirectionsState {
  const [origin, setOrigin] = useState<LatLng>(position);
  const [route, setRoute] = useState<StreetRoute | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const arrivedFor = useRef<string | null>(null);

  // Only move the routing origin once the user has actually travelled a meaningful distance.
  useEffect(() => {
    if (haversine(origin, position) > REROUTE_METERS) setOrigin(position);
  }, [origin, position]);

  const destKey = destination?.id;
  useEffect(() => {
    if (!destination) {
      setRoute(null);
      setError(null);
      return;
    }
    const ctrl = new AbortController();
    setLoading(true);
    setError(null);
    fetchRoute(origin, [destination.lat, destination.lng], mode, destination.name, ctrl.signal)
      .then((r) => setRoute(r))
      .catch((e: unknown) => {
        if (ctrl.signal.aborted) return;
        setRoute(null);
        setError(e instanceof Error ? e.message : "Couldn't load directions");
      })
      .finally(() => {
        if (!ctrl.signal.aborted) setLoading(false);
      });
    return () => ctrl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [destKey, mode, origin, attempt]);

  const target: LatLng | null = destination ? [destination.lat, destination.lng] : null;
  const straightLine = target ? haversine(position, target) : null;
  const arrived = isRealPosition && straightLine !== null && straightLine < ARRIVED_METERS;

  useEffect(() => {
    if (arrived && destination && arrivedFor.current !== destination.id) {
      arrivedFor.current = destination.id;
      toast.success(`You've arrived at ${destination.name}`);
    }
    if (!destination) arrivedFor.current = null;
  }, [arrived, destination]);

  // Next maneuver: the step after the one nearest to the user, once they've reached it.
  const nextStep = useMemo(() => {
    if (!route || route.steps.length === 0) return 0;
    let best = 0;
    let bestDist = Infinity;
    route.steps.forEach((s, i) => {
      const d = haversine(position, s.location);
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    });
    return Math.min(bestDist < 25 ? best + 1 : best, route.steps.length - 1);
  }, [route, position]);

  const remaining = route
    ? route.steps.slice(nextStep).reduce((sum, s) => sum + s.distance, 0) +
      (route.steps[nextStep] ? haversine(position, route.steps[nextStep].location) : 0)
    : null;

  return {
    route,
    loading,
    error,
    remaining: remaining !== null ? Math.min(remaining, route?.distance ?? remaining) : null,
    nextStep,
    arrived,
    retry: () => setAttempt((n) => n + 1),
  };
}

function DirectionsPanel({
  destination,
  mode,
  onModeChange,
  nav,
  geoStatus,
  isRealPosition,
  from,
  onRetryLocation,
  onClose,
}: {
  destination: Destination;
  mode: TravelMode;
  onModeChange: (m: TravelMode) => void;
  nav: DirectionsState;
  geoStatus: GeoStatus;
  isRealPosition: boolean;
  from?: LatLng;
  onRetryLocation: () => void;
  onClose: () => void;
}) {
  const stepList = useRef<HTMLOListElement>(null);
  const { route, loading, error, nextStep, arrived } = nav;
  const eta =
    route && nav.remaining !== null && route.distance > 0
      ? (route.duration * nav.remaining) / route.distance
      : route?.duration;

  useEffect(() => {
    stepList.current
      ?.querySelector<HTMLElement>(`[data-step="${nextStep}"]`)
      ?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [nextStep]);

  return (
    <div className="rounded-2xl bg-card p-4 ring-1 ring-border">
      <div className="flex items-start gap-3">
        <LazyImage
          src={destination.image}
          alt=""
          className="h-12 w-12 shrink-0 rounded-xl object-cover"
        />
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-primary">
            Directions to
          </p>
          <p className="truncate font-semibold">{destination.name}</p>
          <p className="truncate text-xs text-muted-foreground">{destination.neighborhood}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="End directions"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-secondary p-1">
        {(
          [
            ["foot", "Walk", Footprints],
            ["car", "Drive", Car],
          ] as const
        ).map(([m, label, Icon]) => (
          <button
            key={m}
            type="button"
            onClick={() => onModeChange(m)}
            aria-pressed={mode === m}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-sm font-semibold ${
              mode === m ? "bg-background shadow-sm" : "text-muted-foreground"
            }`}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </div>

      {!isRealPosition && (
        <div className="mt-3 rounded-xl bg-warning/15 p-3 text-xs">
          {geoStatus === "locating"
            ? "Finding your location…"
            : geoStatus === "denied"
              ? "Location access is blocked, so directions start from Bole. Allow location in your browser to route from where you are."
              : "Your location isn't available, so directions start from Bole."}
          {geoStatus !== "locating" && (
            <button
              type="button"
              onClick={onRetryLocation}
              className="ml-1 font-semibold underline"
            >
              Try again
            </button>
          )}
        </div>
      )}

      <div className="mt-4">
        {arrived ? (
          <p className="text-lg font-bold text-primary">You've arrived</p>
        ) : loading && !route ? (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" /> Finding the best route…
          </p>
        ) : error ? (
          <p className="text-sm text-destructive">
            {error}.{" "}
            <button type="button" onClick={nav.retry} className="font-semibold underline">
              Retry
            </button>
          </p>
        ) : route ? (
          <p className="flex items-baseline gap-2">
            <span className="text-2xl font-bold">{formatDuration(eta ?? route.duration)}</span>
            <span className="text-sm text-muted-foreground">
              {formatDistance(nav.remaining ?? route.distance)}
            </span>
            {loading && <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />}
          </p>
        ) : null}
      </div>

      {route && !arrived && (
        <ol ref={stepList} className="mt-3 max-h-64 space-y-1 overflow-y-auto">
          {route.steps.map((s, i) => (
            <li
              key={i}
              data-step={i}
              className={`flex items-start justify-between gap-3 rounded-lg px-3 py-2 text-sm ${
                i === nextStep ? "bg-primary/10 font-semibold" : i < nextStep ? "opacity-50" : ""
              }`}
            >
              <span>{s.instruction}</span>
              {s.distance > 0 && (
                <span className="shrink-0 text-xs text-muted-foreground">
                  {formatDistance(s.distance)}
                </span>
              )}
            </li>
          ))}
        </ol>
      )}

      <a
        href={externalDirectionsUrl([destination.lat, destination.lng], mode, from)}
        target="_blank"
        rel="noreferrer"
        className="mt-4 flex items-center justify-center gap-1.5 rounded-xl bg-secondary py-2 text-sm font-semibold"
      >
        <ExternalLink className="h-4 w-4" />
        Open in Google Maps
      </a>
      <p className="mt-2 text-center text-[10px] text-muted-foreground">
        Routes © OpenStreetMap contributors, via FOSSGIS OSRM
      </p>
    </div>
  );
}
