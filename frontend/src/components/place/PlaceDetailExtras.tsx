import {
  Armchair,
  Banknote,
  Check,
  Clock,
  Music,
  Sparkles,
  Users,
  UtensilsCrossed,
  Volume2,
  Wrench,
  X,
} from "lucide-react";
import type { Destination } from "@/lib/mock-data";
import { buildPlaceDetails, menuByCategory } from "@/lib/place-details";
import type { EnrichedDestination } from "@/lib/enrich-place";

type Variant = "web" | "mobile";

const cardWeb = "web-card p-6";
const cardMobile = "rounded-2xl bg-card p-4 ring-1 ring-border";

export function PlaceDetailExtras({
  place,
  enriched,
  variant = "web",
  layout = "stack",
}: {
  place: Destination;
  enriched?: EnrichedDestination;
  variant?: Variant;
  /** Web only: two-column dashboard grid */
  layout?: "stack" | "grid";
}) {
  const details = buildPlaceDetails(place);
  const menuGroups = menuByCategory(details.menu);
  const card = variant === "web" ? cardWeb : cardMobile;
  const titleClass = variant === "web" ? "web-section-title flex items-center gap-2" : "flex items-center gap-2 font-display text-base font-bold";
  const mutedClass = variant === "web" ? "text-[var(--web-muted)]" : "text-muted-foreground";
  const textClass = variant === "web" ? "text-[var(--web-brown-dark)]" : "text-foreground";

  const isVenue = place.type === "restaurant" || place.type === "cafe";
  const menuTitle =
    place.type === "event" ? "Tickets & pricing" : place.tags.includes("museum") ? "Entry & fees" : "Menu & prices";

  const wrapClass =
    variant === "web" && layout === "grid"
      ? "grid gap-5 md:grid-cols-2"
      : variant === "web"
        ? "space-y-5"
        : "mt-6 space-y-5";

  const spanFull = variant === "web" && layout === "grid" ? "md:col-span-2" : "";

  return (
    <div className={wrapClass}>
      {/* Pricing snapshot */}
      <section className={card}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className={titleClass}>
              <Banknote className="h-5 w-5 text-[var(--web-tan)]" />
              Pricing
            </h2>
            <p className={`mt-1 text-sm ${mutedClass}`}>{details.priceLevelLabel}</p>
          </div>
          <div className="text-right">
            <p className={`text-2xl font-bold ${textClass}`}>{details.priceRangeLabel}</p>
            {details.avgSpendPerPerson && (
              <p className={`text-xs ${mutedClass}`}>~ETB {details.avgSpendPerPerson} typical spend</p>
            )}
          </div>
        </div>
        {enriched && (
          <p className={`mt-3 text-xs ${mutedClass}`}>
            Pay with {enriched.paymentMethods.join(", ")}
            {enriched.cashOnly ? " · Cash preferred" : ""}
          </p>
        )}
      </section>

      {/* Vibe check */}
      <section className={card}>
        <h2 className={titleClass}>
          <Sparkles className="h-5 w-5 text-[var(--web-olive)]" />
          Vibe check
        </h2>
        <div className={`mt-4 grid gap-3 ${variant === "web" ? "sm:grid-cols-2" : ""}`}>
          <VibeRow icon={<Users className="h-4 w-4" />} label="Crowd" value={details.vibe.crowd} variant={variant} />
          <VibeRow icon={<Volume2 className="h-4 w-4" />} label="Noise" value={details.vibe.noise} variant={variant} />
          <VibeRow
            icon={<Sparkles className="h-4 w-4" />}
            label="Atmosphere"
            value={details.vibe.atmosphere}
            variant={variant}
          />
          {details.vibe.music && (
            <VibeRow icon={<Music className="h-4 w-4" />} label="Music" value={details.vibe.music} variant={variant} />
          )}
        </div>
        <div className="mt-4">
          <p className={`text-xs font-semibold uppercase tracking-wide ${mutedClass}`}>Best for</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {details.vibe.bestFor.map((tag) => (
              <span
                key={tag}
                className={
                  variant === "web"
                    ? "web-pill !py-1 !text-xs"
                    : "rounded-full bg-secondary px-3 py-1 text-xs font-medium"
                }
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
        {details.dressCode && (
          <p className={`mt-3 text-sm ${mutedClass}`}>
            <span className="font-semibold text-inherit">Dress code:</span> {details.dressCode}
          </p>
        )}
      </section>

      {/* Seating */}
      <section className={card}>
        <h2 className={titleClass}>
          <Armchair className="h-5 w-5 text-[var(--web-tan)]" />
          Seating & waits
        </h2>
        <p className={`mt-2 text-sm ${textClass}`}>{details.seating.summary}</p>
        <ul className={`mt-4 space-y-2 text-sm ${mutedClass}`}>
          <li>
            <span className="font-semibold text-inherit">Indoor:</span> {details.seating.indoor}
          </li>
          {details.seating.outdoor && (
            <li>
              <span className="font-semibold text-inherit">Outdoor:</span> {details.seating.outdoor}
            </li>
          )}
          <li>
            <span className="font-semibold text-inherit">Capacity:</span> {details.seating.capacity}
          </li>
          <li>
            <span className="font-semibold text-inherit">Reservations:</span> {details.seating.reservations}
          </li>
          <li className="flex items-start gap-2">
            <Clock className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              <span className="font-semibold text-inherit">Wait time:</span> {details.seating.waitTime}
            </span>
          </li>
        </ul>
      </section>

      {/* Services */}
      <section className={card}>
        <h2 className={titleClass}>
          <Wrench className="h-5 w-5 text-[var(--web-olive)]" />
          Services & offerings
        </h2>
        <ul className={`mt-4 space-y-3 ${variant === "web" ? "sm:grid sm:grid-cols-2 sm:gap-4 sm:space-y-0" : ""}`}>
          {details.services.map((svc) => (
            <li key={svc.name} className="flex gap-3 text-sm">
              <span className="mt-0.5 shrink-0" aria-hidden>
                {svc.available ? (
                  <Check className="h-4 w-4 text-[var(--web-olive)]" />
                ) : (
                  <X className="h-4 w-4 text-muted-foreground/60" />
                )}
              </span>
              <div className="min-w-0">
                <p className={`font-semibold ${svc.available ? textClass : mutedClass}`}>{svc.name}</p>
                <p className={`text-xs ${mutedClass}`}>{svc.detail}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Menu */}
      <section className={`${card} ${spanFull}`}>
        <h2 className={titleClass}>
          <UtensilsCrossed className="h-5 w-5 text-[var(--web-brown)]" />
          {menuTitle}
        </h2>
        {details.menuNote && <p className={`mt-2 text-xs ${mutedClass}`}>{details.menuNote}</p>}
        <div
          className={`mt-4 ${variant === "web" && layout === "grid" ? "grid gap-6 lg:grid-cols-2" : "space-y-5"}`}
        >
          {Object.entries(menuGroups).map(([category, items]) => (
            <div key={category}>
              <p className={`text-xs font-bold uppercase tracking-wider ${mutedClass}`}>{category}</p>
              <ul
                className={`mt-2 divide-y border-t ${
                  variant === "web"
                    ? "divide-[var(--web-border)] border-[var(--web-border)]"
                    : "divide-border border-border"
                }`}
              >
                {items.map((item) => (
                  <li
                    key={`${category}-${item.name}`}
                    className="flex items-start justify-between gap-4 py-3"
                  >
                    <div className="min-w-0">
                      <p className={`text-sm font-semibold ${textClass}`}>
                        {item.name}
                        {item.tags?.includes("signature") && (
                          <span className="ml-2 rounded bg-[var(--web-tan)]/20 px-1.5 py-0.5 text-[10px] font-bold uppercase text-[var(--web-tan)]">
                            Popular
                          </span>
                        )}
                        {item.tags?.includes("fasting-friendly") && (
                          <span className="ml-2 rounded bg-[var(--web-olive)]/15 px-1.5 py-0.5 text-[10px] font-bold uppercase text-[var(--web-olive)]">
                            Fasting
                          </span>
                        )}
                      </p>
                      {item.description && (
                        <p className={`mt-0.5 text-xs ${mutedClass}`}>{item.description}</p>
                      )}
                    </div>
                    <span className={`shrink-0 text-sm font-bold ${textClass}`}>{item.priceEtb} ETB</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        {isVenue && (
          <p className={`mt-4 text-xs ${mutedClass}`}>
            Prices are scout estimates — confirm with staff. Service charge may apply at upscale venues.
          </p>
        )}
      </section>

      {/* Amenities & practical */}
      <section className={`${card} ${spanFull}`}>
        <h2 className={titleClass}>Good to know</h2>
        <ul className={`mt-3 space-y-3 ${variant === "web" ? "sm:grid sm:grid-cols-2 sm:gap-4 sm:space-y-0" : ""}`}>
          {details.amenities.map((a) => (
            <li key={a.label} className={`text-sm ${mutedClass}`}>
              <span className={`font-semibold ${textClass}`}>{a.label}:</span> {a.detail}
            </li>
          ))}
        </ul>
        <ul className={`mt-4 list-disc space-y-2 pl-5 text-sm ${mutedClass}`}>
          {details.goodToKnow.map((tip) => (
            <li key={tip}>{tip}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function VibeRow({
  icon,
  label,
  value,
  variant,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  variant: Variant;
}) {
  const muted = variant === "web" ? "text-[var(--web-muted)]" : "text-muted-foreground";
  const text = variant === "web" ? "text-[var(--web-brown-dark)]" : "text-foreground";
  return (
    <div
      className={`rounded-lg p-3 ${variant === "web" ? "border border-[var(--web-border)] bg-[var(--web-bg)]" : "bg-secondary/50"}`}
    >
      <p className={`flex items-center gap-2 text-xs font-semibold uppercase tracking-wide ${muted}`}>
        {icon}
        {label}
      </p>
      <p className={`mt-1 text-sm ${text}`}>{value}</p>
    </div>
  );
}
