import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Circle,
  CircleMarker,
  Polyline,
  useMap,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Bookmark,
  BookmarkCheck,
  Crosshair,
  Layers,
  Loader2,
  Maximize2,
  Minimize2,
  Navigation,
  ScanSearch,
} from "lucide-react";
import { useAppStore } from "@/hooks/use-app-store";
import { ACCENT_THEME_HEX } from "@/lib/accent-palette";
import type { Destination, DestinationType } from "@/lib/mock-data";
import type { LatLng } from "@/lib/routing";
import "leaflet/dist/leaflet.css";
import { isRated, ratingText } from "@/lib/rating";
import { cardPriceLabel } from "@/lib/pricing";
import { LazyImage } from "@/components/ui/lazy-image";

export type MapBounds = { north: number; south: number; east: number; west: number };

type TileStyle = "streets" | "dark" | "satellite";

const ESRI = "https://server.arcgisonline.com/ArcGIS/rest/services";

/**
 * Keyless tile sources only. (CARTO's basemaps now return an "API key required" tile, so they're
 * not used.) `labels` is an optional transparent overlay for bases that have no place names.
 */
const TILES: Record<
  TileStyle,
  { label: string; url: string; attribution: string; labels?: string; maxNativeZoom?: number }
> = {
  streets: {
    label: "Streets",
    url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  },
  dark: {
    label: "Dark",
    url: `${ESRI}/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}`,
    labels: `${ESRI}/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}`,
    attribution: "Tiles &copy; Esri, HERE, Garmin, &copy; OpenStreetMap contributors",
    maxNativeZoom: 16,
  },
  satellite: {
    label: "Satellite",
    url: `${ESRI}/World_Imagery/MapServer/tile/{z}/{y}/{x}`,
    labels: `${ESRI}/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}`,
    attribution: "Imagery &copy; Esri, Maxar, Earthstar Geographics",
  },
};

const TILE_STORAGE_KEY = "tasba.map.tiles";

const TYPE_COLOR: Record<DestinationType, string> = {
  restaurant: "var(--primary)",
  cafe: "#7a4a2b",
  hotel: "#6d28d9",
  park: "#15803d",
  museum: "#9a3412",
  resort: "#0e7490",
  entertainment: "#be185d",
  pool: "#0284c7",
  attraction: "#b45309",
  market: "#a16207",
  event: "#0f766e",
};

// Lucide icon paths, inlined so Leaflet's DivIcon can render them.
const LANDMARK =
  '<path d="M10 18v-7"/><path d="M11.12 2.198a2 2 0 0 1 1.76.006l7.866 3.847c.476.233.31.949-.22.949H3.474c-.53 0-.695-.716-.22-.949z"/><path d="M14 18v-7"/><path d="M18 18v-7"/><path d="M3 22h18"/><path d="M6 18v-7"/>';

const TYPE_GLYPH: Record<DestinationType, string> = {
  // utensils
  restaurant:
    '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>',
  // coffee
  cafe: '<path d="M10 2v2"/><path d="M14 2v2"/><path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"/><path d="M6 2v2"/>',
  // bed-double
  hotel:
    '<path d="M2 20v-8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v8"/><path d="M4 10V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4"/><path d="M12 4v6"/><path d="M2 18h20"/>',
  // trees
  park: '<path d="M10 10v.2A3 3 0 0 1 8.9 16H5a3 3 0 0 1-1-5.8V10a3 3 0 0 1 6 0Z"/><path d="M7 16v6"/><path d="M13 19v3"/><path d="M12 19h8.3a1 1 0 0 0 .7-1.7L18 14h.3a1 1 0 0 0 .7-1.7L16 9h.2a1 1 0 0 0 .8-1.7L13 3l-1.4 1.5"/>',
  museum: LANDMARK,
  // tree-palm
  resort:
    '<path d="M13 8c0-2.76-2.46-5-5.5-5S2 5.24 2 8h2l1-1 1 1h4"/><path d="M13 7.14A5.82 5.82 0 0 1 16.5 6c3.04 0 5.5 2.24 5.5 5h-3l-1-1-1 1h-3"/><path d="M5.89 9.71c-2.15 2.15-2.3 5.47-.35 7.43l4.24-4.25.7-.7.71-.71 2.12-2.12c-1.95-1.96-5.27-1.8-7.42.35"/><path d="M11 15.5c.5 2.5-.17 4.5-1 6.5h4c2-5.5-.5-12-1-14"/>',
  // gamepad-2
  entertainment:
    '<line x1="6" x2="10" y1="11" y2="11"/><line x1="8" x2="8" y1="9" y2="13"/><line x1="15" x2="15.01" y1="12" y2="12"/><line x1="18" x2="18.01" y1="10" y2="10"/><path d="M17.32 5H6.68a4 4 0 0 0-3.978 3.59c-.006.052-.01.101-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258-.007-.05-.011-.1-.017-.151A4 4 0 0 0 17.32 5z"/>',
  // waves
  pool: '<path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/>',
  // camera
  attraction:
    '<path d="M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z"/><circle cx="12" cy="13" r="3"/>',
  // shopping-basket
  market:
    '<path d="m15 11-1 9"/><path d="m19 11-4-7"/><path d="M2 11h20"/><path d="m3.5 11 1.6 7.4a2 2 0 0 0 2 1.6h9.8a2 2 0 0 0 2-1.6l1.7-7.4"/><path d="M4.5 15.5h15"/><path d="m5 11 4-7"/><path d="m9 11 1 9"/>',
  // ticket
  event:
    '<path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 5v2"/><path d="M13 17v2"/><path d="M13 11v2"/>',
};

