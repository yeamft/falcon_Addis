import { BadgeCheck, Banknote, Info } from "lucide-react";
import type { PlacePrice } from "@/lib/api-client";
import type { Destination } from "@/lib/mock-data";
import {
  PRICE_TRUST_LABEL,
  audienceLabel,
  formatPrice,
  placePriceLabel,
  priceTrust,
} from "@/lib/pricing";

type Variant = "web" | "mobile";

const TRUST_STYLE = {
  verified: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-400",
  owner_reported: "bg-sky-500/12 text-sky-700 dark:text-sky-400",
  unverified: "bg-muted text-muted-foreground",
  stale: "bg-amber-500/15 text-amber-700 dark:text-amber-400",
} as const;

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
  const required = prices.filter((p) => !p.isOptional);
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
      <PriceRows
        prices={required}
        variant={variant}
        muted={muted}
        strong={strong}
        divider={divider}
      />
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
        <Banknote className="h-3.5 w-3.5" />
        Prices in Ethiopian birr. They change often; confirm at the venue.
      </p>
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
              {p.notes && <p className={`mt-0.5 text-xs ${muted}`}>{p.notes}</p>}
              <span
                className={`mt-1.5 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${TRUST_STYLE[trust]}`}
              >
                {trust === "verified" && <BadgeCheck className="h-3 w-3" />}
                {PRICE_TRUST_LABEL[trust]}
              </span>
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
