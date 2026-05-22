import type { Destination } from "@/lib/mock-data";

export interface MenuItem {
  name: string;
  description?: string;
  priceEtb: number;
  category: string;
  tags?: string[];
}

export interface PlaceDetails {
  priceRangeLabel: string;
  priceLevelLabel: string;
  avgSpendPerPerson?: number;
  vibe: {
    crowd: string;
    noise: string;
    atmosphere: string;
    music?: string;
    bestFor: string[];
  };
  seating: {
    summary: string;
    indoor: string;
    outdoor?: string;
    capacity: string;
    reservations: string;
    waitTime: string;
  };
  menu: MenuItem[];
  menuNote?: string;
  amenities: { label: string; detail: string }[];
  goodToKnow: string[];
  dressCode?: string;
  fastingFriendly: boolean;
  groupFriendly: boolean;
}

const PRICE_LABELS: Record<1 | 2 | 3 | 4, string> = {
  1: "Budget-friendly · $",
  2: "Moderate · $$",
  3: "Upscale · $$$",
  4: "Premium · $$$$",
};

function priceRange(level: Destination["priceLevel"], type: Destination["type"]): string {
  const ranges: Record<1 | 2 | 3 | 4, [number, number]> = {
    1: type === "cafe" ? [45, 120] : [180, 350],
    2: type === "cafe" ? [80, 180] : [350, 650],
    3: type === "cafe" ? [120, 250] : [650, 1200],
    4: type === "cafe" ? [180, 350] : [1200, 2500],
  };
  const [lo, hi] = ranges[level];
  return `ETB ${lo}–${hi} per person`;
}

function avgSpend(level: Destination["priceLevel"], type: Destination["type"]): number {
  const mid: Record<1 | 2 | 3 | 4, number> = {
    1: type === "cafe" ? 85 : 260,
    2: type === "cafe" ? 130 : 480,
    3: type === "cafe" ? 185 : 850,
    4: type === "cafe" ? 265 : 1600,
  };
  return mid[level];
}

const RESTAURANT_MENUS: Record<string, MenuItem[]> = {
  "yod-abyssinia": [
    { category: "Sharing platters", name: "Yod Special Beyaynetu", description: "Mixed wot selection for 2–3", priceEtb: 890, tags: ["signature"] },
    { category: "Sharing platters", name: "Vegetarian fasting platter", description: "Shiro, gomen, atkilt — no animal products", priceEtb: 650, tags: ["fasting-friendly"] },
    { category: "Mains", name: "Tibs (beef or lamb)", description: "Sizzling plate with injera", priceEtb: 520 },
    { category: "Mains", name: "Doro wat", description: "Spicy chicken stew — order ahead on busy nights", priceEtb: 480 },
    { category: "Drinks", name: "St. George / Dashen beer", priceEtb: 85 },
    { category: "Drinks", name: "Honey wine (tej)", description: "Small clay pot", priceEtb: 120 },
    { category: "Drinks", name: "Fresh juice", priceEtb: 95 },
  ],
  "sky-lounge": [
    { category: "Small plates", name: "Samosas & dips", priceEtb: 280 },
    { category: "Mains", name: "Grilled sea bass", priceEtb: 780 },
    { category: "Mains", name: "Rooftop burger", priceEtb: 520 },
    { category: "Cocktails", name: "Sunset spritz", priceEtb: 350, tags: ["signature"] },
    { category: "Cocktails", name: "Gin & tonic", priceEtb: 280 },
    { category: "Wine", name: "House wine (glass)", priceEtb: 320 },
  ],
};

const CAFE_MENUS: Record<string, MenuItem[]> = {
  "kaldis-bole": [
    { category: "Coffee", name: "Macchiato", priceEtb: 45 },
    { category: "Coffee", name: "Pour-over (single origin)", priceEtb: 95, tags: ["signature"] },
    { category: "Coffee", name: "Iced latte", priceEtb: 75 },
    { category: "Pastries", name: "Croissant", priceEtb: 65 },
    { category: "Pastries", name: "Local honey cake", priceEtb: 85 },
    { category: "Light bites", name: "Avocado toast", priceEtb: 180 },
    { category: "Light bites", name: "Shiro breakfast wrap", priceEtb: 120, tags: ["fasting-friendly"] },
  ],
  "tomoca": [
    { category: "Coffee", name: "Macchiato (standing bar)", priceEtb: 35 },
    { category: "Coffee", name: "Dark roast cup", priceEtb: 40 },
    { category: "Pastries", name: "Dabo (bread roll)", priceEtb: 25 },
  ],
  "garden-cafe": [
    { category: "Coffee", name: "Garden macchiato", priceEtb: 55 },
    { category: "Brunch", name: "Full breakfast plate", priceEtb: 220 },
    { category: "Brunch", name: "Fasting platter", priceEtb: 165, tags: ["fasting-friendly"] },
    { category: "Juices", name: "Seasonal fresh juice", priceEtb: 80 },
  ],
};

