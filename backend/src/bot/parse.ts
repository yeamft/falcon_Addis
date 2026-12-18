import type { GoodFor } from "../types";

/** What someone asked the bot for, read from a free-text message. */
export interface BotQuery {
  goodFor?: GoodFor;
  /** One of the app's place categories, or "event". */
  category?: string;
  neighborhood?: string;
  /** Most they want to spend per person, in ETB. */
  maxBudget?: number;
  /** Words left over, matched against names (e.g. "tomoca"). */
  text?: string;
}

const GOOD_FOR_WORDS: [GoodFor, RegExp][] = [
  ["romantic", /\b(romantic|romance|anniversary)\b|ፍቅር/i],
  ["couples", /\b(couples?|date|girlfriend|boyfriend|wife|husband|partner)\b/i],
  ["working", /\b(work(ing)?|laptop|study|studying|remote|meeting)\b/i],
  ["family", /\b(family|families|kids?|children|child)\b/i],
  ["birthday", /\b(birthday|bday|celebrat\w*)\b|ልደት/i],
  ["groups", /\b(groups?|friends|team|gang)\b/i],
];

// Note: \b only knows Latin letters, so Amharic words are matched outside it.
const CATEGORY_WORDS: [string, RegExp][] = [
  ["event", /\b(events?|concerts?|shows?|tonight|party|parties|festival|gigs?)\b/i],
  ["Cafe", /\b(coffee|cafes?|café|macchiato|buna)\b|ቡና/i],
  ["Restaurant", /\b(restaurants?|food|dinner|lunch|breakfast|brunch|eat|eating)\b/i],
  ["Hotel", /\b(hotels?|stay|room|rooms|sleep|night stay|lodge|guest ?house)\b/i],
  ["Entertainment", /\b(bars?|drinks?|lounges?|clubs?|nightlife|dance|dancing|cinema|movies?)\b/i],
  ["Museum", /\b(museums?|gallery|galleries|history|art)\b/i],
  ["Park", /\b(parks?|garden|nature|hike|hiking|walk)\b/i],
  ["Swimming pool", /\b(pools?|swim|swimming)\b/i],
  ["Market", /\b(markets?|shopping|mall|merkato)\b/i],
  ["Attraction", /\b(sights?|sightseeing|attractions?|landmarks?|church(es)?|monuments?)\b/i],
];

/** Dishes: they mean "restaurant" and are also searched for in names and descriptions. */
const DISHES = /\b(burgers?|pizzas?|kitfo|tibs|injera|shiro|pasta|sushi|chicken|fish|steak|grill|bakery|cake|juice|vegan|vegetarian)\b/gi;

/** Words that carry no search meaning once the above are read. */
const FILLER = new Set(
  "a an the in at on near for with and or to of me my i we us want looking find show some any place places spot spots good best nice cheap under below less than max budget around about birr etb br per person people pp somewhere where go what from into out get have do can".split(
    " ",
  ),
);

/**
 * Reads a message like "romantic dinner Bole 1500 birr" into a search. `neighborhoods` is
 * the list the catalog uses, so "bole" or "Kazanchis" are recognised whatever their case.
 */
export function parseBotQuery(message: string, neighborhoods: string[]): BotQuery {
  let rest = ` ${message.toLowerCase().replace(/[,!?.]/g, " ")} `;
  const q: BotQuery = {};

  // Budget: "1500 birr", "under 800", "1,200 etb", "500br". A lone small number isn't one.
  const money = /(?:under|below|max|less than|upto|up to)?\s*(\d{1,3}(?:[,\s]\d{3})+|\d{2,6})\s*(birr|etb|br)?\b/i.exec(rest);
  if (money && (money[2] || /under|below|max|less|up/.test(money[0]) || Number(money[1].replace(/\D/g, "")) >= 50)) {
    q.maxBudget = Number(money[1].replace(/\D/g, ""));
    rest = rest.replace(money[0], " ");
  }

  // Longest neighbourhood names first, so "Bole Michael" wins over "Bole".
  for (const n of [...neighborhoods].sort((a, b) => b.length - a.length)) {
    const re = new RegExp(`\\b${n.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i");
    if (re.test(rest)) {
      q.neighborhood = n;
      rest = rest.replace(re, " ");
      break;
    }
  }

  for (const [value, re] of GOOD_FOR_WORDS) {
    if (re.test(rest)) {
      q.goodFor = value;
      rest = rest.replace(new RegExp(re.source, "gi"), " ");
      break;
    }
  }
  const dishes = rest.match(DISHES)?.map((d) => d.toLowerCase().replace(/s$/, ""));
  if (dishes?.length) {
    q.category = "Restaurant";
    rest = rest.replace(DISHES, " ");
  }
  for (const [value, re] of CATEGORY_WORDS) {
    if (q.category && re.test(rest)) {
      rest = rest.replace(new RegExp(re.source, "gi"), " ");
      continue;
    }
    if (re.test(rest)) {
      q.category = value;
      rest = rest.replace(new RegExp(re.source, "gi"), " ");
      break;
    }
  }

  const words = rest
    .split(/\s+/)
    .map((w) => w.trim())
    .filter((w) => w.length > 1 && !FILLER.has(w));
  const searchWords = [...(dishes ?? []), ...words];
  if (searchWords.length) q.text = searchWords.join(" ");
  return q;
}
