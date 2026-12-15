/**
 * Street routing via the public OSRM servers run by FOSSGIS (OpenStreetMap data).
 * No API key needed. Coordinates are sent to routing.openstreetmap.de.
 */

export type TravelMode = "foot" | "car";

export type LatLng = [number, number];

export interface RouteStep {
  instruction: string;
  distance: number; // meters
  location: LatLng;
}

export interface Route {
  coordinates: LatLng[];
  distance: number; // meters
  duration: number; // seconds
  steps: RouteStep[];
}

const PROFILE_URL: Record<TravelMode, string> = {
  foot: "https://routing.openstreetmap.de/routed-foot/route/v1/foot",
  car: "https://routing.openstreetmap.de/routed-car/route/v1/driving",
};

interface OsrmManeuver {
  type: string;
  modifier?: string;
  location: [number, number];
  exit?: number;
}

interface OsrmStep {
  name: string;
  distance: number;
  maneuver: OsrmManeuver;
}

interface OsrmResponse {
  code: string;
  message?: string;
  routes?: {
    distance: number;
    duration: number;
    geometry: { coordinates: [number, number][] };
    legs: { steps: OsrmStep[] }[];
  }[];
}

function describeStep(step: OsrmStep, destinationName: string): string {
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

export async function fetchRoute(
  from: LatLng,
  to: LatLng,
  mode: TravelMode,
  destinationName: string,
  signal?: AbortSignal,
): Promise<Route> {
  const coords = `${from[1]},${from[0]};${to[1]},${to[0]}`;
  const url = `${PROFILE_URL[mode]}/${coords}?overview=full&geometries=geojson&steps=true`;
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`Routing service error (${res.status})`);
  const data = (await res.json()) as OsrmResponse;
  const route = data.routes?.[0];
  if (data.code !== "Ok" || !route) throw new Error(data.message || "No route found");

  return {
    coordinates: route.geometry.coordinates.map(([lng, lat]) => [lat, lng] as LatLng),
    distance: route.distance,
    duration: route.duration,
    steps: route.legs.flatMap((leg) =>
      leg.steps.map((s) => ({
        instruction: describeStep(s, destinationName),
        distance: s.distance,
        location: [s.maneuver.location[1], s.maneuver.location[0]] as LatLng,
      })),
    ),
  };
}

/** Great-circle distance in meters. */
export function haversine(a: LatLng, b: LatLng): number {
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b[0] - a[0]);
  const dLng = toRad(b[1] - a[1]);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a[0])) * Math.cos(toRad(b[0])) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function formatDistance(m: number): string {
  return m < 1000 ? `${Math.round(m / 10) * 10} m` : `${(m / 1000).toFixed(1)} km`;
}

export function formatDuration(s: number): string {
  const min = Math.max(1, Math.round(s / 60));
  if (min < 60) return `${min} min`;
  return `${Math.floor(min / 60)} h ${min % 60} min`;
}

export function externalDirectionsUrl(to: LatLng, mode: TravelMode, from?: LatLng): string {
  const params = new URLSearchParams({
    api: "1",
    destination: `${to[0]},${to[1]}`,
    travelmode: mode === "foot" ? "walking" : "driving",
  });
  if (from) params.set("origin", `${from[0]},${from[1]}`);
  return `https://www.google.com/maps/dir/?${params}`;
}