function defaultRestaurantMenu(d: Destination): MenuItem[] {
  const cuisine = d.cuisine ?? "Ethiopian";
  return [
    { category: "Starters", name: "Soup of the day", priceEtb: 120 + d.priceLevel * 40 },
    { category: "Starters", name: "House salad", priceEtb: 150 + d.priceLevel * 30 },
    {
      category: "Mains",
      name: `${cuisine} combo platter`,
      description: "Chef selection — ask server",
      priceEtb: 380 + d.priceLevel * 120,
      tags: d.tags.includes("fasting-friendly") ? ["fasting-friendly"] : undefined,
    },
    { category: "Mains", name: "Grilled fish or chicken", priceEtb: 420 + d.priceLevel * 100 },
    { category: "Drinks", name: "Soft drinks / beer", priceEtb: 60 + d.priceLevel * 15 },
    { category: "Drinks", name: "Fresh juice", priceEtb: 80 + d.priceLevel * 20 },
  ];
}

function defaultCafeMenu(d: Destination): MenuItem[] {
  return [
    { category: "Coffee", name: "Macchiato", priceEtb: 40 + d.priceLevel * 10 },
    { category: "Coffee", name: "Latte / cappuccino", priceEtb: 65 + d.priceLevel * 15 },
    { category: "Pastries", name: "Daily pastry", priceEtb: 55 + d.priceLevel * 20 },
    { category: "Light bites", name: "Sandwich or wrap", priceEtb: 140 + d.priceLevel * 40 },
  ];
}

function crowdNoise(crowd: Destination["crowd"]): { noise: string; atmosphere: string } {
  switch (crowd) {
    case "quiet":
      return { noise: "Low — easy conversation", atmosphere: "Calm, relaxed, unhurried" };
    case "packed":
      return { noise: "Lively — music and chatter", atmosphere: "High energy, social, busy" };
    default:
      return { noise: "Moderate buzz", atmosphere: "Warm and social without feeling cramped" };
  }
}

function seatingFor(d: Destination): PlaceDetails["seating"] {
  const isEvent = d.type === "event";
  const isCafe = d.type === "cafe";
  const isRooftop = d.tags.includes("rooftop");
  const isMarket = d.tags.includes("market");

  if (isEvent) {
    return {
      summary: "Standing and limited seating — arrive early for good spots",
      indoor: "Main floor + bar area",
      outdoor: d.tags.includes("rooftop") ? "Rooftop terrace when weather allows" : undefined,
      capacity: "120–200 depending on night",
      reservations: "Recommended for groups 4+",
      waitTime: "15–30 min on peak nights",
    };
  }
  if (isMarket) {
    return {
      summary: "Open-air stalls — no fixed tables",
      indoor: "Covered sections in some alleys",
      outdoor: "Primary seating is street-side",
      capacity: "Walk-through — no reservations",
      reservations: "Not applicable",
      waitTime: "None — continuous turnover",
    };
  }
  if (isCafe) {
    return {
      summary: "Mix of counter, tables, and some couch corners",
      indoor: d.tags.includes("wifi") ? "Upstairs study tables + ground floor" : "Ground floor booths",
      outdoor: d.tags.includes("garden") ? "Courtyard tables (best in dry season)" : undefined,
      capacity: "40–70 seats",
      reservations: "Usually walk-in; weekends fill 10:00–12:00",
      waitTime: d.crowd === "packed" ? "5–15 min for table" : "Usually immediate",
    };
  }
  return {
    summary: isRooftop ? "Rooftop tables + limited indoor lounge" : "Traditional mesob tables + booth seating",
    indoor: isRooftop ? "Lobby lounge before elevator" : "Main dining hall with shared platters",
    outdoor: isRooftop ? "Rooftop terrace (sunset priority)" : d.tags.includes("garden") ? "Garden patio" : undefined,
    capacity: d.priceLevel >= 3 ? "80–120" : "50–90",
    reservations: d.tags.includes("groups") ? "Recommended Fri–Sun after 19:00" : "Walk-in OK weekdays",
    waitTime: d.crowd === "packed" ? "20–40 min without reservation" : "10–20 min peak hours",
  };
}

