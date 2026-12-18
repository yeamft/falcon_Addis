import { Armchair, Check, Lightbulb, Sparkles, UtensilsCrossed, Wrench, X } from "lucide-react";
import type { Destination } from "@/lib/mock-data";
import { menuByCategory, type PlaceDetails } from "@/lib/place-details";

type Variant = "web" | "mobile";

/**
 * Hand-written details for a place: menu, services, seating, vibe and tips. Each section
 * appears only when it has content; the caller hides the whole block when there's none.
 */
export function PlaceDetailExtras({
  place,
  details,
  variant,
}: {
  place: Destination;
  details: PlaceDetails;
  variant: Variant;
}) {
  const web = variant === "web";
  const card = web ? "web-card p-6" : "rounded-2xl bg-card p-4 ring-1 ring-border";
  const title = web
    ? "web-section-title flex items-center gap-2"
    : "flex items-center gap-2 font-display text-base font-bold";
  const muted = web ? "text-[var(--web-muted)]" : "text-muted-foreground";
  const strong = web ? "text-[var(--web-brown-dark)]" : "text-foreground";
  const menuGroups = Object.entries(menuByCategory(details.menu));
  const menuTitle =
    place.type === "event"
      ? "Tickets & extras"
      : place.type === "museum"
        ? "Entry & extras"
        : "Menu";
  const vibeRows = details.vibe
    ? ([
        ["Crowd", details.vibe.crowd],
        ["Noise", details.vibe.noise],
        ["Atmosphere", details.vibe.atmosphere],
        ["Music", details.vibe.music],
      ].filter(([, v]) => v) as [string, string][])
    : [];
  const seatingRows = details.seating
    ? ([
        ["Indoor", details.seating.indoor],
        ["Outdoor", details.seating.outdoor],
        ["Capacity", details.seating.capacity],
        ["Reservations", details.seating.reservations],
        ["Wait time", details.seating.waitTime],
      ].filter(([, v]) => v) as [string, string][])
    : [];

  return (
    <div className={web ? "grid gap-5 md:grid-cols-2" : "space-y-4"}>
      {menuGroups.length > 0 && (
        <section className={`${card} ${web ? "md:col-span-2" : ""}`}>
          <h3 className={title}>
            <UtensilsCrossed className="h-5 w-5 text-[var(--web-brown)]" />
            {menuTitle}
          </h3>
          {details.menuNote && <p className={`mt-1 text-xs ${muted}`}>{details.menuNote}</p>}
          <div className={`mt-4 ${web ? "grid gap-x-10 gap-y-6 lg:grid-cols-2" : "space-y-5"}`}>
            {menuGroups.map(([category, items]) => (
              <div key={category}>
                <p className={`text-xs font-bold uppercase tracking-wider ${muted}`}>{category}</p>
                <ul
                  className={`mt-2 divide-y ${web ? "divide-[var(--web-border)]" : "divide-border"}`}
                >
                  {items.map((item) => (
                    <li key={item.name} className="flex items-start justify-between gap-4 py-2.5">
                      <div className="min-w-0">
                        <p className={`text-sm font-medium ${strong}`}>
                          {item.name}
                          {item.tags?.includes("signature") && <Tag tone="tan">Popular</Tag>}
                          {item.tags?.includes("fasting-friendly") && (
                            <Tag tone="olive">Fasting</Tag>
                          )}
                        </p>
                        {item.description && (
                          <p className={`mt-0.5 text-xs ${muted}`}>{item.description}</p>
                        )}
                      </div>
                      <span className={`shrink-0 text-sm font-semibold tabular-nums ${strong}`}>
                        {item.priceEtb.toLocaleString("en-US")} ETB
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className={`mt-4 text-xs ${muted}`}>
            Menu prices are from our last visit; confirm with staff.
          </p>
        </section>
      )}

      {details.services.length > 0 && (
        <section className={card}>
          <h3 className={title}>
            <Wrench className="h-5 w-5 text-[var(--web-olive)]" />
            Services
          </h3>
          <ul className="mt-4 space-y-3">
            {details.services.map((svc) => (
              <li key={svc.name} className="flex gap-3 text-sm">
                {svc.available ? (
                  <Check
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--web-olive)]"
                    aria-label="Available"
                  />
                ) : (
                  <X
                    className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground/60"
                    aria-label="Not available"
                  />
                )}
                <div className="min-w-0">
                  <p className={`font-medium ${svc.available ? strong : muted}`}>{svc.name}</p>
                  <p className={`text-xs ${muted}`}>{svc.detail}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {(vibeRows.length > 0 || seatingRows.length > 0 || details.dressCode) && (
        <section className={card}>
          <h3 className={title}>
            {vibeRows.length > 0 ? (
              <Sparkles className="h-5 w-5 text-[var(--web-olive)]" />
            ) : (
              <Armchair className="h-5 w-5 text-[var(--web-tan)]" />
            )}
            Atmosphere & seating
          </h3>
          {details.seating?.summary && (
            <p className={`mt-2 text-sm ${strong}`}>{details.seating.summary}</p>
          )}
          <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
            {[
              ...vibeRows,
              ...seatingRows,
              ...(details.dressCode ? [["Dress code", details.dressCode]] : []),
            ].map(([k, v]) => (
              <div key={k} className="contents">
                <dt className={`font-medium ${muted}`}>{k}</dt>
                <dd className={strong}>{v}</dd>
              </div>
            ))}
          </dl>
          {details.vibe?.bestFor && details.vibe.bestFor.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {details.vibe.bestFor.map((tag) => (
                <span
                  key={tag}
                  className={
                    web
                      ? "web-pill !py-1 !text-xs"
                      : "rounded-full bg-secondary px-3 py-1 text-xs font-medium"
                  }
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </section>
      )}

      {details.goodToKnow.length > 0 && (
        <section className={card}>
          <h3 className={title}>
            <Lightbulb className="h-5 w-5 text-[var(--web-tan)]" />
            Good to know
          </h3>
          <ul className={`mt-3 list-disc space-y-2 pl-5 text-sm ${muted}`}>
            {details.goodToKnow.map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function Tag({ tone, children }: { tone: "tan" | "olive"; children: React.ReactNode }) {
  return (
    <span
      className={`ml-2 rounded px-1.5 py-0.5 align-middle text-[10px] font-bold uppercase ${
        tone === "tan"
          ? "bg-[var(--web-tan)]/20 text-[var(--web-tan)]"
          : "bg-[var(--web-olive)]/15 text-[var(--web-olive)]"
      }`}
    >
      {children}
    </span>
  );
}
