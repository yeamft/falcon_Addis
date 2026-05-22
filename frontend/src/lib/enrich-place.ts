import type { Destination, Checkpoint } from "@/lib/mock-data";
import { buildPlaceDetails, type PlaceDetails } from "@/lib/place-details";

export interface LocalWisdomTip {
  textEn: string;
  textAm: string;
  context: "morning" | "evening" | "fasting" | "rain" | "group" | "safety" | "general";
}

export interface EnrichedDestination extends Destination {
  nameAm: string;
  taglineAm: string;
  localWisdom: LocalWisdomTip[];
  paymentMethods: string[];
  cashOnly: boolean;
  phone: string;
  wifi: boolean;
  power: boolean;
  w3w: string;
  recentlyVerified: boolean;
  checkpointDistancesM: number[];
  checkpointsAm: Checkpoint[];
  details: PlaceDetails;
}

const DEFAULT_WISDOM: LocalWisdomTip[] = [
  {
    textEn: "The hidden entrance is on the side — not the main street.",
    textAm: "የተደበቀው መግቢያ በጎን መንገድ ላይ ነው።",
    context: "general",
  },
  {
    textEn: "Best before 19:00 for a window seat.",
    textAm: "ለመስኮት መቀመጫ ከ19:00 በፊት ይመጡ።",
    context: "evening",
  },
  {
    textEn: "Cash works; card sometimes — bring both.",
    textAm: "ጥሬ ገንዘብ ይሰራል፤ ካርድ አልፎ አልፎ።",
    context: "general",
  },
];

export function enrichPlace(d: Destination): EnrichedDestination {
  const recentlyVerified =
    d.verifiedAgo.includes("hour") ||
    d.verifiedAgo.includes("Today") ||
    d.verifiedAgo === "1 day ago";

  return {
    ...d,
    nameAm: d.name,
    taglineAm: d.tagline,
    localWisdom: DEFAULT_WISDOM,
    paymentMethods: d.tags.includes("cash") ? ["Cash"] : ["Cash", "TeleBirr", "Card"],
    cashOnly: d.priceLevel === 1,
    phone: "+251911000000",
    wifi: d.tags.includes("wifi"),
    power: true,
    w3w: `///filled.count.soap`,
    recentlyVerified,
    checkpointDistancesM: d.checkpoints.map((_, i) => (i === 0 ? 0 : 80 + i * 45)),
    checkpointsAm: d.checkpoints.map((c) => ({
      ...c,
      title: c.title,
      instruction: c.instruction,
    })),
    details: buildPlaceDetails(d),
  };
}