function menuFor(d: Destination): { menu: MenuItem[]; menuNote?: string } {
  if (d.type === "event") {
    return {
      menu: [
        { category: "Entry", name: "General admission", priceEtb: d.eventPrice ? parseInt(d.eventPrice.replace(/\D/g, ""), 10) || 300 : 300 },
        { category: "Entry", name: "VIP / reserved table", description: "Includes one drink", priceEtb: 550 },
        { category: "At venue", name: "Cocktails & mixers", priceEtb: 280 },
        { category: "At venue", name: "Beer & soft drinks", priceEtb: 90 },
      ],
      menuNote: "Door price may vary; bring cash or TeleBirr if advertised.",
    };
  }
  if (d.tags.includes("museum") || d.tags.includes("attraction")) {
    return {
      menu: [
        { category: "Tickets", name: "Adult entry", priceEtb: 250 },
        { category: "Tickets", name: "Student / local discount", priceEtb: 100 },
        { category: "Extras", name: "Guided tour (optional)", priceEtb: 200 },
        { category: "Café", name: "Gift shop coffee & snacks", priceEtb: 80 },
      ],
      menuNote: "On-site café prices are approximate.",
    };
  }
  if (d.type === "cafe") {
    return { menu: CAFE_MENUS[d.id] ?? defaultCafeMenu(d) };
  }
  return { menu: RESTAURANT_MENUS[d.id] ?? defaultRestaurantMenu(d) };
}

function amenitiesFor(d: Destination, details: Partial<PlaceDetails>): { label: string; detail: string }[] {
  const items: { label: string; detail: string }[] = [
    { label: "Payments", detail: details.fastingFriendly ? "Cash, TeleBirr; card on request" : "Cash, TeleBirr, card (varies)" },
    { label: "Wi‑Fi", detail: d.tags.includes("wifi") ? "Free for customers" : "Limited or none" },
    { label: "Power", detail: d.tags.includes("wifi") || d.type === "cafe" ? "Outlets at most tables" : "Ask staff" },
    { label: "Accessibility", detail: d.difficulty === "easy" ? "Street-level or ramp nearby" : "Stairs / hidden entrance — see guide" },
  ];
  if (d.type === "restaurant" || d.type === "cafe") {
    items.push({ label: "Fasting", detail: details.fastingFriendly ? "Fasting options available" : "Limited — ask for fasting platter" });
    items.push({ label: "Groups", detail: details.groupFriendly ? "Large tables & shared platters" : "Best for 2–4" });
  }
  if (d.scoutVerified) {
    items.push({ label: "Scout check", detail: `Last verified ${d.verifiedAgo}` });
  }
  return items;
}

function goodToKnowFor(d: Destination): string[] {
  const tips: string[] = [];
  if (d.difficulty === "tricky") {
    tips.push("Use landmark navigation in-app — the entrance is easy to miss from the main road.");
  }
  if (d.crowd === "packed") {
    tips.push("Peak hours: Thu–Sat evenings. Go before 18:30 or after 21:00 for shorter waits.");
  }
  if (d.tags.includes("live music")) {
    tips.push("Live music usually starts after 20:00; cover may apply on weekends.");
  }
  if (d.tags.includes("fasting-friendly")) {
    tips.push("Fasting platters available — confirm with server during fasting seasons.");
  }
  if (d.priceLevel === 1) {
    tips.push("Cash is preferred; small notes help at busy counters.");
  }
  if (d.type === "event" && d.eventDate) {
    tips.push(`Scheduled: ${d.eventDate}. Arrive 30 minutes early for security and entry.`);
  }
  if (tips.length === 0) {
    tips.push("Scout tip: Order the house specialty — staff know what’s fresh today.");
    tips.push("TeleBirr often works; keep some cash for tips and small vendors nearby.");
  }
  return tips.slice(0, 5);
}

