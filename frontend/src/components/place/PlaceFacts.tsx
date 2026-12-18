import { Car, CheckCircle2, CircleDashed, Users, Wallet, Wifi } from "lucide-react";
import type { Destination } from "@/lib/mock-data";
import { formatRange, spendPerPerson } from "@/lib/pricing";
import { cn } from "@/lib/utils";
import {
  GOOD_FOR,
  GOOD_FOR_LABEL,
  PARKING_LABEL,
  verifiedDate,
  WIFI_LABEL,
} from "@/lib/visitor-info";

/**
 * What people need to decide: typical spend per person, what the place is good for, parking,
 * Wi-Fi, and when the team last checked it. Unknown items are left out, never guessed.
 */
export function PlaceFacts({ place, variant }: { place: Destination; variant: "web" | "mobile" }) {
  const web = variant === "web";
  const spend = place.type === "event" ? null : spendPerPerson(place);
  const goodFor = GOOD_FOR.filter((g) => place.goodFor?.includes(g));
  const muted = web ? "text-[var(--web-muted)]" : "text-muted-foreground";
  const icon = cn("mt-0.5 h-4 w-4 shrink-0", web ? "text-[var(--web-tan)]" : "text-primary");
  const row = cn(
    "flex items-start gap-3",
    web ? "text-[15px] text-[var(--web-brown-dark)]" : "text-sm",
  );

  return (
    <div className="space-y-3">
      {spend && (
        <p className={row}>
          <Wallet className={icon} />
          <span>
            {spend.max === 0 ? "Free to visit" : `${formatRange(spend)} per person`}
            {spend.estimated && <span className={cn("ml-1.5 text-xs", muted)}>(estimate)</span>}
          </span>
        </p>
      )}
      {goodFor.length > 0 && (
        <div className={row}>
          <Users className={icon} />
          <div className="flex flex-wrap gap-1.5">
            {goodFor.map((g) => (
              <span
                key={g}
                className={cn(
                  "rounded-full px-2.5 py-0.5 text-xs font-medium",
                  web
                    ? "bg-[var(--web-cream,#f6efe6)] text-[var(--web-brown-dark)] ring-1 ring-[var(--web-border)]"
                    : "bg-secondary text-foreground",
                )}
              >
                {GOOD_FOR_LABEL[g]}
              </span>
            ))}
          </div>
        </div>
      )}
      {place.parking && (
        <p className={row}>
          <Car className={icon} />
          {PARKING_LABEL[place.parking]}
        </p>
      )}
      {place.wifi && (
        <p className={row}>
          <Wifi className={icon} />
          {WIFI_LABEL[place.wifi]}
        </p>
      )}
      <p className={cn("flex items-center gap-2 text-xs", muted)}>
        {place.lastVerifiedAt ? (
          <>
            <CheckCircle2 className="h-3.5 w-3.5 text-[#2f7d62]" />
            Checked by our team on {verifiedDate(place.lastVerifiedAt)}
          </>
        ) : (
          <>
            <CircleDashed className="h-3.5 w-3.5" />
            Not yet verified by our team
          </>
        )}
      </p>
    </div>
  );
}
