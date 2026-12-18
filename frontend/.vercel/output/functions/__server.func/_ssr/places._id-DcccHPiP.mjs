import { r as reactExports, j as jsxRuntimeExports } from "../_libs/react.mjs";
import { L as Link, d as useNavigate } from "../_libs/tanstack__react-router.mjs";
import { t as toast } from "../_libs/sonner.mjs";
import { A as AppShell } from "./AppShell-D0X2hPyv.mjs";
import { i as cn } from "./dropdown-menu-YJIo7UPg.mjs";
import { p as placePriceLabel, T as TYPE_LABEL, m as spendPerPerson, h as formatRange, c as audienceLabel, l as priceTrust, g as formatPrice, a as PRICE_TRUST_LABEL } from "./pricing-aQ8NG905.mjs";
import { G as GOOD_FOR, a as GOOD_FOR_LABEL, P as PARKING_LABEL, W as WIFI_LABEL, v as verifiedDate } from "./visitor-info-Di2HtNxd.mjs";
import { Route$1 as Route$3, BRAND, useAppStore, useI18n, miniAppLink, apiClient } from "./router-WmYntewz.mjs";
import { R as ResponsiveLayout, d as WebPageShell, W as WebAppLayout, c as WebBreadcrumb } from "./layout-CWyEVFAI.mjs";
import { a as useQuery } from "../_libs/tanstack__react-query.mjs";
import { s as sharePlace, b as shareWhatsApp, a as shareTelegram } from "./share-Ctdk8riK.mjs";
import { u as usePlacesCatalog } from "./places-catalog-_5vlTjb0.mjs";
import { d as ArrowLeft, j as Bookmark, av as Share2, az as Star, ax as ShieldCheck, a9 as MapPin, aq as Route, x as CircleCheck, J as Download, o as CalendarDays, E as Clock, ag as Navigation, aQ as Wallet, aN as Users, q as Car, aS as Wifi, y as CircleDashed, al as Phone, g as BadgeCheck, T as Globe, Y as Info, h as Banknote, aP as UtensilsCrossed, aT as Wrench, s as Check, aU as X, ay as Sparkles, b as Armchair, a2 as Lightbulb, aH as TriangleAlert } from "../_libs/lucide-react.mjs";
import "../_runtime.mjs";
import "../_libs/tanstack__router-core.mjs";
import "../_libs/tanstack__history.mjs";
import "../_libs/seroval.mjs";
import "../_libs/cookie-es.mjs";
import "../_libs/seroval-plugins.mjs";
import "../_libs/react-dom.mjs";
import "util";
import "crypto";
import "async_hooks";
import "stream";
import "node:stream";
import "../_libs/isbot.mjs";
import "../_libs/radix-ui__react-tooltip.mjs";
import "../_libs/radix-ui__primitive.mjs";
import "../_libs/radix-ui__react-compose-refs.mjs";
import "../_libs/radix-ui__react-context.mjs";
import "../_libs/@radix-ui/react-dismissable-layer+[...].mjs";
import "../_libs/radix-ui__react-primitive.mjs";
import "../_libs/radix-ui__react-slot.mjs";
import "../_libs/@radix-ui/react-use-callback-ref+[...].mjs";
import "../_libs/@radix-ui/react-use-escape-keydown+[...].mjs";
import "../_libs/radix-ui__react-id.mjs";
import "../_libs/@radix-ui/react-use-layout-effect+[...].mjs";
import "../_libs/radix-ui__react-popper.mjs";
import "../_libs/floating-ui__react-dom.mjs";
import "../_libs/floating-ui__dom.mjs";
import "../_libs/floating-ui__core.mjs";
import "../_libs/floating-ui__utils.mjs";
import "../_libs/radix-ui__react-arrow.mjs";
import "../_libs/radix-ui__react-use-size.mjs";
import "../_libs/radix-ui__react-portal.mjs";
import "../_libs/radix-ui__react-presence.mjs";
import "../_libs/@radix-ui/react-use-controllable-state+[...].mjs";
import "../_libs/@radix-ui/react-visually-hidden+[...].mjs";
import "../_libs/radix-ui__react-dropdown-menu.mjs";
import "../_libs/radix-ui__react-menu.mjs";
import "../_libs/radix-ui__react-collection.mjs";
import "../_libs/radix-ui__react-direction.mjs";
import "../_libs/radix-ui__react-focus-guards.mjs";
import "../_libs/radix-ui__react-focus-scope.mjs";
import "../_libs/radix-ui__react-roving-focus.mjs";
import "../_libs/aria-hidden.mjs";
import "../_libs/react-remove-scroll.mjs";
import "tslib";
import "../_libs/react-remove-scroll-bar.mjs";
import "../_libs/react-style-singleton.mjs";
import "../_libs/get-nonce.mjs";
import "../_libs/use-sidecar.mjs";
import "../_libs/use-callback-ref.mjs";
import "../_libs/clsx.mjs";
import "../_libs/tailwind-merge.mjs";
import "../_libs/tanstack__query-core.mjs";
import "../_libs/radix-ui__react-avatar.mjs";
import "../_libs/@radix-ui/react-use-is-hydrated+[...].mjs";
import "../_libs/use-sync-external-store.mjs";
import "./dashboard-routes-CUIWJPi0.mjs";
const PLACE_PROFILES = {
  "yod-abyssinia": {
    menu: [
      {
        category: "Sharing platters",
        name: "Yod Special Beyaynetu",
        description: "Mixed wot for 2–3",
        priceEtb: 890,
        tags: ["signature"]
      },
      {
        category: "Sharing platters",
        name: "Vegetarian fasting platter",
        priceEtb: 650,
        tags: ["fasting-friendly"]
      },
      { category: "Mains", name: "Tibs (beef or lamb)", priceEtb: 520 },
      { category: "Mains", name: "Doro wat", priceEtb: 480 },
      { category: "Drinks", name: "St. George / Dashen beer", priceEtb: 85 },
      { category: "Drinks", name: "Honey wine (tej)", priceEtb: 120 },
      { category: "Drinks", name: "Fresh juice", priceEtb: 95 }
    ],
    services: [
      { name: "Dine-in", detail: "Traditional mesob seating & shared platters", available: true },
      { name: "Live entertainment", detail: "Azmari music nightly from ~20:00", available: true },
      { name: "Group bookings", detail: "Tables for 8–20 with advance notice", available: true },
      { name: "Private events", detail: "Half-hall buyouts on quiet nights", available: true },
      { name: "Takeaway", detail: "Limited — call ahead", available: false },
      { name: "Delivery", detail: "Not offered", available: false }
    ],
    vibe: {
      crowd: "Lively — groups and celebrations",
      noise: "Live music evenings",
      atmosphere: "Traditional cultural dining, colorful decor",
      music: "Azmari live music nightly from ~20:00",
      bestFor: ["Cultural night out", "Groups", "Visitors", "Live music"]
    },
    dressCode: "Smart casual — no strict code",
    fastingFriendly: true,
    groupFriendly: true
  },
  "kaldis-bole": {
    menu: [
      { category: "Coffee", name: "Macchiato", priceEtb: 45 },
      { category: "Coffee", name: "Pour-over (single origin)", priceEtb: 95, tags: ["signature"] },
      { category: "Coffee", name: "Iced latte", priceEtb: 75 },
      { category: "Pastries", name: "Croissant", priceEtb: 65 },
      { category: "Pastries", name: "Local honey cake", priceEtb: 85 },
      { category: "Light bites", name: "Avocado toast", priceEtb: 180 },
      {
        category: "Light bites",
        name: "Shiro breakfast wrap",
        priceEtb: 120,
        tags: ["fasting-friendly"]
      }
    ],
    services: [
      { name: "Dine-in", detail: "Ground floor + upstairs study area", available: true },
      { name: "Wi‑Fi workspace", detail: "Reliable internet for remote work", available: true },
      { name: "Takeaway", detail: "Coffee & pastries to go", available: true },
      { name: "Meeting nook", detail: "Small tables for 2–4", available: true },
      { name: "Delivery", detail: "Partner apps vary by area", available: false }
    ],
    fastingFriendly: true,
    groupFriendly: false
  },
  "sky-lounge": {
    menu: [
      { category: "Small plates", name: "Samosas & dips", priceEtb: 280 },
      { category: "Mains", name: "Grilled sea bass", priceEtb: 780 },
      { category: "Mains", name: "Rooftop burger", priceEtb: 520 },
      { category: "Cocktails", name: "Sunset spritz", priceEtb: 350, tags: ["signature"] },
      { category: "Cocktails", name: "Gin & tonic", priceEtb: 280 },
      { category: "Wine", name: "House wine (glass)", priceEtb: 320 }
    ],
    services: [
      { name: "Rooftop dining", detail: "Sunset priority seating", available: true },
      { name: "Bar & cocktails", detail: "Full cocktail menu until 02:00", available: true },
      { name: "Reservations", detail: "Recommended weekends", available: true },
      { name: "Private corner", detail: "Booths for 4–6", available: true },
      { name: "Valet parking", detail: "Hotel guests — ask reception", available: true }
    ],
    dressCode: "Smart casual — no sportswear on rooftop",
    groupFriendly: true
  },
  "garden-cafe": {
    menu: [
      { category: "Coffee", name: "Garden macchiato", priceEtb: 55 },
      { category: "Brunch", name: "Full breakfast plate", priceEtb: 220 },
      { category: "Brunch", name: "Fasting platter", priceEtb: 165, tags: ["fasting-friendly"] },
      { category: "Juices", name: "Seasonal fresh juice", priceEtb: 80 },
      { category: "Pastries", name: "Daily bake", priceEtb: 70 }
    ],
    services: [
      { name: "Courtyard seating", detail: "Garden tables — best in dry season", available: true },
      { name: "Brunch service", detail: "Sat–Sun 09:00–14:00", available: true },
      { name: "Private hire", detail: "Small events up to 30 guests", available: true },
      { name: "Takeaway", detail: "Coffee only", available: true }
    ],
    vibe: {
      atmosphere: "Hidden walled garden — quiet escape",
      bestFor: ["Brunch", "Dates", "Reading", "Small groups"]
    },
    fastingFriendly: true
  },
  "national-museum": {
    menu: [
      { category: "Tickets", name: "Adult entry", priceEtb: 250 },
      { category: "Tickets", name: "Student / local ID", priceEtb: 100 },
      { category: "Tickets", name: "Children under 12", priceEtb: 50 },
      { category: "Extras", name: "Guided tour (1 hr)", priceEtb: 200 },
      { category: "Extras", name: "Lucy gallery audio guide", priceEtb: 80 },
      { category: "Café", name: "Museum café sandwich", priceEtb: 120 },
      { category: "Shop", name: "Souvenir coffee & gifts", priceEtb: 60 }
    ],
    services: [
      { name: "Exhibitions", detail: "Lucy, ethnographic & art halls", available: true },
      { name: "Guided tours", detail: "English & Amharic — book at desk", available: true },
      { name: "Gift shop", detail: "Books, replicas, postcards", available: true },
      { name: "Museum café", detail: "Light lunch & coffee", available: true },
      { name: "Parking", detail: "Street parking nearby", available: true },
      { name: "Accessibility", detail: "Main galleries street-level", available: true }
    ],
    menuNote: "Closed Monday. Last entry 16:30.",
    goodToKnow: ["Allow 2–3 hours for full visit", "Photography rules vary by gallery"]
  },
  "entoto-park": {
    menu: [
      { category: "Entry", name: "Park day pass", priceEtb: 50 },
      { category: "Activities", name: "Horse riding (30 min)", priceEtb: 350 },
      { category: "Activities", name: "Zipline session", priceEtb: 400 },
      { category: "Food", name: "Picnic kit (basic)", priceEtb: 280 },
      { category: "Food", name: "Park restaurant platter", priceEtb: 450 },
      { category: "Drinks", name: "Coffee at viewpoint kiosk", priceEtb: 45 }
    ],
    services: [
      { name: "Walking trails", detail: "Marked paths & forest loops", available: true },
      { name: "Viewpoints", detail: "City panorama on clear days", available: true },
      { name: "Adventure activities", detail: "Zipline, horses — weekend queues", available: true },
      { name: "On-site restaurant", detail: "Casual meals near entrance", available: true },
      { name: "Event grounds", detail: "Concerts & festivals seasonally", available: true }
    ],
    goodToKnow: ["Best views before 11:00 or after 16:00", "Wear layers — hill can be cool"]
  },
  "merkato-spice": {
    menu: [
      { category: "Spices", name: "Berbere (per kg)", priceEtb: 180 },
      { category: "Spices", name: "Mitmita (per 100g)", priceEtb: 45 },
      { category: "Coffee", name: "Green coffee (unroasted)", priceEtb: 120 },
      { category: "Food stalls", name: "Street snack plate", priceEtb: 80 },
      { category: "Food stalls", name: "Fresh juice", priceEtb: 40 },
      { category: "Textiles", name: "Cotton shawl (bargain)", priceEtb: 250 }
    ],
    services: [
      {
        name: "Spice vendors",
        detail: "Hundreds of stalls — scout guide recommended",
        available: true
      },
      { name: "Coffee sourcing", detail: "Green & roasted beans", available: true },
      { name: "Textiles & goods", detail: "Fabric, baskets, household items", available: true },
      { name: "Street food", detail: "Try with reputable stall scouts", available: true },
      { name: "Bargaining", detail: "Expected — start below asking price", available: true }
    ],
    menuNote: "Prices vary by stall. Go with a scout for tricky navigation.",
    goodToKnow: ["Keep valuables secure in crowds", "Morning is less crowded than afternoon"]
  },
  tomoca: {
    menu: [
      { category: "Coffee", name: "Macchiato (standing)", priceEtb: 35 },
      { category: "Coffee", name: "Dark roast cup", priceEtb: 40 },
      { category: "Pastries", name: "Dabo (bread roll)", priceEtb: 25 },
      { category: "Pastries", name: "Biscotti pack", priceEtb: 55 }
    ],
    services: [
      { name: "Historic roastery", detail: "Standing bar since 1953", available: true },
      { name: "Retail beans", detail: "Packed coffee to take home", available: true },
      { name: "Quick service", detail: "In-and-out — no table service", available: true }
    ],
    vibe: {
      crowd: "Packed — locals & tourists",
      atmosphere: "Historic Piazza institution",
      bestFor: ["Coffee purists", "Quick stop", "Culture"]
    }
  },
  "addis-university-cafe": {
    menu: [
      { category: "Coffee", name: "Macchiato", priceEtb: 35 },
      { category: "Coffee", name: "Tea", priceEtb: 25 },
      { category: "Meals", name: "Student lunch platter", priceEtb: 95 },
      { category: "Meals", name: "Fasting plate", priceEtb: 75, tags: ["fasting-friendly"] },
      { category: "Snacks", name: "Samosa (2 pcs)", priceEtb: 30 }
    ],
    services: [
      { name: "Study space", detail: "Upstairs room — quiet hours 14:00–17:00", available: true },
      { name: "Wi‑Fi", detail: "Student-friendly — password at counter", available: true },
      { name: "Affordable meals", detail: "Daily lunch specials", available: true },
      { name: "Group tables", detail: "Project meetups welcome", available: true }
    ],
    fastingFriendly: true
  },
  "sheraton-lounge": {
    menu: [
      { category: "Starters", name: "Soup du jour", priceEtb: 280 },
      { category: "Mains", name: "Filet with seasonal vegetables", priceEtb: 1450 },
      { category: "Mains", name: "Ethiopian tasting trio", priceEtb: 980 },
      { category: "Mains", name: "Pasta of the day", priceEtb: 620 },
      { category: "Cocktails", name: "Signature old fashioned", priceEtb: 420 },
      { category: "Wine", name: "Premium wine selection", priceEtb: 380 },
      { category: "Desserts", name: "Chocolate fondant", priceEtb: 320 }
    ],
    services: [
      { name: "Fine dining", detail: "Full service lunch & dinner", available: true },
      { name: "Lounge bar", detail: "Cocktails & light bites", available: true },
      { name: "Live piano", detail: "Fri–Sat evenings", available: true },
      { name: "Room service", detail: "Hotel guests 24/7", available: true },
      { name: "Business meetings", detail: "Private salon on request", available: true },
      { name: "Valet", detail: "Hotel parking", available: true }
    ],
    dressCode: "Smart casual — jacket appreciated evenings",
    groupFriendly: true
  },
  "jazz-night": {
    menu: [
      { category: "Entry", name: "General admission", priceEtb: 500 },
      {
        category: "Entry",
        name: "Reserved table (2)",
        description: "Includes one drink",
        priceEtb: 850
      },
      { category: "Drinks", name: "Cocktails", priceEtb: 280 },
      { category: "Drinks", name: "Wine by glass", priceEtb: 320 },
      { category: "Food", name: "Light platter", priceEtb: 350 }
    ],
    services: [
      { name: "Live jazz", detail: "Ethio-jazz tribute performances", available: true },
      { name: "Table service", detail: "Limited seating — arrive by 19:30", available: true },
      { name: "Bar", detail: "Full bar until close", available: true },
      { name: "Coat check", detail: "Basement venue — Ghion Hotel", available: true }
    ],
    menuNote: "Doors 20:00. Cash or TeleBirr at door.",
    goodToKnow: ["Entrance through Ghion Hotel basement", "No re-entry after 22:00"]
  },
  "rooftop-mix": {
    menu: [
      { category: "Entry", name: "General admission", priceEtb: 300 },
      { category: "Entry", name: "VIP terrace", description: "Fast lane + drink", priceEtb: 550 },
      { category: "Drinks", name: "Cocktails", priceEtb: 250 },
      { category: "Drinks", name: "Beer", priceEtb: 90 },
      { category: "Food", name: "Slider trio", priceEtb: 280 }
    ],
    services: [
      { name: "DJ sets", detail: "Sunset to midnight sessions", available: true },
      { name: "Rooftop terrace", detail: "Skyline views — arrive before sunset", available: true },
      { name: "VIP area", detail: "Reserved couches", available: true },
      { name: "Security check", detail: "ID may be requested", available: true }
    ],
    goodToKnow: ["Saturday peak — Uber drop at Medhanealem", "Weather may move party indoors"]
  }
};
function curatedDetails(d) {
  const profile = PLACE_PROFILES[d.id];
  if (!profile) return null;
  const vibe = profile.vibe && Object.values(profile.vibe).some(Boolean) ? profile.vibe : void 0;
  const seating = profile.seating && Object.values(profile.seating).some(Boolean) ? profile.seating : void 0;
  return {
    menu: profile.menu ?? [],
    menuNote: profile.menuNote,
    services: profile.services ?? [],
    vibe,
    seating,
    goodToKnow: profile.goodToKnow ?? [],
    dressCode: profile.dressCode
  };
}
function menuByCategory(menu) {
  return menu.reduce((acc, item) => {
    (acc[item.category] ??= []).push(item);
    return acc;
  }, {});
}
function googleMapsHref(d) {
  const query = d.placeholderInfo ? `${d.name}, ${d.neighborhood}, Addis Ababa` : `${d.lat},${d.lng}`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
function PlaceDetailExtras({
  place,
  details,
  variant
}) {
  const web = variant === "web";
  const card = web ? "web-card p-6" : "rounded-2xl bg-card p-4 ring-1 ring-border";
  const title = web ? "web-section-title flex items-center gap-2" : "flex items-center gap-2 font-display text-base font-bold";
  const muted = web ? "text-[var(--web-muted)]" : "text-muted-foreground";
  const strong = web ? "text-[var(--web-brown-dark)]" : "text-foreground";
  const menuGroups = Object.entries(menuByCategory(details.menu));
  const menuTitle = place.type === "event" ? "Tickets & extras" : place.type === "museum" ? "Entry & extras" : "Menu";
  const vibeRows = details.vibe ? [
    ["Crowd", details.vibe.crowd],
    ["Noise", details.vibe.noise],
    ["Atmosphere", details.vibe.atmosphere],
    ["Music", details.vibe.music]
  ].filter(([, v]) => v) : [];
  const seatingRows = details.seating ? [
    ["Indoor", details.seating.indoor],
    ["Outdoor", details.seating.outdoor],
    ["Capacity", details.seating.capacity],
    ["Reservations", details.seating.reservations],
    ["Wait time", details.seating.waitTime]
  ].filter(([, v]) => v) : [];
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: web ? "grid gap-5 md:grid-cols-2" : "space-y-4", children: [
    menuGroups.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: `${card} ${web ? "md:col-span-2" : ""}`, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("h3", { className: title, children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(UtensilsCrossed, { className: "h-5 w-5 text-[var(--web-brown)]" }),
        menuTitle
      ] }),
      details.menuNote && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: `mt-1 text-xs ${muted}`, children: details.menuNote }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: `mt-4 ${web ? "grid gap-x-10 gap-y-6 lg:grid-cols-2" : "space-y-5"}`, children: menuGroups.map(([category, items]) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: `text-xs font-bold uppercase tracking-wider ${muted}`, children: category }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "ul",
          {
            className: `mt-2 divide-y ${web ? "divide-[var(--web-border)]" : "divide-border"}`,
            children: items.map((item) => /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { className: "flex items-start justify-between gap-4 py-2.5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: `text-sm font-medium ${strong}`, children: [
                  item.name,
                  item.tags?.includes("signature") && /* @__PURE__ */ jsxRuntimeExports.jsx(Tag, { tone: "tan", children: "Popular" }),
                  item.tags?.includes("fasting-friendly") && /* @__PURE__ */ jsxRuntimeExports.jsx(Tag, { tone: "olive", children: "Fasting" })
                ] }),
                item.description && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: `mt-0.5 text-xs ${muted}`, children: item.description })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: `shrink-0 text-sm font-semibold tabular-nums ${strong}`, children: [
                item.priceEtb.toLocaleString("en-US"),
                " ETB"
              ] })
            ] }, item.name))
          }
        )
      ] }, category)) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: `mt-4 text-xs ${muted}`, children: "Menu prices are from our last visit; confirm with staff." })
    ] }),
    details.services.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: card, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("h3", { className: title, children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Wrench, { className: "h-5 w-5 text-[var(--web-olive)]" }),
        "Services"
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "mt-4 space-y-3", children: details.services.map((svc) => /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { className: "flex gap-3 text-sm", children: [
        svc.available ? /* @__PURE__ */ jsxRuntimeExports.jsx(
          Check,
          {
            className: "mt-0.5 h-4 w-4 shrink-0 text-[var(--web-olive)]",
            "aria-label": "Available"
          }
        ) : /* @__PURE__ */ jsxRuntimeExports.jsx(
          X,
          {
            className: "mt-0.5 h-4 w-4 shrink-0 text-muted-foreground/60",
            "aria-label": "Not available"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: `font-medium ${svc.available ? strong : muted}`, children: svc.name }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: `text-xs ${muted}`, children: svc.detail })
        ] })
      ] }, svc.name)) })
    ] }),
    (vibeRows.length > 0 || seatingRows.length > 0 || details.dressCode) && /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: card, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("h3", { className: title, children: [
        vibeRows.length > 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { className: "h-5 w-5 text-[var(--web-olive)]" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Armchair, { className: "h-5 w-5 text-[var(--web-tan)]" }),
        "Atmosphere & seating"
      ] }),
      details.seating?.summary && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: `mt-2 text-sm ${strong}`, children: details.seating.summary }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("dl", { className: "mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm", children: [
        ...vibeRows,
        ...seatingRows,
        ...details.dressCode ? [["Dress code", details.dressCode]] : []
      ].map(([k, v]) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "contents", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("dt", { className: `font-medium ${muted}`, children: k }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("dd", { className: strong, children: v })
      ] }, k)) }),
      details.vibe?.bestFor && details.vibe.bestFor.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-4 flex flex-wrap gap-2", children: details.vibe.bestFor.map((tag) => /* @__PURE__ */ jsxRuntimeExports.jsx(
        "span",
        {
          className: web ? "web-pill !py-1 !text-xs" : "rounded-full bg-secondary px-3 py-1 text-xs font-medium",
          children: tag
        },
        tag
      )) })
    ] }),
    details.goodToKnow.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: card, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("h3", { className: title, children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Lightbulb, { className: "h-5 w-5 text-[var(--web-tan)]" }),
        "Good to know"
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: `mt-3 list-disc space-y-2 pl-5 text-sm ${muted}`, children: details.goodToKnow.map((tip) => /* @__PURE__ */ jsxRuntimeExports.jsx("li", { children: tip }, tip)) })
    ] })
  ] });
}
function Tag({ tone, children }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    "span",
    {
      className: `ml-2 rounded px-1.5 py-0.5 align-middle text-[10px] font-bold uppercase ${tone === "tan" ? "bg-[var(--web-tan)]/20 text-[var(--web-tan)]" : "bg-[var(--web-olive)]/15 text-[var(--web-olive)]"}`,
      children
    }
  );
}
function PhotoCredit({
  place,
  index = 0,
  className
}) {
  const credit = place.imageCredits?.[index];
  if (!credit) return null;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: cn("text-xs", className), children: [
    "Photo:",
    " ",
    /* @__PURE__ */ jsxRuntimeExports.jsx("a", { href: credit.page, target: "_blank", rel: "noopener noreferrer", className: "underline", children: credit.author }),
    " ",
    "· ",
    credit.license
  ] });
}
const SOURCE_LABEL = {
  overture: { name: "Overture Maps Foundation", href: "https://overturemaps.org" }
};
function linkLabel(url) {
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\./, "");
    return host.endsWith("facebook.com") || host.endsWith("instagram.com") ? host : host + (u.pathname.length > 1 ? "/…" : "");
  } catch {
    return url;
  }
}
function PlaceContact({
  place,
  variant
}) {
  const source = place.source ? SOURCE_LABEL[place.source] : void 0;
  if (!place.phone && !place.website && !place.address && !source) return null;
  const web = variant === "web";
  const row = cn(
    "flex items-start gap-3",
    web ? "text-[15px] text-[var(--web-brown-dark)]" : "text-sm"
  );
  const icon = cn("mt-0.5 h-4 w-4 shrink-0", web ? "text-[var(--web-tan)]" : "text-primary");
  const link = cn(
    "break-all underline-offset-2 hover:underline",
    web ? "text-[var(--web-tan)]" : "text-primary"
  );
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3", children: [
    place.phone && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: row, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Phone, { className: icon }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("a", { href: `tel:${place.phone.replace(/[^\d+]/g, "")}`, className: link, children: place.phone }),
      place.phoneVerifiedAt && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "inline-flex items-center gap-1 rounded-full bg-[#e7f2ee] px-2 py-0.5 text-xs font-medium text-[#2f7d62]", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(BadgeCheck, { className: "h-3.5 w-3.5" }),
        " Verified"
      ] })
    ] }),
    place.website && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: row, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Globe, { className: icon }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("a", { href: place.website, target: "_blank", rel: "noopener noreferrer", className: link, children: linkLabel(place.website) })
    ] }),
    place.address && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: row, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(MapPin, { className: icon }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: place.address })
    ] }),
    source && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: cn("text-xs", web ? "text-[var(--web-muted)]" : "text-muted-foreground"), children: [
      "Listing details from",
      " ",
      /* @__PURE__ */ jsxRuntimeExports.jsx("a", { href: source.href, target: "_blank", rel: "noopener noreferrer", className: "underline", children: source.name }),
      place.sourceLicense ? ` (${place.sourceLicense})` : "",
      "."
    ] })
  ] });
}
function PlaceFacts({ place, variant }) {
  const web = variant === "web";
  const spend = place.type === "event" ? null : spendPerPerson(place);
  const goodFor = GOOD_FOR.filter((g) => place.goodFor?.includes(g));
  const muted = web ? "text-[var(--web-muted)]" : "text-muted-foreground";
  const icon = cn("mt-0.5 h-4 w-4 shrink-0", web ? "text-[var(--web-tan)]" : "text-primary");
  const row = cn(
    "flex items-start gap-3",
    web ? "text-[15px] text-[var(--web-brown-dark)]" : "text-sm"
  );
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3", children: [
    spend && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: row, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Wallet, { className: icon }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
        spend.max === 0 ? "Free to visit" : `${formatRange(spend)} per person`,
        spend.estimated && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: cn("ml-1.5 text-xs", muted), children: "(estimate)" })
      ] })
    ] }),
    goodFor.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: row, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Users, { className: icon }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-wrap gap-1.5", children: goodFor.map((g) => /* @__PURE__ */ jsxRuntimeExports.jsx(
        "span",
        {
          className: cn(
            "rounded-full px-2.5 py-0.5 text-xs font-medium",
            web ? "bg-[var(--web-cream,#f6efe6)] text-[var(--web-brown-dark)] ring-1 ring-[var(--web-border)]" : "bg-secondary text-foreground"
          ),
          children: GOOD_FOR_LABEL[g]
        },
        g
      )) })
    ] }),
    place.parking && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: row, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Car, { className: icon }),
      PARKING_LABEL[place.parking]
    ] }),
    place.wifi && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: row, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Wifi, { className: icon }),
      WIFI_LABEL[place.wifi]
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: cn("flex items-center gap-2 text-xs", muted), children: place.lastVerifiedAt ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "h-3.5 w-3.5 text-[#2f7d62]" }),
      "Checked by our team on ",
      verifiedDate(place.lastVerifiedAt)
    ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(CircleDashed, { className: "h-3.5 w-3.5" }),
      "Not yet verified by our team"
    ] }) })
  ] });
}
const TRUST_STYLE = {
  verified: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-400",
  owner_reported: "bg-sky-500/12 text-sky-700 dark:text-sky-400",
  unverified: "bg-muted text-muted-foreground",
  stale: "bg-amber-500/15 text-amber-700 dark:text-amber-400"
};
function PlacePriceList({ place, variant }) {
  const web = variant === "web";
  const muted = web ? "text-[var(--web-muted)]" : "text-muted-foreground";
  const strong = web ? "text-[var(--web-brown-dark)]" : "text-foreground";
  const divider = web ? "divide-[var(--web-border)]" : "divide-border";
  const prices = place.prices ?? [];
  const required = prices.filter((p) => !p.isOptional);
  const extras = prices.filter((p) => p.isOptional);
  if (prices.length === 0) {
    const label = placePriceLabel(place);
    return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: `flex items-start gap-3 ${muted}`, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Info, { className: "mt-0.5 h-4 w-4 shrink-0" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-sm", children: [
        label === "Price not listed" ? "This place hasn't listed its prices yet." : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
          "No listed prices yet. Typical spend is about",
          " ",
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: `font-semibold ${strong}`, children: label.replace(/^Est\. /, "") }),
          ", an estimate from similar places."
        ] }),
        " ",
        "Know the real price? Use “Report a problem” below."
      ] })
    ] });
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-5", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      PriceRows,
      {
        prices: required,
        variant,
        muted,
        strong,
        divider
      }
    ),
    extras.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: `mb-1 text-xs font-semibold uppercase tracking-wide ${muted}`, children: "Optional extras" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        PriceRows,
        {
          prices: extras,
          variant,
          muted,
          strong,
          divider
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: `flex items-center gap-1.5 text-xs ${muted}`, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Banknote, { className: "h-3.5 w-3.5" }),
      "Prices in Ethiopian birr. They change often; confirm at the venue."
    ] })
  ] });
}
function PriceRows({
  prices,
  muted,
  strong,
  divider
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: `divide-y ${divider}`, children: prices.map((p) => {
    const audience = audienceLabel(p.audience);
    const trust = priceTrust(p);
    const weekend = p.weekendMinPrice != null && p.pricingType !== "FREE" ? formatPrice(p, true) : null;
    return /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "li",
      {
        className: "flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: `text-sm font-semibold ${strong}`, children: [
              p.label,
              audience && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: `font-normal ${muted}`, children: [
                " · ",
                audience
              ] })
            ] }),
            p.notes && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: `mt-0.5 text-xs ${muted}`, children: p.notes }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "span",
              {
                className: `mt-1.5 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${TRUST_STYLE[trust]}`,
                children: [
                  trust === "verified" && /* @__PURE__ */ jsxRuntimeExports.jsx(BadgeCheck, { className: "h-3 w-3" }),
                  PRICE_TRUST_LABEL[trust]
                ]
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "shrink-0 text-right", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: `text-sm font-bold ${strong}`, children: formatPrice(p) }),
            weekend && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: `text-xs ${muted}`, children: [
              "Weekends: ",
              weekend
            ] })
          ] })
        ]
      },
      p.id
    );
  }) });
}
const dateFmt = new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" });
function PlaceReviews({
  place,
  reviews,
  variant,
  onPosted
}) {
  const { user, addReview } = useAppStore();
  const [text, setText] = reactExports.useState("");
  const [rating, setRating] = reactExports.useState(0);
  const [showAll, setShowAll] = reactExports.useState(false);
  const web = variant === "web";
  const muted = web ? "text-[var(--web-muted)]" : "text-muted-foreground";
  const strong = web ? "text-[var(--web-brown-dark)]" : "text-foreground";
  const card = web ? "web-card p-5" : "rounded-2xl bg-card p-4 ring-1 ring-border";
  const shown = showAll ? reviews : reviews.slice(0, web ? 6 : 3);
  const submit = () => {
    if (!rating || text.trim().length < 3) return;
    addReview({ placeId: place.id, author: user?.name ?? "Guest", text: text.trim(), rating });
    setText("");
    setRating(0);
    toast.success("Thanks, your review is posted");
    window.setTimeout(() => onPosted?.(), 800);
  };
  const form = /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: `${card} space-y-3`, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: `font-semibold ${strong}`, children: "Write a review" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex gap-1", role: "radiogroup", "aria-label": "Your rating", children: [1, 2, 3, 4, 5].map((n) => /* @__PURE__ */ jsxRuntimeExports.jsx(
      "button",
      {
        type: "button",
        role: "radio",
        "aria-checked": rating === n,
        "aria-label": `${n} star${n > 1 ? "s" : ""}`,
        onClick: () => setRating(n),
        className: "rounded p-0.5 transition hover:scale-110",
        children: /* @__PURE__ */ jsxRuntimeExports.jsx(
          Star,
          {
            className: `h-6 w-6 ${n <= rating ? "fill-amber-500 text-amber-500" : "text-muted-foreground/35"}`
          }
        )
      },
      n
    )) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "textarea",
      {
        value: text,
        onChange: (e) => setText(e.target.value),
        placeholder: "What should visitors know? Food, prices, how to find it…",
        rows: web ? 5 : 3,
        maxLength: 2e3,
        className: web ? "w-full resize-none rounded-lg border border-[var(--web-border)] bg-[var(--web-bg)] px-3 py-2.5 text-sm outline-none focus:border-[var(--web-tan)] focus:ring-[3px] focus:ring-[var(--web-tan)]/15" : "w-full resize-none rounded-lg border border-border bg-background px-3 py-2 text-sm"
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "button",
      {
        type: "button",
        disabled: !rating || text.trim().length < 3,
        onClick: submit,
        className: web ? "web-btn-primary w-full disabled:opacity-50" : "w-full rounded-lg bg-primary px-3 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-50",
        children: "Post review"
      }
    ),
    !user && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: `text-xs ${muted}`, children: "Sign in so your review is shared with everyone." })
  ] });
  const list = reviews.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: `${card} flex flex-col items-center py-10 text-center`, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(Star, { className: `h-8 w-8 ${muted} opacity-50` }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: `mt-3 font-medium ${strong}`, children: "No reviews yet" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: `mt-1 text-sm ${muted}`, children: "Be the first to share a useful tip." })
  ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3", children: [
    shown.map((r) => /* @__PURE__ */ jsxRuntimeExports.jsxs("article", { className: card, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start justify-between gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: `font-semibold ${strong}`, children: r.author }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: `text-xs ${muted}`, children: [
            dateFmt.format(new Date(r.createdAt)),
            r.pending && " · saving…"
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Stars, { value: r.rating })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: `mt-2 text-sm leading-relaxed ${muted}`, children: r.text })
    ] }, r.key)),
    reviews.length > shown.length && /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "button",
      {
        type: "button",
        onClick: () => setShowAll(true),
        className: `w-full text-sm font-semibold ${web ? "text-[var(--web-tan)]" : "text-primary"} hover:underline`,
        children: [
          "Show all ",
          reviews.length,
          " reviews"
        ]
      }
    )
  ] });
  return web ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]", children: [
    list,
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "lg:sticky lg:top-32 lg:self-start", children: form })
  ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3", children: [
    list,
    form
  ] });
}
function Stars({ value, size = "h-4 w-4" }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "flex shrink-0 gap-0.5", "aria-label": `${value} out of 5 stars`, children: [1, 2, 3, 4, 5].map((n) => /* @__PURE__ */ jsxRuntimeExports.jsx(
    Star,
    {
      className: `${size} ${n <= Math.round(value) ? "fill-amber-500 text-amber-500" : "text-muted-foreground/30"}`
    },
    n
  )) });
}
const ISSUE_TYPES = [
  { value: "price", label: "Price is wrong" },
  { value: "hours", label: "Opening hours are wrong" },
  { value: "navigation", label: "Hard to find / wrong location" },
  { value: "closed", label: "Closed for good" },
  { value: "other", label: "Something else" }
];
function ReportIssueForm({
  placeId,
  variant
}) {
  const { user, reportIssue } = useAppStore();
  const [open, setOpen] = reactExports.useState(false);
  const [type, setType] = reactExports.useState("price");
  const [message, setMessage] = reactExports.useState("");
  const web = variant === "web";
  const muted = web ? "text-[var(--web-muted)]" : "text-muted-foreground";
  const field = web ? "w-full rounded-lg border border-[var(--web-border)] bg-[var(--web-bg)] px-3 py-2 text-sm outline-none focus:border-[var(--web-tan)]" : "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm";
  if (!open) {
    return /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "button",
      {
        type: "button",
        onClick: () => setOpen(true),
        className: `flex w-full items-center justify-center gap-2 rounded-xl border border-dashed py-3.5 text-sm transition ${muted} ${web ? "border-[var(--web-border)] hover:border-[var(--web-tan)] hover:bg-[var(--web-surface)]" : "border-border"}`,
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(TriangleAlert, { className: "h-4 w-4" }),
          "Report a problem with this listing"
        ]
      }
    );
  }
  const send = () => {
    if (message.trim().length < 3) return;
    reportIssue(placeId, type, message.trim());
    toast.success("Thanks! A scout will check it.");
    setMessage("");
    setOpen(false);
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      className: web ? "web-card space-y-3 p-5" : "space-y-3 rounded-2xl bg-card p-4 ring-1 ring-border",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-semibold", children: "Report a problem" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", onClick: () => setOpen(false), "aria-label": "Close", className: muted, children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "h-4 w-4" }) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "block text-sm", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: `mb-1 block text-xs font-medium ${muted}`, children: "What's wrong?" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "select",
            {
              value: type,
              onChange: (e) => setType(e.target.value),
              className: field,
              children: ISSUE_TYPES.map((t) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: t.value, children: t.label }, t.value))
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "block text-sm", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: `mb-1 block text-xs font-medium ${muted}`, children: "Details" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "textarea",
            {
              value: message,
              onChange: (e) => setMessage(e.target.value),
              rows: 3,
              maxLength: 1e3,
              placeholder: type === "price" ? "e.g. Entrance is 150 ETB now, not 100" : "What did you notice?",
              className: `${field} resize-none`
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            disabled: message.trim().length < 3,
            onClick: send,
            className: web ? "web-btn-primary w-full disabled:opacity-50" : "w-full rounded-lg bg-primary py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-50",
            children: "Send report"
          }
        ),
        !user && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: `text-xs ${muted}`, children: "Sign in to send reports." })
      ]
    }
  );
}
function PlaceDetailBookingPanel({
  d,
  rating,
  reviewCount,
  isSaved,
  mapsHref,
  onSave,
  onShare,
  onCheckIn,
  onAddToTrip,
  onShowReviews,
  labels
}) {
  const price = placePriceLabel(d);
  const isEstimate = price.startsWith("Est.");
  const showLiveInfo = !d.placeholderInfo;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "web-card overflow-hidden md:sticky md:top-[8.5rem]", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3 px-5 pt-5 pb-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "web-eyebrow", children: [
        d.cuisine ?? TYPE_LABEL[d.type],
        " · ",
        d.neighborhood
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "font-display text-2xl font-bold leading-tight tracking-tight text-[var(--web-brown-dark)] xl:text-[1.75rem]", children: d.name }),
      d.tagline && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm leading-relaxed text-[var(--web-muted)]", children: d.tagline }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: onShowReviews,
            className: "flex items-center gap-2 rounded-lg bg-[var(--web-bg)] px-2.5 py-1.5 text-sm transition hover:bg-[var(--web-surface)]",
            children: reviewCount > 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-bold text-[var(--web-brown-dark)]", children: rating.toFixed(1) }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(Stars, { value: rating, size: "h-3.5 w-3.5" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs text-[var(--web-muted)]", children: [
                reviewCount.toLocaleString(),
                " review",
                reviewCount === 1 ? "" : "s"
              ] })
            ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-medium text-[var(--web-muted)]", children: "New · no reviews yet" })
          }
        ),
        d.scoutVerified && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "web-badge web-badge-olive", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(ShieldCheck, { className: "h-3 w-3" }),
          "Scout verified"
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "border-t border-[var(--web-border)] px-5 py-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "web-eyebrow", children: d.type === "event" ? "Entry" : isEstimate ? "Typical spend" : "Price" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-0.5 text-xl font-bold text-[var(--web-brown-dark)]", children: isEstimate ? price.replace(/^Est\. /, "~") : price }),
      isEstimate && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-[var(--web-muted)]", children: "Estimate. This place hasn't listed prices yet." }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("ul", { className: "mt-4 space-y-3 text-sm", children: [
        d.type === "event" && d.eventDate && /* @__PURE__ */ jsxRuntimeExports.jsx(InfoLine, { icon: /* @__PURE__ */ jsxRuntimeExports.jsx(CalendarDays, { className: "h-4 w-4" }), title: d.eventDate }),
        showLiveInfo && d.type !== "event" && /* @__PURE__ */ jsxRuntimeExports.jsx(
          InfoLine,
          {
            icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Clock, { className: "h-4 w-4" }),
            title: d.isOpen ? "Open now" : "Closed now",
            tone: d.isOpen ? "good" : "bad",
            detail: d.hours
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          InfoLine,
          {
            icon: /* @__PURE__ */ jsxRuntimeExports.jsx(MapPin, { className: "h-4 w-4" }),
            title: showLiveInfo ? `Near ${d.nearestLandmark}` : d.neighborhood,
            detail: showLiveInfo ? d.walkFromLandmark : "Exact directions not added yet"
          }
        ),
        d.tags.includes("wifi") && /* @__PURE__ */ jsxRuntimeExports.jsx(InfoLine, { icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Wifi, { className: "h-4 w-4" }), title: "Wi-Fi available" })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2 border-t border-[var(--web-border)] bg-[var(--web-bg)]/40 px-5 py-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(Link, { to: "/map", search: { to: d.id }, className: "web-btn-primary w-full", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Navigation, { className: "h-4 w-4" }),
        labels.guideMe
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: onSave,
            className: isSaved ? "web-btn-primary w-full" : "web-btn-secondary w-full",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Bookmark, { className: `h-4 w-4 ${isSaved ? "fill-current" : ""}` }),
              isSaved ? labels.saved : labels.save
            ]
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { type: "button", onClick: onAddToTrip, className: "web-btn-secondary w-full", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Route, { className: "h-4 w-4" }),
          labels.addToTrip
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-center gap-1 pt-1 text-xs", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "a",
          {
            href: mapsHref,
            target: "_blank",
            rel: "noreferrer",
            className: "web-btn-ghost !px-2 !text-xs",
            children: "Open in Google Maps"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[var(--web-border)]", children: "·" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { type: "button", onClick: onShare, className: "web-btn-ghost !px-2 !text-xs", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Share2, { className: "h-3.5 w-3.5" }),
          labels.share
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[var(--web-border)]", children: "·" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", onClick: onCheckIn, className: "web-btn-ghost !px-2 !text-xs", children: labels.checkIn })
      ] })
    ] })
  ] });
}
function InfoLine({
  icon,
  title,
  detail,
  tone
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { className: "flex items-start gap-3", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "mt-0.5 text-[var(--web-olive)]", children: icon }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "p",
        {
          className: `font-medium ${tone === "good" ? "text-emerald-700 dark:text-emerald-400" : tone === "bad" ? "text-red-600" : "text-[var(--web-brown-dark)]"}`,
          children: title
        }
      ),
      detail && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[var(--web-muted)]", children: detail })
    ] })
  ] });
}
function usePlaceReviews(place) {
  const { reviews: localReviews } = useAppStore();
  const query = useQuery({
    queryKey: ["place", place.id],
    queryFn: () => apiClient.getPlace(place.id),
    staleTime: 3e4,
    retry: false
  });
  const server = (query.data?.reviews ?? []).map((r) => ({
    key: r.id,
    author: r.author,
    text: r.text,
    rating: r.rating,
    createdAt: r.createdAt
  }));
  const seen = new Set(server.map((r) => `${r.author}
${r.text}`));
  const local = localReviews.filter((r) => r.placeId === place.id && !seen.has(`${r.author}
${r.text}`)).map((r) => ({ ...r, key: `local-${r.createdAt}`, pending: true }));
  const reviews = [...local, ...server].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const apiPlace = query.data?.place;
  const fromServer = typeof apiPlace?.reviewCount === "number";
  const reviewCount = fromServer ? apiPlace.reviewCount : place.reviewCount;
  const rating = fromServer ? apiPlace.rating ?? 0 : place.rating;
  return { reviews, rating, reviewCount, refetch: query.refetch };
}
function PlaceDetailWeb({ d }) {
  const { savedPlaceIds, trips, toggleSave, markVisited, checkIn, addStopToTrip, createTrip } = useAppStore();
  const { t } = useI18n();
  const { reviews, rating, reviewCount, refetch } = usePlaceReviews(d);
  const details = reactExports.useMemo(() => curatedDetails(d), [d]);
  const [heroIndex, setHeroIndex] = reactExports.useState(0);
  const sections = [
    { id: "overview", label: "Overview" },
    { id: "prices", label: d.type === "event" ? "Tickets" : "Prices" },
    ...details ? [{ id: "details", label: "Details" }] : [],
    { id: "reviews", label: reviewCount > 0 ? `Reviews (${reviewCount})` : "Reviews" }
  ];
  const [active, setActive] = reactExports.useState("overview");
  const isSaved = savedPlaceIds.includes(d.id);
  const mapsHref = googleMapsHref(d);
  const gallery = d.gallery.length ? d.gallery : [d.image];
  reactExports.useEffect(() => {
    markVisited(d.id);
  }, [d.id, markVisited]);
  reactExports.useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-140px 0px -55% 0px" }
    );
    for (const s of sections) {
      const el = document.getElementById(s.id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [d.id, details]);
  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  const panel = /* @__PURE__ */ jsxRuntimeExports.jsx(
    PlaceDetailBookingPanel,
    {
      d,
      rating,
      reviewCount,
      isSaved,
      mapsHref,
      onSave: () => {
        toggleSave(d.id);
        toast.success(isSaved ? "Removed from saved" : "Saved");
      },
      onShare: () => sharePlace(d.name, d.tagline),
      onCheckIn: () => {
        checkIn(d.id);
        toast.success("Checked in!");
      },
      onAddToTrip: () => {
        const tripId = trips[0]?.id;
        if (tripId) addStopToTrip(tripId, d.id);
        else
          void createTrip({ title: `Trip with ${d.name}`, stops: [{ placeId: d.id, order: 0 }] });
        toast.success(tripId ? `Added to ${trips[0].title}` : "Started a new trip");
      },
      onShowReviews: () => scrollTo("reviews"),
      labels: {
        save: t("save"),
        saved: t("saved"),
        share: t("share"),
        checkIn: t("checkIn"),
        addToTrip: t("addToTrip"),
        guideMe: t("guideMe")
      }
    }
  );
  return /* @__PURE__ */ jsxRuntimeExports.jsx(WebAppLayout, { children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "web-container pb-16 pt-4", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "sticky top-[4.25rem] z-30 -mx-6 border-b border-[var(--web-border)] bg-[var(--web-bg)]/95 px-6 py-2.5 backdrop-blur-md lg:-mx-10 lg:px-10", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center justify-between gap-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        WebBreadcrumb,
        {
          items: [
            d.type === "event" ? { label: "Events", to: "/events" } : { label: "Places", to: "/places" },
            { label: d.name }
          ]
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx("nav", { className: "flex gap-1 overflow-x-auto", "aria-label": "Page sections", children: sections.map(({ id, label }) => /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          type: "button",
          onClick: () => scrollTo(id),
          "aria-current": active === id ? "true" : void 0,
          className: `web-tab whitespace-nowrap ${active === id ? "web-tab-active" : ""}`,
          children: label
        },
        id
      )) })
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-6 grid gap-8 md:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_380px]", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 space-y-12", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "overflow-hidden rounded-2xl bg-muted shadow-[var(--web-shadow-md)]", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
            "img",
            {
              src: gallery[heroIndex] ?? d.image,
              alt: d.name,
              className: "aspect-[16/9] w-full object-cover"
            }
          ) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            PhotoCredit,
            {
              place: d,
              index: gallery[heroIndex] ? heroIndex : 0,
              className: "text-[var(--web-muted)]"
            }
          ),
          gallery.length > 1 && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-5 gap-2", children: gallery.slice(0, 5).map((src, i) => /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: () => setHeroIndex(i),
              "aria-label": `Show photo ${i + 1}`,
              className: `web-gallery-thumb ${heroIndex === i ? "web-gallery-thumb-active" : ""}`,
              children: /* @__PURE__ */ jsxRuntimeExports.jsx("img", { src, alt: "", className: "h-full w-full object-cover" })
            },
            `${src}-${i}`
          )) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "md:hidden", children: panel }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          Section,
          {
            id: "overview",
            title: d.type === "event" ? "About this event" : "About this place",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "max-w-3xl text-[15px] leading-[1.75] text-[var(--web-brown-dark)]/90", children: d.description }),
              d.tags.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-5 flex flex-wrap gap-2", children: d.tags.map((tag) => /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "web-pill !py-1 !text-xs capitalize", children: tag }, tag)) }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-6 grid max-w-3xl gap-6 sm:grid-cols-2", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(PlaceFacts, { place: d, variant: "web" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(PlaceContact, { place: d, variant: "web" })
              ] })
            ]
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          Section,
          {
            id: "prices",
            title: d.type === "event" ? "Tickets" : "Prices",
            subtitle: d.prices?.length ? "What a visit costs, as listed" : void 0,
            children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "web-card p-6", children: /* @__PURE__ */ jsxRuntimeExports.jsx(PlacePriceList, { place: d, variant: "web" }) })
          }
        ),
        details && /* @__PURE__ */ jsxRuntimeExports.jsx(Section, { id: "details", title: "Plan your visit", children: /* @__PURE__ */ jsxRuntimeExports.jsx(PlaceDetailExtras, { place: d, details, variant: "web" }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          Section,
          {
            id: "reviews",
            title: t("reviews"),
            subtitle: reviewCount > 0 ? `${rating.toFixed(1)} average from ${reviewCount} review${reviewCount === 1 ? "" : "s"}` : void 0,
            children: /* @__PURE__ */ jsxRuntimeExports.jsx(
              PlaceReviews,
              {
                place: d,
                reviews,
                variant: "web",
                onPosted: () => void refetch()
              }
            )
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(ReportIssueForm, { placeId: d.id, variant: "web" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("aside", { className: "hidden md:block", children: panel })
    ] })
  ] }) });
}
function Section({
  id,
  title,
  subtitle,
  children
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { id, className: "scroll-mt-36", "aria-labelledby": `${id}-title`, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { id: `${id}-title`, className: "web-page-title !text-2xl", children: title }),
      subtitle && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-1 text-sm text-[var(--web-muted)]", children: subtitle })
    ] }),
    children
  ] });
}
function PlaceDetail() {
  const {
    id
  } = Route$3.useParams();
  const {
    getById
  } = usePlacesCatalog();
  const d = getById(id);
  reactExports.useEffect(() => {
    if (d) document.title = `${d.name} — ${BRAND}`;
  }, [d]);
  if (!d) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx(ResponsiveLayout, { web: /* @__PURE__ */ jsxRuntimeExports.jsx(WebPageShell, { title: "Place not found", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "web-card p-12 text-center", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-semibold text-[var(--web-brown-dark)]", children: "We couldn't find this place" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-1 text-sm text-[var(--web-muted)]", children: "It may have been removed or the link is wrong." }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/places", className: "web-btn-primary mt-6 inline-flex", children: "Browse places" })
    ] }) }), mobile: /* @__PURE__ */ jsxRuntimeExports.jsx(AppShell, { children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-8 text-center", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-semibold", children: "We couldn't find this place" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/places", className: "mt-4 inline-block text-primary", children: "Browse places" })
    ] }) }) });
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsx(ResponsiveLayout, { web: /* @__PURE__ */ jsxRuntimeExports.jsx(PlaceDetailWeb, { d }), mobile: /* @__PURE__ */ jsxRuntimeExports.jsx(PlaceDetailMobile, { d }) });
}
function PlaceDetailMobile({
  d
}) {
  const navigate = useNavigate();
  const {
    savedPlaceIds,
    trips,
    toggleSave,
    markVisited,
    checkIn,
    addStopToTrip,
    createTrip,
    cacheOffline,
    offlinePlaceIds
  } = useAppStore();
  const {
    t
  } = useI18n();
  const {
    reviews,
    rating,
    reviewCount,
    refetch
  } = usePlaceReviews(d);
  const details = reactExports.useMemo(() => curatedDetails(d), [d]);
  reactExports.useEffect(() => {
    markVisited(d.id);
  }, [d.id, markVisited]);
  const isSaved = savedPlaceIds.includes(d.id);
  const isOffline = offlinePlaceIds.includes(d.id);
  const price = placePriceLabel(d);
  const showLiveInfo = !d.placeholderInfo;
  const difficultyLabel = {
    easy: "Easy to find",
    moderate: "A bit tricky to find",
    tricky: "Hard to find, use the guide"
  }[d.difficulty];
  const goBack = () => {
    if (window.history.length > 1) window.history.back();
    else void navigate({
      to: "/places"
    });
  };
  const addToTrip = () => {
    const tripId = trips[0]?.id;
    if (tripId) addStopToTrip(tripId, d.id);
    else void createTrip({
      title: `Trip with ${d.name}`,
      stops: [{
        placeId: d.id,
        order: 0
      }]
    });
    toast.success(tripId ? `Added to ${trips[0].title}` : "Started a new trip");
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(AppShell, { hideNav: true, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("img", { src: d.image, alt: d.name, className: "aspect-[4/3] w-full object-cover" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(PhotoCredit, { place: d, className: "absolute right-2 bottom-2 rounded bg-black/50 px-2 py-0.5 text-white [&_a]:text-white" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "absolute inset-x-0 top-0 flex items-center justify-between p-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(RoundButton, { label: "Back", onClick: goBack, children: /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowLeft, { className: "h-5 w-5" }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(RoundButton, { label: isSaved ? "Remove from saved" : "Save", active: isSaved, onClick: () => {
            toggleSave(d.id);
            toast.success(isSaved ? "Removed from saved" : "Saved");
          }, children: /* @__PURE__ */ jsxRuntimeExports.jsx(Bookmark, { className: `h-5 w-5 ${isSaved ? "fill-current" : ""}` }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(RoundButton, { label: "Share", onClick: () => sharePlace(d.name, d.tagline), children: /* @__PURE__ */ jsxRuntimeExports.jsx(Share2, { className: "h-5 w-5" }) })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative z-10 -mt-5 space-y-6 rounded-t-3xl bg-background px-5 pt-6 pb-28", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs font-semibold uppercase tracking-wide text-muted-foreground", children: [
          d.cuisine ?? TYPE_LABEL[d.type],
          " · ",
          d.neighborhood
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "mt-1 font-display text-[26px] font-bold leading-tight", children: d.name }),
        d.tagline && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-1 text-sm text-muted-foreground", children: d.tagline }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("a", { href: "#reviews", className: "inline-flex items-center gap-1 font-semibold", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Star, { className: "h-4 w-4 fill-amber-500 text-amber-500" }),
            reviewCount > 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
              rating.toFixed(1),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-normal text-muted-foreground", children: [
                "(",
                reviewCount.toLocaleString(),
                ")"
              ] })
            ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-normal text-muted-foreground", children: "New" })
          ] }),
          showLiveInfo && d.type !== "event" && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: `font-semibold ${d.isOpen ? "text-success" : "text-destructive"}`, children: d.isOpen ? "Open now" : "Closed" }),
          d.scoutVerified && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "inline-flex items-center gap-1 text-success", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(ShieldCheck, { className: "h-4 w-4" }),
            " Verified"
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-4 gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(QuickAction, { label: "Directions", href: googleMapsHref(d), children: /* @__PURE__ */ jsxRuntimeExports.jsx(MapPin, { className: "h-5 w-5" }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(QuickAction, { label: "Add to trip", onClick: addToTrip, children: /* @__PURE__ */ jsxRuntimeExports.jsx(Route, { className: "h-5 w-5" }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(QuickAction, { label: "Check in", onClick: () => {
          checkIn(d.id);
          toast.success("Checked in");
        }, children: /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "h-5 w-5" }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(QuickAction, { label: isOffline ? "Saved offline" : "Offline", onClick: () => {
          cacheOffline(d.id);
          toast.success(t("offlineReady"));
        }, children: /* @__PURE__ */ jsxRuntimeExports.jsx(Download, { className: "h-5 w-5" }) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("ul", { className: "divide-y divide-border rounded-2xl bg-card ring-1 ring-border", children: [
        d.type === "event" && d.eventDate && /* @__PURE__ */ jsxRuntimeExports.jsx(InfoRow, { icon: /* @__PURE__ */ jsxRuntimeExports.jsx(CalendarDays, { className: "h-4 w-4" }), title: d.eventDate, children: d.neighborhood }),
        showLiveInfo && d.type !== "event" && /* @__PURE__ */ jsxRuntimeExports.jsx(InfoRow, { icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Clock, { className: "h-4 w-4" }), title: d.hours, children: d.isOpen ? "Open now" : "Closed now" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(InfoRow, { icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Navigation, { className: "h-4 w-4" }), title: showLiveInfo ? `Near ${d.nearestLandmark}` : d.neighborhood, children: showLiveInfo ? `${d.walkFromLandmark} · ${difficultyLabel}` : "Exact directions not added yet" }),
        d.scoutVerified && /* @__PURE__ */ jsxRuntimeExports.jsx(InfoRow, { icon: /* @__PURE__ */ jsxRuntimeExports.jsx(ShieldCheck, { className: "h-4 w-4" }), title: "Checked by a scout", children: d.verifiedAgo })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(MobileSection, { title: "About", children: /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[15px] leading-relaxed text-muted-foreground", children: d.description }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(MobileSection, { title: "Good to know", children: /* @__PURE__ */ jsxRuntimeExports.jsx(PlaceFacts, { place: d, variant: "mobile" }) }),
      (d.phone || d.website || d.address || d.source === "overture") && /* @__PURE__ */ jsxRuntimeExports.jsx(MobileSection, { title: "Contact", children: /* @__PURE__ */ jsxRuntimeExports.jsx(PlaceContact, { place: d, variant: "mobile" }) }),
      d.gallery.length > 1 && /* @__PURE__ */ jsxRuntimeExports.jsx(MobileSection, { title: "Photos", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "no-scrollbar -mx-5 flex snap-x gap-2 overflow-x-auto px-5", children: d.gallery.map((src, i) => /* @__PURE__ */ jsxRuntimeExports.jsx("img", { src, alt: `${d.name} photo ${i + 1}`, loading: "lazy", className: "h-32 w-44 shrink-0 snap-start rounded-xl object-cover" }, i)) }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(MobileSection, { title: d.type === "event" ? "Tickets" : "Prices", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "rounded-2xl bg-card p-4 ring-1 ring-border", children: /* @__PURE__ */ jsxRuntimeExports.jsx(PlacePriceList, { place: d, variant: "mobile" }) }) }),
      details && /* @__PURE__ */ jsxRuntimeExports.jsx(PlaceDetailExtras, { place: d, details, variant: "mobile" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { id: "reviews", className: "scroll-mt-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("h2", { className: "mb-3 font-display text-lg font-bold", children: [
          t("reviews"),
          reviewCount > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "ml-1.5 font-sans text-sm font-normal text-muted-foreground", children: [
            rating.toFixed(1),
            " · ",
            reviewCount
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(PlaceReviews, { place: d, reviews, variant: "mobile", onPosted: () => void refetch() })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(ReportIssueForm, { placeId: d.id, variant: "mobile" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-center gap-4 text-xs text-muted-foreground", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Share on" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", onClick: () => shareWhatsApp(d.name, window.location.href), className: "font-semibold", children: "WhatsApp" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", onClick: () => shareTelegram(d.name, miniAppLink(d.type === "event" ? "event" : "place", d.id) ?? window.location.href), className: "font-semibold", children: "Telegram" })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "fixed inset-x-0 bottom-0 z-40 mx-auto max-w-[480px] border-t border-border bg-background/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-muted-foreground", children: d.type === "event" ? "Entry" : price.startsWith("Est.") ? "Typical spend" : "Price" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "truncate font-display text-base font-bold", children: price.replace(/^Est\. /, "~") })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(Link, { to: "/map", search: {
        to: d.id
      }, className: "ml-auto flex h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-primary px-4 text-[15px] font-semibold text-primary-foreground", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Navigation, { className: "h-5 w-5" }),
        t("guideMe")
      ] })
    ] }) })
  ] });
}
function MobileSection({
  title,
  children
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "mb-2 font-display text-lg font-bold", children: title }),
    children
  ] });
}
function RoundButton({
  label,
  active,
  onClick,
  children
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", onClick, "aria-label": label, className: `flex h-10 w-10 items-center justify-center rounded-full shadow backdrop-blur ${active ? "bg-primary text-primary-foreground" : "bg-background/90 text-foreground"}`, children });
}
function QuickAction({
  label,
  href,
  onClick,
  children
}) {
  const body = /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "grid h-12 w-12 place-items-center rounded-full bg-primary/10 text-primary", children }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] font-semibold leading-tight", children: label })
  ] });
  const cls = "flex flex-col items-center gap-1.5 text-center active:opacity-70";
  return href ? /* @__PURE__ */ jsxRuntimeExports.jsx("a", { href, target: "_blank", rel: "noreferrer", className: cls, children: body }) : /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", onClick, className: cls, children: body });
}
function InfoRow({
  icon,
  title,
  children
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { className: "flex items-start gap-3 px-4 py-3", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "mt-0.5 text-muted-foreground", children: icon }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-semibold", children: title }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children })
    ] })
  ] });
}
export {
  PlaceDetail as component
};
