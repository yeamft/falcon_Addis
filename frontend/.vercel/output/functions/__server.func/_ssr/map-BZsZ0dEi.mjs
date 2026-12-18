import { r as reactExports, j as jsxRuntimeExports } from "../_libs/react.mjs";
import { d as useNavigate, L as Link } from "../_libs/tanstack__react-router.mjs";
import { t as toast } from "../_libs/sonner.mjs";
import { A as AppShell } from "./AppShell-D0X2hPyv.mjs";
import { d as WebPageShell, f as webPillClass, R as ResponsiveLayout } from "./layout-CWyEVFAI.mjs";
import { useAppStore, useI18n, Route as Route$c } from "./router-WmYntewz.mjs";
import { u as usePlacesCatalog, f as filterDestinations, n as neighborhoods } from "./places-catalog-_5vlTjb0.mjs";
import { b as TYPE_LABELS, p as placePriceLabel } from "./pricing-aQ8NG905.mjs";
import { r as ratingText } from "./rating-CNOjPgPm.mjs";
import { a9 as MapPin, az as Star, ag as Navigation, M as ExternalLink, aU as X, Q as Footprints, q as Car, a3 as LoaderCircle } from "../_libs/lucide-react.mjs";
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
import "./dropdown-menu-YJIo7UPg.mjs";
import "../_libs/radix-ui__react-tooltip.mjs";
import "../_libs/radix-ui__primitive.mjs";
import "../_libs/radix-ui__react-compose-refs.mjs";
import "../_libs/radix-ui__react-context.mjs";
import "../_libs/@radix-ui/react-dismissable-layer+[...].mjs";
import "../_libs/radix-ui__react-primitive.mjs";
import "../_libs/radix-ui__react-slot.mjs";
import "../_libs/@radix-ui/react-use-callback-ref+[...].mjs";
import "../_libs/@radix-ui/react-use-escape-keydown+[...].mjs";
import "../_libs/radix-ui__react-id.mjs";
import "../_libs/@radix-ui/react-use-layout-effect+[...].mjs";
import "../_libs/radix-ui__react-popper.mjs";
import "../_libs/floating-ui__react-dom.mjs";
import "../_libs/floating-ui__dom.mjs";
import "../_libs/floating-ui__core.mjs";
import "../_libs/floating-ui__utils.mjs";
import "../_libs/radix-ui__react-arrow.mjs";
import "../_libs/radix-ui__react-use-size.mjs";
import "../_libs/radix-ui__react-portal.mjs";
import "../_libs/radix-ui__react-presence.mjs";
import "../_libs/@radix-ui/react-use-controllable-state+[...].mjs";
import "../_libs/@radix-ui/react-visually-hidden+[...].mjs";
import "../_libs/radix-ui__react-dropdown-menu.mjs";
import "../_libs/radix-ui__react-menu.mjs";
import "../_libs/radix-ui__react-collection.mjs";
import "../_libs/radix-ui__react-direction.mjs";
import "../_libs/radix-ui__react-focus-guards.mjs";
import "../_libs/radix-ui__react-focus-scope.mjs";
import "../_libs/radix-ui__react-roving-focus.mjs";
import "../_libs/aria-hidden.mjs";
import "../_libs/react-remove-scroll.mjs";
import "tslib";
import "../_libs/react-remove-scroll-bar.mjs";
import "../_libs/react-style-singleton.mjs";
import "../_libs/get-nonce.mjs";
import "../_libs/use-sidecar.mjs";
import "../_libs/use-callback-ref.mjs";
import "../_libs/clsx.mjs";
import "../_libs/tailwind-merge.mjs";
import "../_libs/radix-ui__react-avatar.mjs";
import "../_libs/@radix-ui/react-use-is-hydrated+[...].mjs";
import "../_libs/use-sync-external-store.mjs";
import "./dashboard-routes-CUIWJPi0.mjs";
import "../_libs/tanstack__query-core.mjs";
import "../_libs/tanstack__react-query.mjs";
function MapExplorer(props) {
  const [Inner, setInner] = reactExports.useState(null);
  reactExports.useEffect(() => {
    import("./MapExplorerInner-z-MLA0xe.mjs").then((m) => setInner(() => m.MapExplorerInner));
  }, []);
  if (!Inner) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex h-full min-h-[320px] items-center justify-center rounded-2xl bg-secondary text-sm text-muted-foreground", children: "Loading map…" });
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsx(Inner, { ...props });
}
const DEFAULT_POSITION = [8.995, 38.79];
function useGeolocation() {
  const [position, setPosition] = reactExports.useState(null);
  const [accuracy, setAccuracy] = reactExports.useState(null);
  const [status, setStatus] = reactExports.useState("idle");
  const watchId = reactExports.useRef(null);
  const stop = reactExports.useCallback(() => {
    if (watchId.current !== null && typeof navigator !== "undefined") {
      navigator.geolocation.clearWatch(watchId.current);
    }
    watchId.current = null;
  }, []);
  const start = reactExports.useCallback(() => {
    if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
      setStatus("unavailable");
      return;
    }
    stop();
    setStatus("locating");
    watchId.current = navigator.geolocation.watchPosition(
      (pos) => {
        setPosition([pos.coords.latitude, pos.coords.longitude]);
        setAccuracy(pos.coords.accuracy);
        setStatus("live");
      },
      (err) => {
        setStatus(err.code === err.PERMISSION_DENIED ? "denied" : "unavailable");
        stop();
      },
      { enableHighAccuracy: true, maximumAge: 5e3, timeout: 15e3 }
    );
  }, [stop]);
  reactExports.useEffect(() => {
    start();
    return stop;
  }, [start, stop]);
  return {
    /** Real position when available, otherwise the default. */
    position: position ?? DEFAULT_POSITION,
    isReal: position !== null,
    accuracy,
    status,
    retry: start
  };
}
const PROFILE_URL = {
  foot: "https://routing.openstreetmap.de/routed-foot/route/v1/foot",
  car: "https://routing.openstreetmap.de/routed-car/route/v1/driving"
};
function describeStep(step, destinationName) {
  const { type, modifier, exit } = step.maneuver;
  const onto = step.name ? ` onto ${step.name}` : "";
  const along = step.name ? ` on ${step.name}` : "";
  const dir = modifier ?? "";
  switch (type) {
    case "depart":
      return `Head out${along}`;
    case "arrive":
      return `Arrive at ${destinationName}`;
    case "turn":
    case "end of road":
      return dir === "uturn" ? `Make a U-turn${along}` : `Turn ${dir}${onto}`;
    case "continue":
    case "new name":
      return dir === "straight" || !dir ? `Continue straight${along}` : `Keep ${dir}${along}`;
    case "fork":
      return `Keep ${dir || "straight"} at the fork${onto}`;
    case "merge":
      return dir ? `Merge ${dir}${onto}` : `Merge${onto}`;
    case "on ramp":
      return `Take the ramp${onto}`;
    case "off ramp":
      return `Take the exit${onto}`;
    case "roundabout":
    case "rotary":
      return exit ? `At the roundabout, take exit ${exit}${onto}` : `Enter the roundabout${onto}`;
    case "exit roundabout":
    case "exit rotary":
      return `Exit the roundabout${onto}`;
    default:
      return dir ? `Go ${dir}${along}` : `Continue${along}`;
  }
}
async function fetchRoute(from, to, mode, destinationName, signal) {
  const coords = `${from[1]},${from[0]};${to[1]},${to[0]}`;
  const url = `${PROFILE_URL[mode]}/${coords}?overview=full&geometries=geojson&steps=true`;
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`Routing service error (${res.status})`);
  const data = await res.json();
  const route = data.routes?.[0];
  if (data.code !== "Ok" || !route) throw new Error(data.message || "No route found");
  return {
    coordinates: route.geometry.coordinates.map(([lng, lat]) => [lat, lng]),
    distance: route.distance,
    duration: route.duration,
    steps: route.legs.flatMap(
      (leg) => leg.steps.map((s) => ({
        instruction: describeStep(s, destinationName),
        distance: s.distance,
        location: [s.maneuver.location[1], s.maneuver.location[0]]
      }))
    )
  };
}
function haversine(a, b) {
  const R = 6371e3;
  const toRad = (d) => d * Math.PI / 180;
  const dLat = toRad(b[0] - a[0]);
  const dLng = toRad(b[1] - a[1]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a[0])) * Math.cos(toRad(b[0])) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
