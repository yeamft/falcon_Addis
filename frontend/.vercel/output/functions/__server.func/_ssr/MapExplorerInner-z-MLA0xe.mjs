import { r as reactExports, j as jsxRuntimeExports } from "../_libs/react.mjs";
import { L } from "../_libs/leaflet.mjs";
import { L as Link } from "../_libs/tanstack__react-router.mjs";
import { useAppStore, ACCENT_THEME_HEX } from "./router-WmYntewz.mjs";
import { r as ratingText, i as isRated } from "./rating-CNOjPgPm.mjs";
import { p as placePriceLabel } from "./pricing-aQ8NG905.mjs";
import "../_libs/sonner.mjs";
import { M as MapContainer, T as TileLayer, P as Polyline, C as Circle, a as CircleMarker, c as Popup, b as Marker, u as useMap, d as useMapEvents } from "../_libs/react-leaflet.mjs";
import { $ as Layers, ar as ScanSearch, ac as Minimize2, aa as Maximize2, a3 as LoaderCircle, I as Crosshair, ag as Navigation, k as BookmarkCheck, j as Bookmark } from "../_libs/lucide-react.mjs";
import "../_runtime.mjs";
import "../_libs/tanstack__router-core.mjs";
import "../_libs/tanstack__history.mjs";
import "../_libs/seroval.mjs";
import "../_libs/cookie-es.mjs";
import "../_libs/seroval-plugins.mjs";
import "../_libs/react-dom.mjs";
import "util";
import "crypto";
import "async_hooks";
import "stream";
import "node:stream";
import "../_libs/isbot.mjs";
import "../_libs/tanstack__query-core.mjs";
import "../_libs/tanstack__react-query.mjs";
import "../_libs/react-leaflet__core.mjs";
const ESRI = "https://server.arcgisonline.com/ArcGIS/rest/services";
const TILES = {
  streets: {
    label: "Streets",
    url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
  },
  dark: {
    label: "Dark",
    url: `${ESRI}/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}`,
    labels: `${ESRI}/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}`,
    attribution: "Tiles &copy; Esri, HERE, Garmin, &copy; OpenStreetMap contributors",
    maxNativeZoom: 16
  },
  satellite: {
    label: "Satellite",
    url: `${ESRI}/World_Imagery/MapServer/tile/{z}/{y}/{x}`,
    labels: `${ESRI}/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}`,
    attribution: "Imagery &copy; Esri, Maxar, Earthstar Geographics"
  }
};
const TILE_STORAGE_KEY = "tasba.map.tiles";
const TYPE_COLOR = {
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
  event: "#0f766e"
};
const LANDMARK = '<path d="M10 18v-7"/><path d="M11.12 2.198a2 2 0 0 1 1.76.006l7.866 3.847c.476.233.31.949-.22.949H3.474c-.53 0-.695-.716-.22-.949z"/><path d="M14 18v-7"/><path d="M18 18v-7"/><path d="M3 22h18"/><path d="M6 18v-7"/>';
const TYPE_GLYPH = {
  // utensils
  restaurant: '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>',
  // coffee
  cafe: '<path d="M10 2v2"/><path d="M14 2v2"/><path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"/><path d="M6 2v2"/>',
  // bed-double
  hotel: '<path d="M2 20v-8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v8"/><path d="M4 10V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4"/><path d="M12 4v6"/><path d="M2 18h20"/>',
  // trees
  park: '<path d="M10 10v.2A3 3 0 0 1 8.9 16H5a3 3 0 0 1-1-5.8V10a3 3 0 0 1 6 0Z"/><path d="M7 16v6"/><path d="M13 19v3"/><path d="M12 19h8.3a1 1 0 0 0 .7-1.7L18 14h.3a1 1 0 0 0 .7-1.7L16 9h.2a1 1 0 0 0 .8-1.7L13 3l-1.4 1.5"/>',
  museum: LANDMARK,
  // tree-palm
  resort: '<path d="M13 8c0-2.76-2.46-5-5.5-5S2 5.24 2 8h2l1-1 1 1h4"/><path d="M13 7.14A5.82 5.82 0 0 1 16.5 6c3.04 0 5.5 2.24 5.5 5h-3l-1-1-1 1h-3"/><path d="M5.89 9.71c-2.15 2.15-2.3 5.47-.35 7.43l4.24-4.25.7-.7.71-.71 2.12-2.12c-1.95-1.96-5.27-1.8-7.42.35"/><path d="M11 15.5c.5 2.5-.17 4.5-1 6.5h4c2-5.5-.5-12-1-14"/>',
  // gamepad-2
  entertainment: '<line x1="6" x2="10" y1="11" y2="11"/><line x1="8" x2="8" y1="9" y2="13"/><line x1="15" x2="15.01" y1="12" y2="12"/><line x1="18" x2="18.01" y1="10" y2="10"/><path d="M17.32 5H6.68a4 4 0 0 0-3.978 3.59c-.006.052-.01.101-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258-.007-.05-.011-.1-.017-.151A4 4 0 0 0 17.32 5z"/>',
  // waves
  pool: '<path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/>',
  // camera
  attraction: '<path d="M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z"/><circle cx="12" cy="13" r="3"/>',
  // shopping-basket
  market: '<path d="m15 11-1 9"/><path d="m19 11-4-7"/><path d="M2 11h20"/><path d="m3.5 11 1.6 7.4a2 2 0 0 0 2 1.6h9.8a2 2 0 0 0 2-1.6l1.7-7.4"/><path d="M4.5 15.5h15"/><path d="m5 11 4-7"/><path d="m9 11 1 9"/>',
  // ticket
  event: '<path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 5v2"/><path d="M13 17v2"/><path d="M13 11v2"/>'
};
function pinIcon(p, state) {
  return L.divIcon({
    className: "tasba-pin-wrap",
    html: `<div class="tasba-pin tasba-pin--${state}" style="--pin:${TYPE_COLOR[p.type]}">
      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${TYPE_GLYPH[p.type]}</svg>
      <span>${ratingText(p)}</span>
    </div>`,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
    popupAnchor: [0, -34]
  });
}
function TrackView({ onChange }) {
  const map = useMapEvents({
    moveend: () => onChange(map.getBounds().pad(0.3)),
    zoomend: () => onChange(map.getBounds().pad(0.3))
  });
  reactExports.useEffect(() => {
    onChange(map.getBounds().pad(0.3));
  }, [map, onChange]);
  return null;
}
const MAX_PINS = 400;
function Recenter({ center }) {
  const map = useMap();
  const first = reactExports.useRef(true);
  const [lat, lng] = center;
  reactExports.useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    map.flyTo([lat, lng], Math.max(map.getZoom(), 14), { duration: 0.8 });
  }, [lat, lng, map]);
  return null;
}
function FocusSelected({
  place,
  markers,
  hasRoute
}) {
  const map = useMap();
  reactExports.useEffect(() => {
    if (!place) {
      map.closePopup();
      return;
    }
    const target = L.latLng(place.lat, place.lng);
    const inView = map.getBounds().pad(-0.15).contains(target);
    if (!hasRoute && !inView) {
      map.flyTo(target, Math.max(map.getZoom(), 15), { duration: 0.7 });
    }
    const t = window.setTimeout(() => markers.current.get(place.id)?.openPopup(), inView ? 0 : 250);
    return () => window.clearTimeout(t);
  }, [place?.id, map]);
  return null;
}
function FitRoute({ route, routeKey }) {
  const map = useMap();
  reactExports.useEffect(() => {
    if (!route || route.length < 2) return;
    map.fitBounds(L.latLngBounds(route), { padding: [40, 40], maxZoom: 17 });
  }, [routeKey, map]);
  return null;
}
function MapEvents({
  onBoundsChange,
  onBackgroundClick
}) {
  const report = (map2) => {
    const b = map2.getBounds();
    onBoundsChange?.({
      north: b.getNorth(),
      south: b.getSouth(),
      east: b.getEast(),
      west: b.getWest()
    });
  };
  const map = useMapEvents({
    moveend: () => report(map),
    click: () => onBackgroundClick?.()
  });
  reactExports.useEffect(() => {
    report(map);
  }, [map]);
  return null;
}
function ControlButton({
  label,
  onClick,
  active,
  children
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    "button",
    {
      type: "button",
      title: label,
      "aria-label": label,
      "aria-pressed": active,
      onClick: (e) => {
        e.stopPropagation();
        onClick();
      },
      className: `flex h-9 w-9 items-center justify-center rounded-xl shadow-md ring-1 ring-black/5 transition hover:scale-105 ${active ? "bg-primary text-primary-foreground" : "bg-background text-foreground"}`,
      children
    }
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
  onFullscreen
}) {
  const map = useMap();
  const [layersOpen, setLayersOpen] = reactExports.useState(false);
  const ref = reactExports.useRef(null);
  reactExports.useEffect(() => {
    if (!ref.current) return;
    L.DomEvent.disableClickPropagation(ref.current);
    L.DomEvent.disableScrollPropagation(ref.current);
  }, []);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { ref, className: "absolute bottom-6 right-3 z-[500] flex flex-col items-end gap-2", children: [
    layersOpen && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-col overflow-hidden rounded-xl bg-background text-sm shadow-lg ring-1 ring-black/5", children: Object.keys(TILES).map((s) => /* @__PURE__ */ jsxRuntimeExports.jsx(
      "button",
      {
        type: "button",
        onClick: () => {
          onTileStyle(s);
          setLayersOpen(false);
        },
        className: `px-4 py-2 text-left font-medium ${tileStyle === s ? "bg-primary/10 text-primary" : "hover:bg-secondary"}`,
        children: TILES[s].label
      },
      s
    )) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(ControlButton, { label: "Map style", onClick: () => setLayersOpen((o) => !o), active: layersOpen, children: /* @__PURE__ */ jsxRuntimeExports.jsx(Layers, { className: "h-4 w-4" }) }),
    places.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx(
      ControlButton,
      {
        label: "Show all places",
        onClick: () => map.flyToBounds(L.latLngBounds(places.map((p) => [p.lat, p.lng])), {
          padding: [40, 40],
          maxZoom: 15,
          duration: 0.8
        }),
        children: /* @__PURE__ */ jsxRuntimeExports.jsx(ScanSearch, { className: "h-4 w-4" })
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(ControlButton, { label: fullscreen ? "Exit full screen" : "Full screen", onClick: onFullscreen, children: fullscreen ? /* @__PURE__ */ jsxRuntimeExports.jsx(Minimize2, { className: "h-4 w-4" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Maximize2, { className: "h-4 w-4" }) }),
    user && /* @__PURE__ */ jsxRuntimeExports.jsx(
      ControlButton,
      {
        label: userIsLive ? "Go to my location" : "Use my location",
        active: userIsLive,
        onClick: () => {
          if (!userIsLive) onLocate?.();
          map.flyTo(user, Math.max(map.getZoom(), 16), { duration: 0.8 });
        },
        children: locating ? /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "h-4 w-4 animate-spin" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Crosshair, { className: "h-4 w-4" })
      }
    )
  ] });
}
function InvalidateOn({ value }) {
  const map = useMap();
  reactExports.useEffect(() => {
    const t = window.setTimeout(() => map.invalidateSize(), 150);
    return () => window.clearTimeout(t);
  }, [value, map]);
  return null;
}
function PlacePopup({ p, onDirections }) {
  const { savedPlaceIds, toggleSave } = useAppStore();
  const saved = savedPlaceIds.includes(p.id);
  const price = placePriceLabel(p);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "w-60", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("img", { src: p.image, alt: "", className: "h-28 w-full object-cover" }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "truncate text-sm font-bold text-foreground", children: p.name }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "mt-0.5 truncate text-xs text-muted-foreground", children: [
        isRated(p) ? `★ ${p.rating.toFixed(1)} (${p.reviewCount})` : "New",
        " · ",
        price,
        " ·",
        " ",
        p.neighborhood
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "p",
        {
          className: `mt-1 text-xs font-semibold ${p.isOpen ? "text-success" : "text-destructive"}`,
          children: [
            p.type === "event" ? p.eventDate ?? "Event" : p.isOpen ? "Open now" : "Closed",
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-normal text-muted-foreground", children: [
              " · ",
              p.hours
            ] })
          ]
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-3 grid grid-cols-[1fr_auto_auto] gap-1.5", children: [
        onDirections ? /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: () => onDirections(p.id),
            className: "flex items-center justify-center gap-1 rounded-lg bg-primary px-2 py-1.5 text-xs font-semibold text-primary-foreground",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Navigation, { className: "h-3.5 w-3.5" }),
              " Directions"
            ]
          }
        ) : /* @__PURE__ */ jsxRuntimeExports.jsx("span", {}),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: () => toggleSave(p.id),
            "aria-label": saved ? "Remove from saved" : "Save",
            className: "flex items-center justify-center rounded-lg bg-secondary px-2 py-1.5 text-foreground",
            children: saved ? /* @__PURE__ */ jsxRuntimeExports.jsx(BookmarkCheck, { className: "h-3.5 w-3.5 text-primary" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Bookmark, { className: "h-3.5 w-3.5" })
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          Link,
          {
            to: "/places/$id",
            params: { id: p.id },
            className: "flex items-center justify-center rounded-lg bg-secondary px-2.5 py-1.5 text-xs font-semibold !text-foreground",
            children: "Details"
          }
        )
      ] })
    ] })
  ] });
}
function readTileStyle() {
  try {
    const v = localStorage.getItem(TILE_STORAGE_KEY);
    if (v === "streets" || v === "dark" || v === "satellite") return v;
  } catch {
  }
  return document.documentElement.classList.contains("dark") ? "dark" : "streets";
}
function MapExplorerInner({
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
  controls = true
}) {
  const { accentPalette } = useAppStore();
  const mapAccent = ACCENT_THEME_HEX[accentPalette];
  const selected = places.find((p) => p.id === selectedId);
  const markers = reactExports.useRef(/* @__PURE__ */ new Map());
  const wrapper = reactExports.useRef(null);
  const hasUser = userLat !== void 0 && userLng !== void 0;
  const [tileStyle, setTileStyle] = reactExports.useState(readTileStyle);
  const [fullscreen, setFullscreen] = reactExports.useState(false);
  const tiles = TILES[tileStyle];
  const chooseTiles = (s) => {
    setTileStyle(s);
    try {
      localStorage.setItem(TILE_STORAGE_KEY, s);
    } catch {
    }
  };
  reactExports.useEffect(() => {
    const onChange = () => setFullscreen(document.fullscreenElement === wrapper.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);
  const toggleFullscreen = () => {
    const el = wrapper.current;
    if (!el) return;
    if (document.fullscreenElement) void document.exitFullscreen();
    else if (el.requestFullscreen) void el.requestFullscreen();
    else setFullscreen((f) => !f);
  };
  const [view, setView] = reactExports.useState(null);
  const shown = reactExports.useMemo(() => {
    const inView = view ? places.filter((p) => view.contains([p.lat, p.lng])) : places;
    const list = inView.slice(0, MAX_PINS);
    for (const id of [selectedId, hoveredId]) {
      const p = id ? places.find((x) => x.id === id) : void 0;
      if (p && !list.includes(p)) list.push(p);
    }
    return list;
  }, [places, view, selectedId, hoveredId]);
  const icons = reactExports.useMemo(() => {
    const m = /* @__PURE__ */ new Map();
    for (const p of shown) {
      const state = p.id === selectedId ? "selected" : p.id === hoveredId ? "hover" : "idle";
      m.set(p.id, pinIcon(p, state));
    }
    return m;
  }, [shown, selectedId, hoveredId]);
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    "div",
    {
      ref: wrapper,
      className: fullscreen && !document.fullscreenElement ? "fixed inset-0 z-[1000] bg-background" : "relative h-full w-full",
      children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
        MapContainer,
        {
          center,
          zoom: 13,
          className: `h-full w-full ${fullscreen ? "" : "rounded-2xl"}`,
          scrollWheelZoom: true,
          zoomControl: false,
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              TileLayer,
              {
                attribution: tiles.attribution,
                url: tiles.url,
                maxZoom: 19,
                maxNativeZoom: tiles.maxNativeZoom ?? 19
              },
              tileStyle
            ),
            tiles.labels && /* @__PURE__ */ jsxRuntimeExports.jsx(
              TileLayer,
              {
                url: tiles.labels,
                maxZoom: 19,
                maxNativeZoom: tiles.maxNativeZoom ?? 19
              },
              `${tileStyle}-labels`
            ),
            !route?.length && /* @__PURE__ */ jsxRuntimeExports.jsx(Recenter, { center }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(FocusSelected, { place: selected, markers, hasRoute: !!route?.length }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(FitRoute, { route, routeKey }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              MapEvents,
              {
                onBoundsChange,
                onBackgroundClick: () => onSelect?.(void 0)
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(InvalidateOn, { value: fullscreen }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(TrackView, { onChange: setView }),
            controls && /* @__PURE__ */ jsxRuntimeExports.jsx(
              MapControls,
              {
                places,
                user: hasUser ? [userLat, userLng] : void 0,
                userIsLive,
                locating,
                onLocate,
                tileStyle,
                onTileStyle: chooseTiles,
                fullscreen,
                onFullscreen: toggleFullscreen
              }
            ),
            route && route.length > 1 && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                Polyline,
                {
                  positions: route,
                  pathOptions: { color: "#ffffff", weight: 9, opacity: 0.9 }
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                Polyline,
                {
                  positions: route,
                  pathOptions: { color: mapAccent, weight: 5, opacity: 0.95 }
                }
              )
            ] }),
            hasUser && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
              radiusKm && !route?.length && /* @__PURE__ */ jsxRuntimeExports.jsx(
                Circle,
                {
                  center: [userLat, userLng],
                  radius: radiusKm * 1e3,
                  pathOptions: { color: mapAccent, weight: 1, fillOpacity: 0.04, dashArray: "4 6" },
                  interactive: false
                }
              ),
              userAccuracy && userAccuracy < 500 && /* @__PURE__ */ jsxRuntimeExports.jsx(
                Circle,
                {
                  center: [userLat, userLng],
                  radius: userAccuracy,
                  pathOptions: { color: "#2563eb", weight: 0, fillOpacity: 0.12 },
                  interactive: false
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                CircleMarker,
                {
                  center: [userLat, userLng],
                  radius: 8,
                  className: userIsLive ? "tasba-user-dot" : void 0,
                  pathOptions: { color: "#ffffff", weight: 3, fillColor: "#2563eb", fillOpacity: 1 },
                  children: /* @__PURE__ */ jsxRuntimeExports.jsx(Popup, { children: userIsLive ? "You are here" : "Approximate location (Bole)" })
                }
              )
            ] }),
            shown.map((p) => /* @__PURE__ */ jsxRuntimeExports.jsx(
              Marker,
              {
                position: [p.lat, p.lng],
                icon: icons.get(p.id),
                zIndexOffset: p.id === selectedId ? 1e3 : p.id === hoveredId ? 500 : 0,
                riseOnHover: true,
                ref: (m) => {
                  if (m) markers.current.set(p.id, m);
                  else markers.current.delete(p.id);
                },
                eventHandlers: {
                  click: () => onSelect?.(p.id),
                  mouseover: () => onHover?.(p.id),
                  mouseout: () => onHover?.(null)
                },
                children: /* @__PURE__ */ jsxRuntimeExports.jsx(Popup, { className: "tasba-popup", closeButton: false, minWidth: 240, maxWidth: 240, children: /* @__PURE__ */ jsxRuntimeExports.jsx(PlacePopup, { p, onDirections }) })
              },
              p.id
            ))
          ]
        }
      )
    }
  );
}
export {
  MapExplorerInner
};
