import { useEffect, useState } from "react";
import type { RouteStop } from "./TripRouteMapInner";

type Inner = typeof import("./TripRouteMapInner").TripRouteMapInner;

/** Leaflet needs the browser, so the map loads after the page renders. */
export function TripRouteMap({ stops, className }: { stops: RouteStop[]; className?: string }) {
  const [Map, setMap] = useState<Inner | null>(null);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    void import("./TripRouteMapInner").then((m) => setMap(() => m.TripRouteMapInner));
    const root = document.documentElement;
    const read = () => setDark(root.classList.contains("dark"));
    read();
    const observer = new MutationObserver(read);
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  return (
    <div className={className}>
      {Map ? (
        <Map stops={stops} dark={dark} />
      ) : (
        <div className="h-full w-full animate-pulse bg-secondary" />
      )}
    </div>
  );
}
