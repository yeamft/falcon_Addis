import { useCallback, useEffect, useRef, useState } from "react";
import type { LatLng } from "@/lib/routing";

/** Bole, Addis Ababa — used until (or unless) the browser grants a real fix. */
export const DEFAULT_POSITION: LatLng = [8.995, 38.79];

export type GeoStatus = "idle" | "locating" | "live" | "denied" | "unavailable";

export function useGeolocation() {
  const [position, setPosition] = useState<LatLng | null>(null);
  const [accuracy, setAccuracy] = useState<number | null>(null);
  const [status, setStatus] = useState<GeoStatus>("idle");
  const watchId = useRef<number | null>(null);

  const stop = useCallback(() => {
    if (watchId.current !== null && typeof navigator !== "undefined") {
      navigator.geolocation.clearWatch(watchId.current);
    }
    watchId.current = null;
  }, []);

  const start = useCallback(() => {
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
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 15000 },
    );
  }, [stop]);

  useEffect(() => {
    start();
    return stop;
  }, [start, stop]);

  return {
    /** Real position when available, otherwise the default. */
    position: position ?? DEFAULT_POSITION,
    isReal: position !== null,
    accuracy,
    status,
    retry: start,
  };
}