function pinIcon(p: Destination, state: "idle" | "hover" | "selected") {
  return L.divIcon({
    className: "tasba-pin-wrap",
    html: `<div class="tasba-pin tasba-pin--${state}" style="--pin:${TYPE_COLOR[p.type]}">
      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${TYPE_GLYPH[p.type]}</svg>
      <span>${ratingText(p)}</span>
    </div>`,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
    popupAnchor: [0, -34],
  });
}

/** Reports the visible area (padded) whenever the map stops moving or zooming. */
function TrackView({ onChange }: { onChange: (b: L.LatLngBounds) => void }) {
  const map = useMapEvents({
    moveend: () => onChange(map.getBounds().pad(0.3)),
    zoomend: () => onChange(map.getBounds().pad(0.3)),
  });
  useEffect(() => {
    onChange(map.getBounds().pad(0.3));
  }, [map, onChange]);
  return null;
}

/** Most pins drawn at once; with thousands of places, only those in view are drawn. */
const MAX_PINS = 400;

/** Pans when the requested center changes (e.g. a neighborhood filter); skips the initial mount. */
function Recenter({ center }: { center: [number, number] }) {
  const map = useMap();
  const first = useRef(true);
  const [lat, lng] = center;
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    map.flyTo([lat, lng], Math.max(map.getZoom(), 14), { duration: 0.8 });
  }, [lat, lng, map]);
  return null;
}

