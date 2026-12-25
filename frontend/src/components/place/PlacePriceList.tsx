import { useState } from "react";
import { BadgeCheck, Banknote, ChevronDown, Info } from "lucide-react";
import type { PlacePrice } from "@/lib/api-client";
import type { Destination } from "@/lib/mock-data";
import {
  PRICE_TRUST_LABEL,
  audienceLabel,
  formatPrice,
  isMenuItem,
  placePriceLabel,
  priceTrust,
  type PriceTrust,
} from "@/lib/pricing";

type Variant = "web" | "mobile";

const TRUST_STYLE = {
  verified: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-400",
  owner_reported: "bg-sky-500/12 text-sky-700 dark:text-sky-400",
  unverified: "bg-muted text-muted-foreground",
  stale: "bg-amber-500/15 text-amber-700 dark:text-amber-400",
} as const;

/** Dishes shown on phones before "Show all"; a menu only a little longer is shown whole. */
const MENU_PREVIEW = 8;

/** Drops a reminder to editors that some imported notes carry; it isn't meant for visitors. */
const publicNote = (note: string | null | undefined) =>
  note?.replace(/\s*Confirm before publishing\.?/i, "").trim() || null;

/** The value every row has, or undefined when they differ. */
function shared<T>(values: T[]): T | undefined {
  return values.every((v) => v === values[0]) ? values[0] : undefined;
}

/**
 * Every listed price for the place: what it's for, who it applies to, the weekday and
 * weekend amounts, and how far it can be trusted. Without listed prices, shows the
 * estimate and says it is one.
 */
export function PlacePriceList({ place, variant }: { place: Destination; variant: Variant }) {
  const web = variant === "web";
  const muted = web ? "text-[var(--web-muted)]" : "text-muted-foreground";
  const strong = web ? "text-[var(--web-brown-dark)]" : "text-foreground";
  const divider = web ? "divide-[var(--web-border)]" : "divide-border";
  const prices = place.prices ?? [];
  const menu = prices.filter(isMenuItem);
  const required = prices.filter((p) => !p.isOptional && !isMenuItem(p));
  const extras = prices.filter((p) => p.isOptional);

  if (prices.length === 0) {
    const label = placePriceLabel(place);
    return (
      <div className={`flex items-start gap-3 ${muted}`}>
        <Info className="mt-0.5 h-4 w-4 shrink-0" />
        <p className="text-sm">
          {label === "Price not listed" ? (
            "This place hasn't listed its prices yet."
          ) : (
            <>
              No listed prices yet. Typical spend is about{" "}
              <span className={`font-semibold ${strong}`}>{label.replace(/^Est\. /, "")}</span>, an
              estimate from similar places.
            </>
          )}{" "}
          Know the real price? Use “Report a problem” below.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {required.length > 0 && (
        <PriceRows
          prices={required}
          variant={variant}
          muted={muted}
          strong={strong}
          divider={divider}
        />
      )}
      {menu.length > 0 && <Menu items={menu} web={web} muted={muted} strong={strong} />}
      {extras.length > 0 && (
        <div>
          <p className={`mb-1 text-xs font-semibold uppercase tracking-wide ${muted}`}>
            Optional extras
          </p>
          <PriceRows
            prices={extras}
            variant={variant}
            muted={muted}
            strong={strong}
            divider={divider}
          />
        </div>
      )}
      <p className={`flex items-center gap-1.5 text-xs ${muted}`}>
        <Banknote className="h-3.5 w-3.5 shrink-0" />
        Prices in Ethiopian birr. They change often; confirm at the venue.
      </p>
    </div>
  );
}

function TrustBadge({ trust, className = "" }: { trust: PriceTrust; className?: string }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${TRUST_STYLE[trust]} ${className}`}
    >
      {trust === "verified" && <BadgeCheck className="h-3 w-3" />}
      {PRICE_TRUST_LABEL[trust]}
    </span>
  );
}

/**
 * Dishes and drinks, one line each. A note or trust level that applies to the whole menu is
 * said once at the top; only the exceptions are repeated next to a dish.
 */
function Menu({
  items,
  web,
  muted,
  strong,
}: {
  items: PlacePrice[];
  web: boolean;
  muted: string;
  strong: string;
}) {
  const [showAll, setShowAll] = useState(false);
  const note = shared(items.map((p) => publicNote(p.notes)));
  const trust = shared(items.map(priceTrust));
  const short = !web && !showAll && items.length > MENU_PREVIEW + 2;
  const shown = short ? items.slice(0, MENU_PREVIEW) : items;
  const line = web ? "border-[var(--web-border)]" : "border-border";

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <p className={`text-xs font-semibold ${muted}`}>
          {items.length} {items.length === 1 ? "item" : "items"}
        </p>
        {trust && <TrustBadge trust={trust} />}
      </div>
      {note && <p className={`mt-1.5 text-xs ${muted}`}>{note}</p>}
      <ul className={`mt-3 border-t ${line} ${web ? "xl:grid xl:grid-cols-2 xl:gap-x-10" : ""}`}>
        {shown.map((p) => {
          const audience = audienceLabel(p.audience);
          const from = / \(from\)$/.test(p.label);
          const own = note === undefined ? publicNote(p.notes) : null;
          return (
            <li
              key={p.id}
              className={`flex items-baseline justify-between gap-4 border-b py-3 ${line}`}
            >
              <div className="min-w-0">
                <p className={`text-[15px] leading-snug font-medium break-words ${strong}`}>
                  {from ? p.label.replace(/ \(from\)$/, "") : p.label}
                  {audience && <span className={`font-normal ${muted}`}> · {audience}</span>}
                </p>
                {own && <p className={`mt-0.5 text-xs ${muted}`}>{own}</p>}
                {!trust && <TrustBadge trust={priceTrust(p)} className="mt-1" />}
              </div>
              <p
                className={`shrink-0 text-[15px] font-bold whitespace-nowrap tabular-nums ${strong}`}
              >
                {from && <span className={`text-xs font-normal ${muted}`}>from </span>}
                {formatPrice(p)}
              </p>
            </li>
          );
        })}
      </ul>
      {short && (
        <button
          type="button"
          onClick={() => setShowAll(true)}
          className="mt-3 flex h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-primary/10 text-sm font-semibold text-primary"
        >
          Show all {items.length} items
          <ChevronDown className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

function PriceRows({
  prices,
  muted,
  strong,
  divider,
}: {
  prices: PlacePrice[];
  variant: Variant;
  muted: string;
  strong: string;
  divider: string;
}) {
  return (
    <ul className={`divide-y ${divider}`}>
      {prices.map((p) => {
        const audience = audienceLabel(p.audience);
        const trust = priceTrust(p);
        const weekend =
          p.weekendMinPrice != null && p.pricingType !== "FREE" ? formatPrice(p, true) : null;
        return (
          <li
            key={p.id}
            className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0"
          >
            <div className="min-w-0">
              <p className={`text-sm font-semibold ${strong}`}>
                {p.label}
                {audience && <span className={`font-normal ${muted}`}> · {audience}</span>}
              </p>
              {publicNote(p.notes) && (
                <p className={`mt-0.5 text-xs ${muted}`}>{publicNote(p.notes)}</p>
              )}
              <TrustBadge trust={trust} className="mt-1.5" />
            </div>
            <div className="shrink-0 text-right">
              <p className={`text-sm font-bold ${strong}`}>{formatPrice(p)}</p>
              {weekend && <p className={`text-xs ${muted}`}>Weekends: {weekend}</p>}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
