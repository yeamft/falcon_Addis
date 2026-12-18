import { e as estimateStop, w as withCostDefaults } from "./trip-cost-vuQz_wOO.mjs";
import { a as useQuery } from "../_libs/tanstack__react-query.mjs";
import { checkApiHealth } from "./router-WmYntewz.mjs";
const SHELF_SIZE = 10;
const BUDGET_LIMIT_ETB = 300;
const byRating = (a, b) => b.reviewCount > 0 && a.reviewCount > 0 ? b.rating - a.rating : b.reviewCount - a.reviewCount;
const ofTypes = (items, types) => items.filter((d) => types.includes(d.type)).sort(byRating);
function cheapestPerPerson(d) {
  return estimateStop(d, withCostDefaults({ adults: 1, children: 0 })).min;
}
function buildHomeShelves(destinations, events) {
  const shelves = [
    {
      id: "popular",
      title: "Popular right now",
      subtitle: "The best-reviewed places in Addis",
      items: [...destinations].sort(byRating).slice(0, SHELF_SIZE)
    },
    {
      id: "eat",
      title: "Eat & drink",
      subtitle: "Restaurants and cafés",
      items: ofTypes(destinations, ["restaurant", "cafe"]).slice(0, SHELF_SIZE),
      quickCategory: "restaurants"
    },
    {
      id: "do",
      title: "Things to do",
      subtitle: "Museums, parks, pools, markets and more",
      items: ofTypes(destinations, [
        "museum",
        "park",
        "attraction",
        "market",
        "entertainment",
        "pool",
        "resort"
      ]).slice(0, SHELF_SIZE),
      quickCategory: "attractions"
    },
    {
      id: "stay",
      title: "Places to stay",
      subtitle: "Hotels and lodges",
      items: ofTypes(destinations, ["hotel"]).slice(0, SHELF_SIZE),
      quickCategory: "hotels"
    },
    {
      id: "budget",
      title: `Free or under ${BUDGET_LIMIT_ETB} ETB`,
      subtitle: "Cheapest cost per person",
      items: destinations.filter((d) => cheapestPerPerson(d) <= BUDGET_LIMIT_ETB).sort((a, b) => cheapestPerPerson(a) - cheapestPerPerson(b)).slice(0, SHELF_SIZE)
    },
    {
      id: "events",
      title: "Happening soon",
      subtitle: "Concerts, fairs and nights out",
      items: events.slice(0, SHELF_SIZE)
    }
  ];
  return shelves.filter((s) => s.items.length > 0);
}
function useApiHealth() {
  return useQuery({
    queryKey: ["api-health"],
    queryFn: checkApiHealth,
    staleTime: 3e4,
    retry: 1
  });
}
export {
  buildHomeShelves as b,
  cheapestPerPerson as c,
  useApiHealth as u
};
