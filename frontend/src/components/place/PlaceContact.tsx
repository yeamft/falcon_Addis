import { BadgeCheck, Globe, MapPin, Phone } from "lucide-react";
import type { Destination } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

const SOURCE_LABEL: Record<string, { name: string; href: string }> = {
  overture: { name: "Overture Maps Foundation", href: "https://overturemaps.org" },
};

/** "facebook.com/…" or "example.com" from a full link. */
function linkLabel(url: string) {
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\./, "");
    return host.endsWith("facebook.com") || host.endsWith("instagram.com")
      ? host
      : host + (u.pathname.length > 1 ? "/…" : "");
  } catch {
    return url;
  }
}

/**
 * Phone, website and address of a place, and where its details came from when it was
 * imported from an open dataset. Renders nothing when there's nothing to show.
 */
export function PlaceContact({
  place,
  variant,
  extraPhones = [],
}: {
  place: Destination;
  variant: "web" | "mobile";
  /** More numbers for the same place, shown under the main one. */
  extraPhones?: string[];
}) {
  const source = place.source ? SOURCE_LABEL[place.source] : undefined;
  if (!place.phone && !place.website && !place.address && !source) return null;
  const web = variant === "web";
  const row = cn(
    "flex items-start gap-3",
    web ? "text-[15px] text-[var(--web-brown-dark)]" : "text-sm",
  );
  const icon = cn("mt-0.5 h-4 w-4 shrink-0", web ? "text-[var(--web-tan)]" : "text-primary");
  const link = cn(
    "break-all underline-offset-2 hover:underline",
    web ? "text-[var(--web-tan)]" : "text-primary",
  );

  return (
    <div className="space-y-3">
      {place.phone && (
        <p className={row}>
          <Phone className={icon} />
          <a href={`tel:${place.phone.replace(/[^\d+]/g, "")}`} className={link}>
            {place.phone}
          </a>
          {place.phoneVerifiedAt && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#e7f2ee] px-2 py-0.5 text-xs font-medium text-[#2f7d62]">
              <BadgeCheck className="h-3.5 w-3.5" /> Verified
            </span>
          )}
        </p>
      )}
      {extraPhones.map((phone) => (
        <p key={phone} className={row}>
          <Phone className={icon} />
          <a href={`tel:${phone.replace(/[^\d+]/g, "")}`} className={link}>
            {phone}
          </a>
        </p>
      ))}
      {place.website && (
        <p className={row}>
          <Globe className={icon} />
          <a href={place.website} target="_blank" rel="noopener noreferrer" className={link}>
            {linkLabel(place.website)}
          </a>
        </p>
      )}
      {place.address && (
        <p className={row}>
          <MapPin className={icon} />
          <span>{place.address}</span>
        </p>
      )}
      {source && (
        <p className={cn("text-xs", web ? "text-[var(--web-muted)]" : "text-muted-foreground")}>
          Listing details from{" "}
          <a href={source.href} target="_blank" rel="noopener noreferrer" className="underline">
            {source.name}
          </a>
          {place.sourceLicense ? ` (${place.sourceLicense})` : ""}.
        </p>
      )}
    </div>
  );
}
