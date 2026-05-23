import { Link } from "@tanstack/react-router";
import { Bookmark, MapPin, ShieldCheck, Star } from "lucide-react";
import type { Destination } from "@/lib/mock-data";
import { useAppStore } from "@/hooks/use-app-store";

const PRICE = ["$", "$$", "$$$", "$$$$"] as const;

export function WebPlaceCard({ place }: { place: Destination }) {
  const { savedPlaceIds, toggleSave } = useAppStore();
  const saved = savedPlaceIds.includes(place.id);
  const href = place.type === "event" ? "/places/$id" : "/places/$id";

  return (
    <article className="web-place-card group overflow-hidden">
      <Link to={href} params={{ id: place.id }} className="block">
        <div className="relative aspect-[4/3] overflow-hidden bg-[var(--web-border)]">
          <img
            src={place.image}
            alt=""
            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
            loading="lazy"
          />
          {place.scoutVerified && (
            <span className="web-badge web-badge-olive absolute left-3 top-3 shadow-sm">
              <ShieldCheck className="h-3 w-3" />
              Verified
            </span>
          )}
          <span
            className={`absolute right-3 top-3 rounded-md px-2 py-1 text-xs font-bold shadow-sm ${
              place.isOpen ? "bg-[var(--web-olive)] text-white" : "bg-[var(--web-brown-dark)]/80 text-white"
            }`}
          >
            {place.isOpen ? "Open" : "Closed"}
          </span>
        </div>
        <div className="p-4">
          <p className="web-eyebrow !text-[10px]">
            {place.cuisine ?? place.type} · {place.neighborhood}
          </p>
          <h3 className="mt-1 line-clamp-1 font-display text-base font-bold text-[var(--web-brown-dark)] group-hover:text-[var(--web-olive)]">
            {place.name}
          </h3>
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--web-muted)]">{place.tagline}</p>
          <div className="mt-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              <Star className="h-3.5 w-3.5 fill-[var(--web-tan)] text-[var(--web-tan)]" />
              <span className="text-sm font-bold text-[var(--web-brown-dark)]">{place.rating}</span>
              <span className="text-xs text-[var(--web-muted)]">({place.reviewCount})</span>
            </div>
            <span className="text-xs font-semibold text-[var(--web-brown)]">{PRICE[place.priceLevel - 1]}</span>
          </div>
          {place.type === "event" && place.eventDate && (
            <p className="mt-2 text-xs font-semibold text-[var(--web-tan)]">{place.eventDate}</p>
          )}
        </div>
      </Link>
      <div className="flex items-center justify-between border-t border-[var(--web-border)] px-4 py-3">
        <span className="flex items-center gap-1 text-xs text-[var(--web-muted)]">
          <MapPin className="h-3.5 w-3.5" />
          {place.neighborhood}
        </span>
        <button
          type="button"
          onClick={() => toggleSave(place.id)}
          className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition ${
            saved
              ? "bg-[var(--web-olive-muted)] text-[var(--web-olive)]"
              : "text-[var(--web-muted)] hover:bg-[var(--web-bg)] hover:text-[var(--web-brown-dark)]"
          }`}
        >
          <Bookmark className={`h-3.5 w-3.5 ${saved ? "fill-current" : ""}`} />
          {saved ? "Saved" : "Save"}
        </button>
      </div>
    </article>
  );
}