/** Brings the selected place into view (only if needed) and opens its popup. */
function FocusSelected({
  place,
  markers,
  hasRoute,
}: {
  place?: Destination;
  markers: React.MutableRefObject<Map<string, L.Marker>>;
  hasRoute: boolean;
}) {
  const map = useMap();
  useEffect(() => {
    if (!place) {
      map.closePopup();
      return;
    }
    const target = L.latLng(place.lat, place.lng);
    const inView = map.getBounds().pad(-0.15).contains(target);
    if (!hasRoute && !inView) {
      map.flyTo(target, Math.max(map.getZoom(), 15), { duration: 0.7 });
    }
    // Wait for the fly animation to start before opening the popup, or Leaflet autopans fight it.
    const t = window.setTimeout(() => markers.current.get(place.id)?.openPopup(), inView ? 0 : 250);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [place?.id, map]);
  return null;
}

/** Fits the viewport to a newly computed route (once per route, so live updates don't fight panning). */
function FitRoute({ route, routeKey }: { route?: LatLng[]; routeKey?: string }) {
  const map = useMap();
  useEffect(() => {
    if (!route || route.length < 2) return;
    map.fitBounds(L.latLngBounds(route), { padding: [40, 40], maxZoom: 17 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routeKey, map]);
  return null;
}

/** Reports the visible area after every pan/zoom, and clears selection on empty-map clicks. */
function MapEvents({
  onBoundsChange,
  onBackgroundClick,
}: {
  onBoundsChange?: (b: MapBounds) => void;
  onBackgroundClick?: () => void;
}) {
  const report = (map: L.Map) => {
    const b = map.getBounds();
    onBoundsChange?.({
      north: b.getNorth(),
      south: b.getSouth(),
      east: b.getEast(),
      west: b.getWest(),
    });
  };
  const map = useMapEvents({
    moveend: () => report(map),
    click: () => onBackgroundClick?.(),
  });
  useEffect(() => {
    report(map);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map]);
  return null;
}

function ControlButton({
  label,
  onClick,
  active,
  children,
}: {
  label: string;
  onClick: () => void;
  active?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className={`flex h-9 w-9 items-center justify-center rounded-xl shadow-md ring-1 ring-black/5 transition hover:scale-105 ${
        active ? "bg-primary text-primary-foreground" : "bg-background text-foreground"
      }`}
    >
      {children}
    </button>
  );
}

function MapControls({
  places,
  user,
  userIsLive,
  locating,
  onLocate,
  tileStyle,
  onTileStyle,
  fullscreen,
  onFullscreen,
}: {
  places: Destination[];
  user?: LatLng;
  userIsLive?: boolean;
  locating?: boolean;
  onLocate?: () => void;
  tileStyle: TileStyle;
  onTileStyle: (s: TileStyle) => void;
  fullscreen: boolean;
  onFullscreen: () => void;
}) {
  const map = useMap();
  const [layersOpen, setLayersOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Keep clicks and scrolls on the controls from panning/zooming the map underneath.
  useEffect(() => {
    if (!ref.current) return;
    L.DomEvent.disableClickPropagation(ref.current);
    L.DomEvent.disableScrollPropagation(ref.current);
  }, []);

  return (
    <div ref={ref} className="absolute bottom-6 right-3 z-[500] flex flex-col items-end gap-2">
      {layersOpen && (
        <div className="flex flex-col overflow-hidden rounded-xl bg-background text-sm shadow-lg ring-1 ring-black/5">
          {(Object.keys(TILES) as TileStyle[]).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => {
                onTileStyle(s);
                setLayersOpen(false);
              }}
              className={`px-4 py-2 text-left font-medium ${
                tileStyle === s ? "bg-primary/10 text-primary" : "hover:bg-secondary"
              }`}
            >
              {TILES[s].label}
            </button>
          ))}
        </div>
      )}
      <ControlButton label="Map style" onClick={() => setLayersOpen((o) => !o)} active={layersOpen}>
        <Layers className="h-4 w-4" />
      </ControlButton>
      {places.length > 0 && (
        <ControlButton
          label="Show all places"
          onClick={() =>
            map.flyToBounds(L.latLngBounds(places.map((p) => [p.lat, p.lng] as LatLng)), {
              padding: [40, 40],
              maxZoom: 15,
              duration: 0.8,
            })
          }
        >
          <ScanSearch className="h-4 w-4" />
        </ControlButton>
      )}
      <ControlButton label={fullscreen ? "Exit full screen" : "Full screen"} onClick={onFullscreen}>
        {fullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
      </ControlButton>
      {user && (
        <ControlButton
          label={userIsLive ? "Go to my location" : "Use my location"}
          active={userIsLive}
          onClick={() => {
            if (!userIsLive) onLocate?.();
            map.flyTo(user, Math.max(map.getZoom(), 16), { duration: 0.8 });
          }}
        >
          {locating ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Crosshair className="h-4 w-4" />
          )}
        </ControlButton>
      )}
    </div>
  );
}

/** Leaflet only measures its container on mount; re-measure after fullscreen or layout changes. */
function InvalidateOn({ value }: { value: unknown }) {
  const map = useMap();
  useEffect(() => {
    const t = window.setTimeout(() => map.invalidateSize(), 150);
    return () => window.clearTimeout(t);
  }, [value, map]);
  return null;
}

function PlacePopup({ p, onDirections }: { p: Destination; onDirections?: (id: string) => void }) {
  const { savedPlaceIds, toggleSave } = useAppStore();
  const saved = savedPlaceIds.includes(p.id);
  const price = cardPriceLabel(p);

  return (
    <div className="w-60">
      <LazyImage src={p.image} alt="" className="h-28 w-full object-cover" />
      <div className="p-3">
        <p className="truncate text-sm font-bold text-foreground">{p.name}</p>
        <p className="mt-0.5 truncate text-xs text-muted-foreground">
          {isRated(p) ? `★ ${p.rating.toFixed(1)} (${p.reviewCount})` : "New"} ·{" "}
          {price && `${price} · `}
          {p.neighborhood}
        </p>
        <p
          className={`mt-1 text-xs font-semibold ${p.isOpen ? "text-success" : "text-destructive"}`}
        >
          {p.type === "event" ? (p.eventDate ?? "Event") : p.isOpen ? "Open now" : "Closed"}
          <span className="font-normal text-muted-foreground"> · {p.hours}</span>
        </p>
        <div className="mt-3 grid grid-cols-[1fr_auto_auto] gap-1.5">
          {onDirections ? (
            <button
              type="button"
              onClick={() => onDirections(p.id)}
              className="flex items-center justify-center gap-1 rounded-lg bg-primary px-2 py-1.5 text-xs font-semibold text-primary-foreground"
            >
              <Navigation className="h-3.5 w-3.5" /> Directions
            </button>
          ) : (
            <span />
          )}
          <button
            type="button"
            onClick={() => toggleSave(p.id)}
            aria-label={saved ? "Remove from saved" : "Save"}
            className="flex items-center justify-center rounded-lg bg-secondary px-2 py-1.5 text-foreground"
          >
            {saved ? (
              <BookmarkCheck className="h-3.5 w-3.5 text-primary" />
            ) : (
              <Bookmark className="h-3.5 w-3.5" />
            )}
          </button>
          <Link
            to="/places/$id"
            params={{ id: p.id }}
            className="flex items-center justify-center rounded-lg bg-secondary px-2.5 py-1.5 text-xs font-semibold !text-foreground"
          >
            Details
          </Link>
        </div>
      </div>
    </div>
  );
}

function readTileStyle(): TileStyle {
  try {
    const v = localStorage.getItem(TILE_STORAGE_KEY);
    if (v === "streets" || v === "dark" || v === "satellite") return v;
  } catch {
    /* storage unavailable */
  }
  return document.documentElement.classList.contains("dark") ? "dark" : "streets";
}

export function MapExplorerInner({
  places,
  center,
  userLat,
  userLng,
  userAccuracy,
  userIsLive,
  locating,
  onLocate,
  radiusKm,
  selectedId,
  hoveredId,
  onSelect,
  onHover,
  onDirections,
  onBoundsChange,
  route,
  routeKey,
  controls = true,
}: {
  places: Destination[];
  center: [number, number];
  userLat?: number;
  userLng?: number;
  /** GPS accuracy in meters; draws an accuracy halo when set. */
  userAccuracy?: number | null;
  /** True once the browser has given a real GPS fix. */
  userIsLive?: boolean;
  locating?: boolean;
  onLocate?: () => void;
  radiusKm?: number;
  selectedId?: string;
  hoveredId?: string | null;
  onSelect?: (id: string | undefined) => void;
  onHover?: (id: string | null) => void;
  onDirections?: (id: string) => void;
  onBoundsChange?: (b: MapBounds) => void;
  route?: LatLng[];
  /** Changes whenever a new route (destination / mode) is requested; drives fit-to-route. */
  routeKey?: string;
  controls?: boolean;
}) {
  const { accentPalette } = useAppStore();
  const mapAccent = ACCENT_THEME_HEX[accentPalette];
  const selected = places.find((p) => p.id === selectedId);
  const markers = useRef(new Map<string, L.Marker>());
  const wrapper = useRef<HTMLDivElement>(null);
  const hasUser = userLat !== undefined && userLng !== undefined;
  const [tileStyle, setTileStyle] = useState<TileStyle>(readTileStyle);
  const [fullscreen, setFullscreen] = useState(false);
  const tiles = TILES[tileStyle];

  const chooseTiles = (s: TileStyle) => {
    setTileStyle(s);
    try {
      localStorage.setItem(TILE_STORAGE_KEY, s);
    } catch {
      /* storage unavailable */
    }
  };

  useEffect(() => {
    const onChange = () => setFullscreen(document.fullscreenElement === wrapper.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  const toggleFullscreen = () => {
    const el = wrapper.current;
    if (!el) return;
    if (document.fullscreenElement) void document.exitFullscreen();
    else if (el.requestFullscreen) void el.requestFullscreen();
    // iOS Safari has no element fullscreen; fall back to a fixed overlay.
    else setFullscreen((f) => !f);
  };

  const [view, setView] = useState<L.LatLngBounds | null>(null);
  // Only pins in (or near) the visible area, plus the selected and hovered places.
  const shown = useMemo(() => {
    const inView = view ? places.filter((p) => view.contains([p.lat, p.lng])) : places;
    const list = inView.slice(0, MAX_PINS);
    for (const id of [selectedId, hoveredId]) {
      const p = id ? places.find((x) => x.id === id) : undefined;
      if (p && !list.includes(p)) list.push(p);
    }
    return list;
  }, [places, view, selectedId, hoveredId]);

  const icons = useMemo(() => {
    const m = new Map<string, L.DivIcon>();
    for (const p of shown) {
      const state = p.id === selectedId ? "selected" : p.id === hoveredId ? "hover" : "idle";
      m.set(p.id, pinIcon(p, state));
    }
    return m;
  }, [shown, selectedId, hoveredId]);

  return (
    <div
      ref={wrapper}
      className={
        fullscreen && !document.fullscreenElement
          ? "fixed inset-0 z-[1000] bg-background"
          : "relative h-full w-full"
      }
    >
      <MapContainer
        center={center}
        zoom={13}
        className={`h-full w-full ${fullscreen ? "" : "rounded-2xl"}`}
        scrollWheelZoom
        zoomControl={false}
      >
        <TileLayer
          key={tileStyle}
          attribution={tiles.attribution}
          url={tiles.url}
          maxZoom={19}
          maxNativeZoom={tiles.maxNativeZoom ?? 19}
        />
        {tiles.labels && (
          <TileLayer
            key={`${tileStyle}-labels`}
            url={tiles.labels}
            maxZoom={19}
            maxNativeZoom={tiles.maxNativeZoom ?? 19}
          />
        )}
        {!route?.length && <Recenter center={center} />}
        <FocusSelected place={selected} markers={markers} hasRoute={!!route?.length} />
        <FitRoute route={route} routeKey={routeKey} />
        <MapEvents
          onBoundsChange={onBoundsChange}
          onBackgroundClick={() => onSelect?.(undefined)}
        />
        <InvalidateOn value={fullscreen} />
        <TrackView onChange={setView} />
        {controls && (
          <MapControls
            places={places}
            user={hasUser ? [userLat, userLng] : undefined}
            userIsLive={userIsLive}
            locating={locating}
            onLocate={onLocate}
            tileStyle={tileStyle}
            onTileStyle={chooseTiles}
            fullscreen={fullscreen}
            onFullscreen={toggleFullscreen}
          />
        )}

        {route && route.length > 1 && (
          <>
            <Polyline
              positions={route}
              pathOptions={{ color: "#ffffff", weight: 9, opacity: 0.9 }}
            />
            <Polyline
              positions={route}
              pathOptions={{ color: mapAccent, weight: 5, opacity: 0.95 }}
            />
          </>
        )}

        {hasUser && (
          <>
            {radiusKm && !route?.length && (
              <Circle
                center={[userLat, userLng]}
                radius={radiusKm * 1000}
                pathOptions={{ color: mapAccent, weight: 1, fillOpacity: 0.04, dashArray: "4 6" }}
                interactive={false}
              />
            )}
            {userAccuracy && userAccuracy < 500 && (
              <Circle
                center={[userLat, userLng]}
                radius={userAccuracy}
                pathOptions={{ color: "#2563eb", weight: 0, fillOpacity: 0.12 }}
                interactive={false}
              />
            )}
            <CircleMarker
              center={[userLat, userLng]}
              radius={8}
              className={userIsLive ? "tasba-user-dot" : undefined}
              pathOptions={{ color: "#ffffff", weight: 3, fillColor: "#2563eb", fillOpacity: 1 }}
            >
              <Popup>{userIsLive ? "You are here" : "Approximate location (Bole)"}</Popup>
            </CircleMarker>
          </>
        )}

        {shown.map((p) => (
          <Marker
            key={p.id}
            position={[p.lat, p.lng]}
            icon={icons.get(p.id)}
            zIndexOffset={p.id === selectedId ? 1000 : p.id === hoveredId ? 500 : 0}
            riseOnHover
            ref={(m) => {
              if (m) markers.current.set(p.id, m);
              else markers.current.delete(p.id);
            }}
            eventHandlers={{
              click: () => onSelect?.(p.id),
              mouseover: () => onHover?.(p.id),
              mouseout: () => onHover?.(null),
            }}
          >
            <Popup className="tasba-popup" closeButton={false} minWidth={240} maxWidth={240}>
              <PlacePopup p={p} onDirections={onDirections} />
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