function formatDistance(m) {
  return m < 1e3 ? `${Math.round(m / 10) * 10} m` : `${(m / 1e3).toFixed(1)} km`;
}
function formatDuration(s) {
  const min = Math.max(1, Math.round(s / 60));
  if (min < 60) return `${min} min`;
  return `${Math.floor(min / 60)} h ${min % 60} min`;
}
function externalDirectionsUrl(to, mode, from) {
  const params = new URLSearchParams({
    api: "1",
    destination: `${to[0]},${to[1]}`,
    travelmode: mode === "foot" ? "walking" : "driving"
  });
  if (from) params.set("origin", `${from[0]},${from[1]}`);
  return `https://www.google.com/maps/dir/?${params}`;
}
const REROUTE_METERS = 40;
const ARRIVED_METERS = 30;
const TYPE_FILTERS = [{
  value: "all",
  label: "All"
}, ...Object.keys(TYPE_LABELS).map((value) => ({
  value,
  label: TYPE_LABELS[value]
}))];
const TYPE_DOT = {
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
  event: "bg-[#0f766e]"
};
function inBounds(p, b) {
  return p.lat <= b.north && p.lat >= b.south && p.lng <= b.east && p.lng >= b.west;
}
function MapPage() {
  const {
    discover,
    setDiscover
  } = useAppStore();
  const {
    t
  } = useI18n();
  const {
    allItems
  } = usePlacesCatalog();
  const {
    to: destinationId
  } = Route$c.useSearch();
  const navigate = useNavigate({
    from: "/map"
  });
  const geo = useGeolocation();
  const [selectedId, setSelectedId] = reactExports.useState(destinationId);
  const [hoveredId, setHoveredId] = reactExports.useState(null);
  const [mode, setMode] = reactExports.useState("foot");
  const [typeFilter, setTypeFilter] = reactExports.useState("all");
  const [bounds, setBounds] = reactExports.useState(null);
  const [followMap, setFollowMap] = reactExports.useState(true);
  const listRef = reactExports.useRef(null);
  const places = reactExports.useMemo(() => filterDestinations(typeFilter === "all" ? allItems : allItems.filter((i) => i.type === typeFilter), {
    query: discover.query,
    chip: discover.chip,
    quickCategory: discover.quickCategory,
    neighborhood: discover.neighborhood,
    priceLevel: discover.priceLevel,
    openNow: discover.openNow,
    recentlyVerified: discover.recentlyVerified,
    cashOnly: discover.cashOnly,
    vibe: discover.vibe
  }), [allItems, discover, typeFilter]);
  const destination = reactExports.useMemo(() => destinationId ? allItems.find((i) => i.id === destinationId) : void 0, [allItems, destinationId]);
  const mapPlaces = reactExports.useMemo(() => destination && !places.some((p) => p.id === destination.id) ? [...places, destination] : places, [places, destination]);
  const listPlaces = reactExports.useMemo(() => {
    const visible = followMap && bounds ? places.filter((p) => inBounds(p, bounds)) : places;
    return visible.map((p) => ({
      p,
      dist: haversine(geo.position, [p.lat, p.lng])
    })).sort((a, b) => a.dist - b.dist);
  }, [places, bounds, followMap, geo.position]);
  const center = reactExports.useMemo(() => {
    const n = neighborhoods.find((x) => x.name === discover.neighborhood);
    return n ? [n.lat, n.lng] : geo.position;
  }, [discover.neighborhood, geo.isReal]);
  reactExports.useEffect(() => {
    if (!selectedId) return;
    listRef.current?.querySelector(`[data-place="${selectedId}"]`)?.scrollIntoView({
      block: "nearest",
      inline: "center",
      behavior: "smooth"
    });
  }, [selectedId]);
  const nav = useDirections(destination, mode, geo.position, geo.isReal);
  const startDirections = (id) => {
    setSelectedId(id);
    void navigate({
      search: {
        to: id
      },
      replace: true
    });
  };
  const endDirections = () => void navigate({
    search: {},
    replace: true
  });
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
    routeKey: destination ? `${destination.id}:${mode}:${geo.isReal}` : void 0
  };
  const panel = destination && /* @__PURE__ */ jsxRuntimeExports.jsx(DirectionsPanel, { destination, mode, onModeChange: setMode, nav, geoStatus: geo.status, isRealPosition: geo.isReal, from: geo.isReal ? geo.position : void 0, onRetryLocation: geo.retry, onClose: endDirections });
  const typeChips = /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "no-scrollbar flex gap-2 overflow-x-auto", children: TYPE_FILTERS.map((f) => {
    const count = f.value === "all" ? allItems.length : allItems.filter((i) => i.type === f.value).length;
    const active = typeFilter === f.value;
    if (count === 0 && !active) return null;
    return /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { type: "button", onClick: () => setTypeFilter(f.value), "aria-pressed": active, className: `flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold shadow-sm ring-1 transition ${active ? "bg-foreground text-background ring-foreground" : "bg-background/95 text-foreground ring-border backdrop-blur hover:bg-secondary"}`, children: [
      f.value !== "all" && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: `h-2 w-2 rounded-full ${TYPE_DOT[f.value]}` }),
      f.label,
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "opacity-60", children: count })
    ] }, f.value);
  }) });
  const listHeader = /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-3 flex flex-wrap items-center justify-between gap-2", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-sm font-semibold", children: [
      listPlaces.length,
      " ",
      listPlaces.length === 1 ? "place" : "places",
      followMap && bounds ? " in this area" : ""
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex cursor-pointer items-center gap-2 text-xs text-muted-foreground", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("input", { type: "checkbox", checked: followMap, onChange: (e) => setFollowMap(e.target.checked), className: "accent-[var(--primary)]" }),
      "Search as I move the map"
    ] })
  ] });
  const emptyArea = /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "rounded-2xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground", children: followMap && places.length > 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
    "Nothing in this part of the map.",
    " ",
    /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { type: "button", onClick: () => setFollowMap(false), className: "font-semibold text-primary", children: [
      "Show all ",
      places.length
    ] })
  ] }) : "No places match these filters." });
  const rowProps = (id) => ({
    selected: selectedId === id,
    hovered: hoveredId === id,
    onSelect: () => setSelectedId(id),
    onHover: (on) => setHoveredId(on ? id : null),
    onDirections: () => startDirections(id)
  });
  const web = /* @__PURE__ */ jsxRuntimeExports.jsx(WebPageShell, { title: t("mapExplorer"), searchQuery: discover.query, onSearchChange: (query) => setDiscover({
    query
  }), children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-6 lg:grid-cols-5", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative lg:col-span-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "h-[560px] overflow-hidden rounded-2xl ring-1 ring-[var(--web-border)]", children: /* @__PURE__ */ jsxRuntimeExports.jsx(MapExplorer, { ...mapProps }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "pointer-events-none absolute inset-x-3 top-3 z-[500]", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "pointer-events-auto inline-flex max-w-full", children: typeChips }) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "lg:col-span-2", children: panel ? panel : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mb-3 flex flex-wrap gap-2", children: neighborhoods.slice(0, 6).map((n) => /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", onClick: () => setDiscover({
        neighborhood: discover.neighborhood === n.name ? null : n.name
      }), className: webPillClass(discover.neighborhood === n.name), children: n.name }, n.name)) }),
      listHeader,
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { ref: listRef, className: "max-h-[470px] space-y-2 overflow-y-auto pr-1", children: listPlaces.length === 0 ? emptyArea : listPlaces.map(({
        p,
        dist
      }) => /* @__PURE__ */ jsxRuntimeExports.jsx(MapListRow, { place: p, distance: dist, ...rowProps(p.id) }, p.id)) })
    ] }) })
  ] }) });
  const mobile = /* @__PURE__ */ jsxRuntimeExports.jsxs(AppShell, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("header", { className: "px-5 pt-6", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(MapPin, { className: "h-5 w-5 text-primary" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "font-display text-2xl font-bold", children: t("mapExplorer") })
      ] }),
      !destination && /* @__PURE__ */ jsxRuntimeExports.jsx("input", { value: discover.query, onChange: (e) => setDiscover({
        query: e.target.value
      }), placeholder: t("searchPlaceholder"), className: "mt-3 w-full rounded-xl bg-secondary px-4 py-2 text-sm outline-none" })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative mx-4 mt-3 h-[52vh] min-h-[320px] overflow-hidden rounded-2xl ring-1 ring-border", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(MapExplorer, { ...mapProps }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "pointer-events-none absolute inset-x-2 top-2 z-[500]", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "pointer-events-auto", children: typeChips }) })
    ] }),
    panel ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "px-4 pb-6 pt-4", children: panel }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "pb-6 pt-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "no-scrollbar flex gap-2 overflow-x-auto px-4", children: neighborhoods.map((n) => /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", onClick: () => setDiscover({
        neighborhood: discover.neighborhood === n.name ? null : n.name
      }), className: `shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${discover.neighborhood === n.name ? "bg-primary text-primary-foreground" : "bg-secondary"}`, children: n.name }, n.name)) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-3 px-4", children: listHeader }),
      listPlaces.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "px-4", children: emptyArea }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { ref: listRef, className: "no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2", children: listPlaces.map(({
        p,
        dist
      }) => /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-[78%] shrink-0 snap-center", children: /* @__PURE__ */ jsxRuntimeExports.jsx(MapListRow, { place: p, distance: dist, ...rowProps(p.id) }) }, p.id)) })
    ] })
  ] });
  return /* @__PURE__ */ jsxRuntimeExports.jsx(ResponsiveLayout, { web, mobile });
}
function MapListRow({
  place: p,
  distance,
  selected,
  hovered,
  onSelect,
  onHover,
  onDirections
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("article", { "data-place": p.id, onMouseEnter: () => onHover(true), onMouseLeave: () => onHover(false), className: `flex gap-3 rounded-2xl bg-card p-2.5 ring-1 transition ${selected ? "ring-2 ring-primary" : hovered ? "ring-primary/50 shadow-md" : "ring-border"}`, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { type: "button", onClick: onSelect, className: "flex min-w-0 flex-1 items-center gap-3 text-left", "aria-pressed": selected, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("img", { src: p.image, alt: "", loading: "lazy", className: "h-16 w-16 shrink-0 rounded-xl object-cover" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 flex-1", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "flex items-center gap-1.5 truncate text-sm font-semibold", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: `h-2 w-2 shrink-0 rounded-full ${TYPE_DOT[p.type]}` }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "truncate", children: p.name })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "mt-0.5 flex items-center gap-1 text-xs text-muted-foreground", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Star, { className: "h-3 w-3 fill-current text-amber-500" }),
          ratingText(p),
          " · ",
          placePriceLabel(p),
          " · ",
          formatDistance(distance)
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: `mt-0.5 text-xs font-semibold ${p.type === "event" ? "text-[#0f766e]" : p.isOpen ? "text-success" : "text-destructive"}`, children: p.type === "event" ? p.eventDate ?? "Event" : p.isOpen ? "Open now" : "Closed" })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex shrink-0 flex-col justify-center gap-1.5", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", onClick: onDirections, "aria-label": `Directions to ${p.name}`, title: "Directions", className: "flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Navigation, { className: "h-4 w-4" }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/places/$id", params: {
        id: p.id
      }, "aria-label": `Details for ${p.name}`, title: "Details", className: "flex h-8 w-8 items-center justify-center rounded-lg bg-secondary", children: /* @__PURE__ */ jsxRuntimeExports.jsx(ExternalLink, { className: "h-4 w-4" }) })
    ] })
  ] });
}
function useDirections(destination, mode, position, isRealPosition) {
  const [origin, setOrigin] = reactExports.useState(position);
  const [route, setRoute] = reactExports.useState(null);
  const [loading, setLoading] = reactExports.useState(false);
  const [error, setError] = reactExports.useState(null);
  const [attempt, setAttempt] = reactExports.useState(0);
  const arrivedFor = reactExports.useRef(null);
  reactExports.useEffect(() => {
    if (haversine(origin, position) > REROUTE_METERS) setOrigin(position);
  }, [origin, position]);
  const destKey = destination?.id;
  reactExports.useEffect(() => {
    if (!destination) {
      setRoute(null);
      setError(null);
      return;
    }
    const ctrl = new AbortController();
    setLoading(true);
    setError(null);
    fetchRoute(origin, [destination.lat, destination.lng], mode, destination.name, ctrl.signal).then((r) => setRoute(r)).catch((e) => {
      if (ctrl.signal.aborted) return;
      setRoute(null);
      setError(e instanceof Error ? e.message : "Couldn't load directions");
    }).finally(() => {
      if (!ctrl.signal.aborted) setLoading(false);
    });
    return () => ctrl.abort();
  }, [destKey, mode, origin, attempt]);
  const target = destination ? [destination.lat, destination.lng] : null;
  const straightLine = target ? haversine(position, target) : null;
  const arrived = isRealPosition && straightLine !== null && straightLine < ARRIVED_METERS;
  reactExports.useEffect(() => {
    if (arrived && destination && arrivedFor.current !== destination.id) {
      arrivedFor.current = destination.id;
      toast.success(`You've arrived at ${destination.name}`);
    }
    if (!destination) arrivedFor.current = null;
  }, [arrived, destination]);
  const nextStep = reactExports.useMemo(() => {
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
  const remaining = route ? route.steps.slice(nextStep).reduce((sum, s) => sum + s.distance, 0) + (route.steps[nextStep] ? haversine(position, route.steps[nextStep].location) : 0) : null;
  return {
    route,
    loading,
    error,
    remaining: remaining !== null ? Math.min(remaining, route?.distance ?? remaining) : null,
    nextStep,
    arrived,
    retry: () => setAttempt((n) => n + 1)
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
  onClose
}) {
  const stepList = reactExports.useRef(null);
  const {
    route,
    loading,
    error,
    nextStep,
    arrived
  } = nav;
  const eta = route && nav.remaining !== null && route.distance > 0 ? route.duration * nav.remaining / route.distance : route?.duration;
  reactExports.useEffect(() => {
    stepList.current?.querySelector(`[data-step="${nextStep}"]`)?.scrollIntoView({
      block: "nearest",
      behavior: "smooth"
    });
  }, [nextStep]);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-2xl bg-card p-4 ring-1 ring-border", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start gap-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("img", { src: destination.image, alt: "", className: "h-12 w-12 shrink-0 rounded-xl object-cover" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 flex-1", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs font-semibold uppercase tracking-wide text-primary", children: "Directions to" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "truncate font-semibold", children: destination.name }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "truncate text-xs text-muted-foreground", children: destination.neighborhood })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", onClick: onClose, "aria-label": "End directions", className: "flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary", children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "h-4 w-4" }) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-4 grid grid-cols-2 gap-2 rounded-xl bg-secondary p-1", children: [["foot", "Walk", Footprints], ["car", "Drive", Car]].map(([m, label, Icon]) => /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { type: "button", onClick: () => onModeChange(m), "aria-pressed": mode === m, className: `flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-sm font-semibold ${mode === m ? "bg-background shadow-sm" : "text-muted-foreground"}`, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { className: "h-4 w-4" }),
      label
    ] }, m)) }),
    !isRealPosition && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-3 rounded-xl bg-warning/15 p-3 text-xs", children: [
      geoStatus === "locating" ? "Finding your location…" : geoStatus === "denied" ? "Location access is blocked, so directions start from Bole. Allow location in your browser to route from where you are." : "Your location isn't available, so directions start from Bole.",
      geoStatus !== "locating" && /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", onClick: onRetryLocation, className: "ml-1 font-semibold underline", children: "Try again" })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-4", children: arrived ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-lg font-bold text-primary", children: "You've arrived" }) : loading && !route ? /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "flex items-center gap-2 text-sm text-muted-foreground", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "h-4 w-4 animate-spin" }),
      " Finding the best route…"
    ] }) : error ? /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-sm text-destructive", children: [
      error,
      ".",
      " ",
      /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", onClick: nav.retry, className: "font-semibold underline", children: "Retry" })
    ] }) : route ? /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "flex items-baseline gap-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-2xl font-bold", children: formatDuration(eta ?? route.duration) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-sm text-muted-foreground", children: formatDistance(nav.remaining ?? route.distance) }),
      loading && /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "h-3.5 w-3.5 animate-spin text-muted-foreground" })
    ] }) : null }),
    route && !arrived && /* @__PURE__ */ jsxRuntimeExports.jsx("ol", { ref: stepList, className: "mt-3 max-h-64 space-y-1 overflow-y-auto", children: route.steps.map((s, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { "data-step": i, className: `flex items-start justify-between gap-3 rounded-lg px-3 py-2 text-sm ${i === nextStep ? "bg-primary/10 font-semibold" : i < nextStep ? "opacity-50" : ""}`, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: s.instruction }),
      s.distance > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "shrink-0 text-xs text-muted-foreground", children: formatDistance(s.distance) })
    ] }, i)) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("a", { href: externalDirectionsUrl([destination.lat, destination.lng], mode, from), target: "_blank", rel: "noreferrer", className: "mt-4 flex items-center justify-center gap-1.5 rounded-xl bg-secondary py-2 text-sm font-semibold", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(ExternalLink, { className: "h-4 w-4" }),
      "Open in Google Maps"
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-2 text-center text-[10px] text-muted-foreground", children: "Routes © OpenStreetMap contributors, via FOSSGIS OSRM" })
  ] });
}
export {
  MapPage as component
};