function bestForTags(d: Destination): string[] {
  const tags: string[] = [];
  if (d.type === "event") {
    if (d.tags.includes("live music")) tags.push("Live music fans", "Date night");
    if (d.tags.includes("rooftop")) tags.push("Sunset views", "After-work drinks");
    tags.push("Groups", "Dancing");
    return tags.slice(0, 4);
  }
  if (d.type === "cafe") {
    if (d.tags.includes("wifi")) tags.push("Remote work", "Study sessions");
    if (d.tags.includes("breakfast") || d.tags.includes("brunch")) tags.push("Morning meetups");
    tags.push("Coffee lovers", "Quick meetings");
    return tags.slice(0, 4);
  }
  if (d.tags.includes("date night")) tags.push("Date night", "Special occasions");
  if (d.tags.includes("groups")) tags.push("Family gatherings", "Large groups");
  if (d.tags.includes("tourist friendly")) tags.push("First-time visitors", "Cultural experience");
  if (d.crowd === "quiet") tags.push("Quiet conversations", "Solo dining");
  if (tags.length === 0) tags.push("Locals & visitors", "Weekend meals");
  return tags.slice(0, 4);
}

const OVERRIDES: Partial<Record<string, Partial<PlaceDetails>>> = {
  "yod-abyssinia": {
    vibe: {
      crowd: "Lively — groups and celebrations",
      noise: "Live music evenings",
      atmosphere: "Traditional cultural dining, colorful decor",
      music: "Azmari live music nightly from ~20:00",
      bestFor: ["Cultural night out", "Groups", "Visitors", "Live music"],
    },
    dressCode: "Smart casual — no strict code",
    fastingFriendly: true,
    groupFriendly: true,
  },
  "kaldis-bole": {
    vibe: {
      crowd: "Busy mornings, steadier afternoons",
      noise: "Espresso machines + background music",
      atmosphere: "Modern café, reliable for work",
      bestFor: ["Coffee", "Remote work", "Quick meetings"],
    },
    fastingFriendly: true,
    groupFriendly: false,
  },
  "sky-lounge": {
    dressCode: "Smart casual — no sportswear on rooftop",
    groupFriendly: true,
  },
};

export function buildPlaceDetails(d: Destination): PlaceDetails {
  const { noise, atmosphere } = crowdNoise(d.crowd);
  const { menu, menuNote } = menuFor(d);
  const fastingFriendly =
    d.tags.includes("fasting-friendly") ||
    d.tags.some((t) => t.includes("fasting")) ||
    menu.some((m) => m.tags?.includes("fasting-friendly"));
  const groupFriendly = d.tags.includes("groups") || d.tags.includes("tourist friendly") || d.type === "restaurant";

  const base: PlaceDetails = {
    priceRangeLabel: priceRange(d.priceLevel, d.type),
    priceLevelLabel: PRICE_LABELS[d.priceLevel],
    avgSpendPerPerson: avgSpend(d.priceLevel, d.type),
    vibe: {
      crowd: d.crowd.charAt(0).toUpperCase() + d.crowd.slice(1),
      noise,
      atmosphere,
      music: d.tags.includes("live music") ? "Live band / DJ depending on night" : d.tags.includes("dj") ? "DJ sets" : undefined,
      bestFor: bestForTags(d),
    },
    seating: seatingFor(d),
    menu,
    menuNote,
    amenities: [],
    goodToKnow: goodToKnowFor(d),
    dressCode: d.priceLevel >= 3 ? "Smart casual recommended" : undefined,
    fastingFriendly,
    groupFriendly,
  };

  base.amenities = amenitiesFor(d, base);

  const override = OVERRIDES[d.id];
  if (!override) return base;

  return {
    ...base,
    ...override,
    vibe: { ...base.vibe, ...override.vibe },
    seating: { ...base.seating, ...override.seating },
    amenities: override.amenities ?? base.amenities,
    goodToKnow: override.goodToKnow ?? base.goodToKnow,
    menu: override.menu ?? base.menu,
  };
}

export function menuByCategory(menu: MenuItem[]): Record<string, MenuItem[]> {
  return menu.reduce<Record<string, MenuItem[]>>((acc, item) => {
    if (!acc[item.category]) acc[item.category] = [];
    acc[item.category].push(item);
    return acc;
  }, {});
}
