import { j as jsxRuntimeExports } from "../_libs/react.mjs";
import { L as Link } from "../_libs/tanstack__react-router.mjs";
import { T as TYPE_LABEL, p as placePriceLabel } from "./pricing-aQ8NG905.mjs";
import { r as ratingText, i as isRated } from "./rating-CNOjPgPm.mjs";
import { c as cva } from "../_libs/class-variance-authority.mjs";
import { i as cn } from "./dropdown-menu-YJIo7UPg.mjs";
import { B as Button } from "./button-qvJpUJMM.mjs";
import { C as Card, a as CardContent, b as CardFooter } from "./layout-CWyEVFAI.mjs";
import { useAppStore } from "./router-WmYntewz.mjs";
import { ax as ShieldCheck, az as Star, a9 as MapPin, j as Bookmark } from "../_libs/lucide-react.mjs";
function PlaceRow({ d }) {
  const price = placePriceLabel(d);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    Link,
    {
      to: "/places/$id",
      params: { id: d.id },
      preload: "intent",
      className: "flex gap-3 rounded-2xl bg-card p-2.5 ring-1 ring-border transition active:scale-[0.99]",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "img",
          {
            src: d.image,
            alt: "",
            loading: "lazy",
            className: "h-24 w-24 shrink-0 rounded-xl object-cover"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex min-w-0 flex-1 flex-col justify-center py-0.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-[11px] font-semibold uppercase tracking-wide text-muted-foreground", children: [
            TYPE_LABEL[d.type],
            !d.isOpen && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "ml-1.5 text-destructive normal-case", children: "· Closed" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-0.5 line-clamp-2 font-semibold leading-snug", children: d.name }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "mt-1 flex items-center gap-1 text-xs text-muted-foreground", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(MapPin, { className: "h-3 w-3 shrink-0" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "truncate", children: d.neighborhood })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-1.5 flex items-center gap-3 text-xs", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "inline-flex items-center gap-1 font-semibold", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                Star,
                {
                  className: `h-3.5 w-3.5 ${isRated(d) ? "fill-amber-400 text-amber-400" : "text-muted-foreground"}`
                }
              ),
              ratingText(d)
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "truncate font-semibold text-primary", children: price })
          ] })
        ] })
      ]
    }
  );
}
const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary text-primary-foreground hover:bg-primary/80",
        secondary: "border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80",
        destructive: "border-transparent bg-destructive text-destructive-foreground shadow hover:bg-destructive/80",
        outline: "text-foreground"
      }
    },
    defaultVariants: {
      variant: "default"
    }
  }
);
function Badge({ className, variant, ...props }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: cn(badgeVariants({ variant }), className), ...props });
}
function WebPlaceCard({ place }) {
  const { savedPlaceIds, toggleSave } = useAppStore();
  const saved = savedPlaceIds.includes(place.id);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { className: "group overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs(Link, { to: "/places/$id", params: { id: place.id }, className: "block", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative aspect-[4/3] overflow-hidden bg-muted", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "img",
          {
            src: place.image,
            alt: place.name,
            className: "h-full w-full object-cover transition duration-500 group-hover:scale-105",
            loading: "lazy"
          }
        ),
        place.scoutVerified && /* @__PURE__ */ jsxRuntimeExports.jsxs(Badge, { className: "absolute left-3 top-3 gap-1 shadow-md", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(ShieldCheck, { className: "h-3 w-3" }),
          "Verified"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          Badge,
          {
            variant: place.isOpen ? "default" : "secondary",
            className: cn(
              "absolute right-3 top-3 shadow-md",
              !place.isOpen && "bg-foreground/80 text-background"
            ),
            children: place.isOpen ? "Open" : "Closed"
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(CardContent, { className: "p-4 pb-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-[10px] font-semibold uppercase tracking-wider text-muted-foreground", children: [
          place.cuisine ?? TYPE_LABEL[place.type],
          " · ",
          place.neighborhood
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "mt-1 line-clamp-1 font-display text-base font-bold tracking-tight transition-colors group-hover:text-primary", children: place.name }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground", children: place.tagline }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-3 flex items-center justify-between gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Star, { className: "h-3.5 w-3.5 fill-amber-500 text-amber-500" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-sm font-bold", children: ratingText(place) }),
            isRated(place) && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs text-muted-foreground", children: [
              "(",
              place.reviewCount,
              ")"
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Badge, { variant: "outline", className: "font-semibold", children: placePriceLabel(place) })
        ] }),
        place.type === "event" && place.eventDate && /* @__PURE__ */ jsxRuntimeExports.jsx(Badge, { variant: "secondary", className: "mt-2", children: place.eventDate })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(CardFooter, { className: "flex items-center justify-between border-t bg-muted/30 px-4 py-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "flex items-center gap-1 text-xs text-muted-foreground", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(MapPin, { className: "h-3.5 w-3.5" }),
        place.neighborhood
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        Button,
        {
          type: "button",
          variant: saved ? "secondary" : "ghost",
          size: "sm",
          className: "h-8 gap-1.5",
          onClick: () => toggleSave(place.id),
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Bookmark, { className: cn("h-3.5 w-3.5", saved && "fill-current") }),
            saved ? "Saved" : "Save"
          ]
        }
      )
    ] })
  ] });
}
export {
  PlaceRow as P,
  WebPlaceCard as W
};
