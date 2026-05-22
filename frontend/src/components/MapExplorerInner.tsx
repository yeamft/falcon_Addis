import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from "react-leaflet";
import L from "leaflet";
import { useEffect } from "react";
import { Link } from "@tanstack/react-router";
import { useAppStore } from "@/hooks/use-app-store";
import { ACCENT_THEME_HEX } from "@/lib/accent-palette";
import type { Destination } from "@/lib/mock-data";
import "leaflet/dist/leaflet.css";

const icon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

function FlyTo({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo([lat, lng], 14, { duration: 0.8 });
  }, [lat, lng, map]);
  return null;
}

export function MapExplorerInner({
  places,
  center,
  userLat,
  userLng,
  radiusKm,
  selectedId,
}: {
  places: Destination[];
  center: [number, number];
  userLat?: number;
  userLng?: number;
  radiusKm?: number;
  selectedId?: string;
}) {
  const { accentPalette } = useAppStore();
  const mapAccent = ACCENT_THEME_HEX[accentPalette];
  const selected = places.find((p) => p.id === selectedId);

  return (
    <MapContainer
      center={center}
      zoom={13}
      className="h-full w-full rounded-2xl"
      scrollWheelZoom
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {selected && <FlyTo lat={selected.lat} lng={selected.lng} />}
      {userLat && userLng && (
        <>
          <Marker position={[userLat, userLng]} icon={icon}>
            <Popup>You are here</Popup>
          </Marker>
          {radiusKm && (
            <Circle center={[userLat, userLng]} radius={radiusKm * 1000} pathOptions={{ color: mapAccent }} />
          )}
        </>
      )}
      {places.map((p) => (
        <Marker key={p.id} position={[p.lat, p.lng]} icon={icon}>
          <Popup>
            <p className="font-semibold">{p.name}</p>
            <p className="text-xs">{p.neighborhood}</p>
            <Link to="/places/$id" params={{ id: p.id }} className="text-xs text-primary">
              View →
            </Link>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
