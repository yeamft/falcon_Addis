const CATEGORY_TO_TYPE = {
  Restaurant: "restaurant",
  Cafe: "cafe",
  Hotel: "hotel",
  Park: "park",
  Museum: "museum",
  Resort: "resort",
  Entertainment: "entertainment",
  "Swimming pool": "pool",
  Attraction: "attraction",
  Market: "market"
};
const PLACE_CATEGORIES = Object.keys(CATEGORY_TO_TYPE);
const EVENT_CATEGORIES = [
  "Event",
  "Live music",
  "Nightlife",
  "Comedy",
  "Arts & culture",
  "Festival",
  "Food & drink",
  "Sports",
  "Family",
  "Pop-up market",
  "Conference",
  "Workshop"
];
const TYPE_LABELS = {
  restaurant: "Restaurants",
  cafe: "Cafés",
  hotel: "Hotels",
  park: "Parks",
  museum: "Museums",
  resort: "Resorts",
  entertainment: "Entertainment",
  pool: "Pools",
  attraction: "Attractions",
  market: "Markets",
  event: "Events"
};
const TYPE_LABEL = {
  restaurant: "Restaurant",
  cafe: "Café",
  hotel: "Hotel",
  park: "Park",
  museum: "Museum",
  resort: "Resort",
  entertainment: "Entertainment",
  pool: "Swimming pool",
  attraction: "Attraction",
  market: "Market",
  event: "Event"
};
function categoryToType(category, kind) {
  if (kind === "event") return "event";
  const exact = CATEGORY_TO_TYPE[category];
  if (exact) return exact;
  const c = category.toLowerCase();
  if (EVENT_CATEGORIES.some((e) => e.toLowerCase() === c) || c.includes("event")) {
    return "event";
  }
  if (c.includes("cafe") || c.includes("café") || c.includes("coffee")) return "cafe";
  if (c.includes("hotel") || c.includes("lodge")) return "hotel";
  if (c.includes("museum") || c.includes("gallery")) return "museum";
  if (c.includes("park") || c.includes("garden")) return "park";
  if (c.includes("resort")) return "resort";
  if (c.includes("pool") || c.includes("swim")) return "pool";
  if (c.includes("market")) return "market";
  if (c.includes("game") || c.includes("cinema") || c.includes("entertain")) return "entertainment";
  if (c.includes("attraction") || c.includes("landmark") || c.includes("monument"))
    return "attraction";
  return "restaurant";
}
function formatEtb(amount) {
  return `${Math.round(amount).toLocaleString("en-US")} ETB`;
}
function formatRange({ min, max }) {
  if (Math.round(min) === Math.round(max)) return formatEtb(min);
  return `${Math.round(min).toLocaleString("en-US")}–${formatEtb(max)}`;
}
function priceRange(price, weekend = false) {
  const useWeekend = weekend && price.weekendMinPrice != null;
  const min = (useWeekend ? price.weekendMinPrice : price.minPrice) ?? 0;
  const max = (useWeekend ? price.weekendMaxPrice : price.maxPrice) ?? min;
  return { min, max: Math.max(min, max) };
}
const UNIT_LABEL = {
  person: "per person",
  night: "per night",
  hour: "per hour",
  group: "per group",
  visit: "per visit",
  trip: "per trip"
};
function unitLabel(price) {
  if (price.pricingType === "FREE") return "";
  if (price.pricingType === "PER_GROUP" && price.groupSize)
    return `per group of up to ${price.groupSize}`;
  return UNIT_LABEL[price.unit] ?? `per ${price.unit}`;
}
const AUDIENCE_LABEL = {
  all: "",
  adult: "Adult",
  child: "Child",
  local: "Ethiopian residents",
  foreign: "Foreign visitors"
};
function audienceLabel(audience) {
  return AUDIENCE_LABEL[audience];
}
function formatPrice(price, weekend = false) {
  if (price.pricingType === "FREE") return "Free";
  const amount = formatRange(priceRange(price, weekend));
  const unit = unitLabel(price);
  const prefix = price.pricingType === "VARIABLE" ? "About " : "";
  return `${prefix}${amount}${unit ? ` ${unit}` : ""}`;
}
function priceTrust(price) {
  if (price.isStale) return "stale";
  return price.verificationStatus;
}
const PRICE_TRUST_LABEL = {
  verified: "Verified",
  owner_reported: "From the venue",
  unverified: "Unverified",
  stale: "Needs re-check"
};
function estimatedSpendRange(priceLevel, type) {
  const cafe = {
    1: [45, 120],
    2: [80, 180],
    3: [120, 250],
    4: [180, 350]
  };
  const meal = {
    1: [180, 350],
    2: [350, 650],
    3: [650, 1200],
    4: [1200, 2500]
  };
  const [min, max] = (type === "cafe" ? cafe : meal)[priceLevel];
  return { min, max };
}
function priceLevelFromPrices(prices) {
  const required = (prices ?? []).filter((p) => !p.isOptional);
  if (required.length === 0) return null;
  if (required.every((p) => p.pricingType === "FREE")) return 1;
  const perPerson = required.filter((p) => p.pricingType !== "FREE" && p.unit === "person");
  if (perPerson.length === 0) return null;
  const spend = perPerson.reduce((sum, p) => {
    const { min, max } = priceRange(p);
    return sum + (min + max) / 2;
  }, 0);
  if (spend <= 150) return 1;
  if (spend <= 500) return 2;
  if (spend <= 1200) return 3;
  return 4;
}
function fromPriceLabel(prices) {
  const required = (prices ?? []).filter((p) => !p.isOptional);
  if (required.length === 0) return null;
  const paid = required.filter((p) => p.pricingType !== "FREE");
  if (paid.length === 0) return "Free";
  const adultRates = paid.filter((p) => p.audience !== "child");
  const candidates = adultRates.length > 0 ? adultRates : paid;
  const cheapest = candidates.reduce((a, b) => priceRange(b).min < priceRange(a).min ? b : a);
  const suffix = cheapest.unit === "night" ? " / night" : cheapest.unit === "hour" ? " / hour" : "";
  return `From ${formatEtb(priceRange(cheapest).min)}${suffix}`;
}
const NIGHTLY = {
  1: [1500, 3e3],
  2: [3e3, 6e3],
  3: [6e3, 12e3],
  4: [12e3, 25e3]
};
const isStay = (type) => type === "hotel" || type === "resort";
function spendPerPerson(place) {
  const required = (place.prices ?? []).filter((p) => !p.isOptional);
  if (required.length > 0) {
    if (required.every((p) => p.pricingType === "FREE")) return { min: 0, max: 0, estimated: false };
    const perPerson = required.filter((p) => p.pricingType !== "FREE" && p.unit === "person");
    if (perPerson.length > 0) {
      const adult = perPerson.filter((p) => p.audience !== "child");
      const list = adult.length > 0 ? adult : perPerson;
      return {
        min: Math.min(...list.map((p) => priceRange(p).min)),
        max: Math.max(...list.map((p) => priceRange(p).max)),
        estimated: false
      };
    }
  }
  if (place.priceIsGuess || isStay(place.type)) return null;
  return { ...estimatedSpendRange(place.priceLevel, place.type), estimated: true };
}
const SPEND_BANDS = [
  { band: 1, label: "Under 200 ETB", short: "<200", max: 200 },
  { band: 2, label: "200–500 ETB", short: "200–500", max: 500 },
  { band: 3, label: "500–1,200 ETB", short: "500–1.2k", max: 1200 },
  { band: 4, label: "Over 1,200 ETB", short: "1.2k+", max: Infinity }
];
function spendBand(place) {
  const spend = spendPerPerson(place);
  if (!spend) return null;
  const typical = (spend.min + spend.max) / 2;
  return SPEND_BANDS.find((b) => typical < b.max).band;
}
function placePriceLabel(place) {
  if (place.eventPrice) return place.eventPrice;
  const real = fromPriceLabel(place.prices);
  if (real) return real;
  if (place.priceIsGuess) return "Price not listed";
  if (isStay(place.type)) {
    const [lo, hi] = NIGHTLY[place.priceLevel];
    return `Est. ${formatRange({ min: lo, max: hi })} / night`;
  }
  return `Est. ${formatRange(estimatedSpendRange(place.priceLevel, place.type))}`;
}
export {
  EVENT_CATEGORIES as E,
  PLACE_CATEGORIES as P,
  SPEND_BANDS as S,
  TYPE_LABEL as T,
  PRICE_TRUST_LABEL as a,
  TYPE_LABELS as b,
  audienceLabel as c,
  categoryToType as d,
  estimatedSpendRange as e,
  formatEtb as f,
  formatPrice as g,
  formatRange as h,
  fromPriceLabel as i,
  priceLevelFromPrices as j,
  priceRange as k,
  priceTrust as l,
  spendPerPerson as m,
  placePriceLabel as p,
  spendBand as s
};
