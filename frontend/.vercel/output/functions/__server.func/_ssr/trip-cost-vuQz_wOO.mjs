import { e as estimatedSpendRange, k as priceRange } from "./pricing-aQ8NG905.mjs";
const DEFAULT_COST_SETTINGS = {
  adults: 2,
  children: 0,
  visitor: "local",
  weekend: false,
  transportMode: "ride",
  customTransport: 0,
  hoursPerStop: 1,
  nights: 1
};
function withCostDefaults(settings) {
  return { ...DEFAULT_COST_SETTINGS, ...settings };
}
const ROAD_FACTOR = 1.3;
const RIDE_FARE = { baseMin: 80, baseMax: 120, perKmMin: 30, perKmMax: 45, seats: 4 };
const MINIBUS_FARE = { baseMin: 10, baseMax: 15, perKmMin: 1.5, perKmMax: 2.5 };
function roadKm(a, b) {
  const R = 6371;
  const rad = (d) => d * Math.PI / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h)) * ROAD_FACTOR;
}
const roundTo10 = (n) => Math.round(n / 10) * 10;
function estimateTransport(places, settings) {
  const people = Math.max(1, settings.adults + settings.children);
  const mode = settings.transportMode;
  if (mode === "custom") {
    const amount = Math.max(0, settings.customTransport);
    return { mode, legs: [], min: amount, max: amount };
  }
  const legs = [];
  for (let i = 1; i < places.length; i++) {
    const from = places[i - 1];
    const to = places[i];
    const km = roadKm(from, to);
    let min = 0;
    let max = 0;
    if (mode === "ride") {
      const cars = Math.ceil(people / RIDE_FARE.seats);
      min = cars * roundTo10(RIDE_FARE.baseMin + RIDE_FARE.perKmMin * km);
      max = cars * roundTo10(RIDE_FARE.baseMax + RIDE_FARE.perKmMax * km);
    } else if (mode === "minibus") {
      min = people * Math.round(MINIBUS_FARE.baseMin + MINIBUS_FARE.perKmMin * km);
      max = people * Math.round(MINIBUS_FARE.baseMax + MINIBUS_FARE.perKmMax * km);
    }
    legs.push({ fromId: from.id, toId: to.id, km, min, max });
  }
  return {
    mode,
    legs,
    min: legs.reduce((s, l) => s + l.min, 0),
    max: legs.reduce((s, l) => s + l.max, 0)
  };
}
function trustOf(price) {
  return price.isStale ? "stale" : price.verificationStatus;
}
function multiplier(price, heads, totalPeople, s) {
  const people = (n) => `${n} ${n === 1 ? "person" : "people"}`;
  switch (price.pricingType) {
    case "FREE":
      return { times: 0, how: "" };
    case "PER_PERSON":
    case "MENU_BASED":
      return { times: heads, how: people(heads) };
    case "PER_GROUP": {
      const groups = Math.ceil(totalPeople / Math.max(1, price.groupSize ?? totalPeople));
      return { times: groups, how: `${groups} ${groups === 1 ? "group" : "groups"}` };
    }
    case "PER_HOUR": {
      const hours = `${s.hoursPerStop} h`;
      return price.unit === "person" ? { times: s.hoursPerStop * heads, how: `${hours} × ${people(heads)}` } : { times: s.hoursPerStop, how: hours };
    }
    case "PER_NIGHT": {
      const nights = `${s.nights} ${s.nights === 1 ? "night" : "nights"}`;
      if (price.unit === "person")
        return { times: s.nights * heads, how: `${nights} × ${people(heads)}` };
      const rooms = Math.ceil(totalPeople / 2);
      return {
        times: s.nights * rooms,
        how: `${nights} × ${rooms} ${rooms === 1 ? "room" : "rooms"}`
      };
    }
    default:
      return price.unit === "person" ? { times: heads, how: people(heads) } : { times: 1, how: "1" };
  }
}
function lineFor(price, heads, totalPeople, s, who) {
  const { times, how } = multiplier(price, heads, totalPeople, s);
  const range = priceRange(price, s.weekend);
  const each = range.min === range.max ? `${range.min}` : `${range.min}–${range.max}`;
  const label = who ? `${price.label} (${who})` : price.label;
  return {
    label,
    detail: price.pricingType === "FREE" ? "Free" : `${how} × ${each} ETB`,
    min: times * range.min,
    max: times * range.max,
    optional: price.isOptional,
    trust: trustOf(price)
  };
}
function linesForLabel(rows, s) {
  const total = Math.max(1, s.adults + s.children);
  const by = (a) => rows.find((r) => r.audience === a);
  const general = by("all");
  const local = by("local");
  const foreign = by("foreign");
  if (local || foreign) {
    const row = (s.visitor === "foreign" ? foreign : local) ?? general ?? local ?? foreign;
    return [lineFor(row, total, total, s)];
  }
  const adult = by("adult");
  const child = by("child");
  if ((adult || child) && rows[0].pricingType !== "PER_GROUP") {
    const lines = [];
    const adultRow = adult ?? general ?? child;
    const childRow = child ?? general ?? adultRow;
    if (s.adults > 0)
      lines.push(lineFor(adultRow, s.adults, total, s, s.children > 0 ? "adults" : void 0));
    if (s.children > 0) lines.push(lineFor(childRow, s.children, total, s, "children"));
    return lines;
  }
  return [lineFor(general ?? rows[0], total, total, s)];
}
function estimateStop(place, s) {
  const people = Math.max(1, s.adults + s.children);
  const prices = place.prices ?? [];
  if (prices.length === 0) {
    const range = estimatedSpendRange(place.priceLevel, place.type);
    const line = {
      label: "Typical spend",
      detail: `${people} × ${range.min}–${range.max} ETB (rough guess from price level)`,
      min: people * range.min,
      max: people * range.max,
      optional: false,
      trust: "estimate"
    };
    return {
      placeId: place.id,
      name: place.name,
      lines: [line],
      extras: [],
      min: line.min,
      max: line.max,
      basis: "estimate"
    };
  }
  const groups = /* @__PURE__ */ new Map();
  for (const p of prices) {
    const key = `${p.label}\0${p.isOptional}`;
    groups.set(key, [...groups.get(key) ?? [], p]);
  }
  const all = [...groups.values()].flatMap((rows) => linesForLabel(rows, s));
  const lines = all.filter((l) => !l.optional);
  const extras = all.filter((l) => l.optional);
  return {
    placeId: place.id,
    name: place.name,
    lines,
    extras,
    min: lines.reduce((sum, l) => sum + l.min, 0),
    max: lines.reduce((sum, l) => sum + l.max, 0),
    basis: "prices"
  };
}
function estimateTrip(places, settings) {
  const people = Math.max(1, settings.adults + settings.children);
  const stops = places.map((p) => estimateStop(p, settings));
  const transport = estimateTransport(places, settings);
  const placesMin = stops.reduce((s, st) => s + st.min, 0);
  const placesMax = stops.reduce((s, st) => s + st.max, 0);
  return {
    people,
    stops,
    transport,
    perPerson: { min: placesMin / people, max: placesMax / people },
    total: { min: placesMin + transport.min, max: placesMax + transport.max },
    // Ride and minibus fares are estimates; walking and a custom amount are not.
    hasUncertainPrices: (settings.transportMode === "ride" || settings.transportMode === "minibus") && transport.legs.length > 0 || stops.some((st) => st.lines.some((l) => l.trust !== "verified"))
  };
}
export {
  estimateTrip as a,
  estimateStop as e,
  withCostDefaults as w
};
