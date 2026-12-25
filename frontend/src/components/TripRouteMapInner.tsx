import { useEffect } from "react";
import { MapContainer, Marker, Polyline, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useAppStore } from "@/hooks/use-app-store";
import { ACCENT_THEME_HEX } from "@/lib/accent-palette";

export interface RouteStop {
  id: string;
  name: string;
  lat: number;
  lng: number;
}

const ESRI = "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas";
const TILES = {
  light: {
    url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  },
  dark: {
    url: `${ESRI}/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}`,
    attribution: "Tiles &copy; Esri, &copy; OpenStreetMap contributors",
  },
};

/** Addis Ababa, for an empty trip. */
const CITY_CENTER: [number, number] = [9.0108, 38.7613];

const pin = (n: number) =>
  L.divIcon({
    className: "",
    html: `<span style="display:grid;place-items:center;width:28px;height:28px;border-radius:9999px;background:var(--primary);color:var(--primary-foreground);border:2px solid #fff;font:700 13px/1 system-ui,sans-serif;box-shadow:0 1px 4px rgb(0 0 0/.35)">${n}</span>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  });

function FitToStops({ stops }: { stops: RouteStop[] }) {
  const map = useMap();
  // Refit only when the stops change, so a user's own panning isn't undone on every render.
  const key = stops.map((s) => s.id).join("|");
  useEffect(() => {
    if (stops.length === 0) map.setView(CITY_CENTER, 12);
    else if (stops.length === 1) map.setView([stops[0].lat, stops[0].lng], 15);
    else map.fitBounds(L.latLngBounds(stops.map((s) => [s.lat, s.lng])), { padding: [28, 28] });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, key]);
  return null;
}

export function TripRouteMapInner({ stops, dark }: { stops: RouteStop[]; dark: boolean }) {
  const tiles = dark ? TILES.dark : TILES.light;
  // SVG attributes can't read CSS variables, so the line takes the accent's hex.
  const accent = ACCENT_THEME_HEX[useAppStore().accentPalette];
  return (
    <MapContainer
      center={CITY_CENTER}
      zoom={12}
      scrollWheelZoom={false}
      zoomControl={false}
      className="h-full w-full"
    >
      <TileLayer
        key={tiles.url}
        url={tiles.url}
        attribution={tiles.attribution}
        maxNativeZoom={16}
      />
      {stops.length > 1 && (
        <Polyline
          positions={stops.map((s) => [s.lat, s.lng])}
          pathOptions={{ color: accent, weight: 4, opacity: 0.9 }}
        />
      )}
      {stops.map((s, i) => (
        <Marker key={s.id} position={[s.lat, s.lng]} icon={pin(i + 1)} title={s.name} />
      ))}
      <FitToStops stops={stops} />
    </MapContainer>
  );
}
