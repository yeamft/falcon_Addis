import { r as reactExports, j as jsxRuntimeExports } from "../_libs/react.mjs";
import { b as useQueryClient } from "../_libs/tanstack__react-query.mjs";
import { L as Link } from "../_libs/tanstack__react-router.mjs";
import { t as toast } from "../_libs/sonner.mjs";
import { u as usePaged, E as EventEditorView, a as ListingFormDialog, D as DataTable, T as THead, f as Th, g as Tr, d as Td, A as ActionsTd, c as TablePagination } from "./ListingFormDialog-BSMUqhug.mjs";
import { apiClient } from "./router-WmYntewz.mjs";
import { w as webCard } from "./layout-CWyEVFAI.mjs";
import { P as PLACE_CATEGORIES, E as EVENT_CATEGORIES } from "./pricing-aQ8NG905.mjs";
import { an as Plus, ak as Pencil, M as ExternalLink } from "../_libs/lucide-react.mjs";
const modeMeta = {
  admin: {
    listingLabel: "All listings",
    createLabel: "Add place or event",
    categories: [...PLACE_CATEGORIES, ...EVENT_CATEGORIES],
    defaultCategory: "Restaurant"
  },
  business: {
    listingLabel: "Your venues",
    createLabel: "Add venue",
    categories: PLACE_CATEGORIES,
    defaultCategory: "Restaurant",
    kind: "place"
  },
  organizer: {
    listingLabel: "Your events",
    createLabel: "Add event",
    categories: EVENT_CATEGORIES,
    defaultCategory: "Event",
    kind: "event"
  },
  scout: {
    listingLabel: "Places you submitted",
    createLabel: "Submit new place",
    categories: PLACE_CATEGORIES,
    defaultCategory: "Cafe",
    kind: "place"
  }
};
function ManageListingsPanel({
  mode,
  role,
  variant = "web",
  onChanged
}) {
  const meta = modeMeta[mode];
  const queryClient = useQueryClient();
  const [places, setPlaces] = reactExports.useState([]);
  const [loading, setLoading] = reactExports.useState(true);
  const [formTarget, setFormTarget] = reactExports.useState(null);
  const paged = usePaged(places);
  const load = reactExports.useCallback(async () => {
    setLoading(true);
    try {
      const { places: list } = await apiClient.getMyPlaces();
      setPlaces(
        mode === "admin" ? list : mode === "organizer" ? list.filter((p) => p.kind === "event" || p.category.toLowerCase().includes("event")) : mode === "business" ? list.filter(
          (p) => p.kind !== "event" && !p.category.toLowerCase().includes("event")
        ) : list
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not load listings");
    } finally {
      setLoading(false);
    }
  }, [mode]);
  reactExports.useEffect(() => {
    void load();
  }, [load]);
  const onSaved = () => {
    void load();
    void queryClient.invalidateQueries({ queryKey: ["places-catalog"] });
    onChanged?.();
  };
  const approve = async (id) => {
    try {
      await apiClient.approvePlace(id);
      toast.success("Listing approved");
      await load();
      void queryClient.invalidateQueries({ queryKey: ["places-catalog"] });
      onChanged?.();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Approve failed");
    }
  };
  const card = variant === "web" ? webCard : "rounded-2xl bg-card p-4 ring-1 ring-border";
  if (mode === "organizer" && formTarget !== null) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx(EventEditorView, { target: formTarget, onBack: () => setFormTarget(null), onSaved });
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "space-y-4", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center justify-between gap-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-display text-lg font-bold text-[var(--web-brown-dark)]", children: meta.listingLabel }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          type: "button",
          onClick: () => setFormTarget("new"),
          className: "inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { className: "h-4 w-4" }),
            meta.createLabel
          ]
        }
      )
    ] }),
    mode !== "organizer" && /* @__PURE__ */ jsxRuntimeExports.jsx(
      ListingFormDialog,
      {
        open: formTarget !== null,
        onClose: () => setFormTarget(null),
        place: formTarget === "new" ? null : formTarget,
        mode,
        onSaved
      }
    ),
    loading ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-[var(--web-muted)]", children: "Loading listings…" }) : places.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: `${card} p-6 text-center text-sm text-[var(--web-muted)]`, children: [
      "No listings yet. Create your first ",
      mode === "organizer" ? "event" : "place",
      "."
    ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(DataTable, { className: "rounded-xl border border-[var(--web-border)]", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(THead, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { children: "Name" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { children: "Neighborhood" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { className: "hidden sm:table-cell", children: "Category" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { children: "Status" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { className: "text-right", children: "Actions" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { children: paged.pageItems.map((p) => /* @__PURE__ */ jsxRuntimeExports.jsxs(Tr, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Td, { className: "font-semibold text-[var(--web-brown-dark)]", children: p.name }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Td, { className: "text-[var(--web-muted)]", children: p.neighborhood }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Td, { className: "hidden text-[var(--web-muted)] sm:table-cell", children: p.category }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Td, { children: p.status === "pending" ? /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "rounded-full bg-amber-100 px-2 py-0.5 text-xs whitespace-nowrap text-amber-800 dark:bg-amber-950/50 dark:text-amber-200", children: "Pending review" }) : /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs capitalize text-[var(--web-muted)]", children: p.status }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(ActionsTd, { children: [
            mode === "admin" && p.status === "pending" && /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: () => void approve(p.id),
                className: "rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground",
                children: "Approve"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                onClick: () => setFormTarget(p),
                className: "inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-[var(--web-border)]",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Pencil, { className: "h-3 w-3" }),
                  " Edit"
                ]
              }
            ),
            p.status === "active" && /* @__PURE__ */ jsxRuntimeExports.jsxs(
              Link,
              {
                to: "/places/$id",
                params: { id: p.id },
                className: "inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold text-[var(--web-tan)]",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(ExternalLink, { className: "h-3 w-3" }),
                  " View"
                ]
              }
            )
          ] })
        ] }, p.id)) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(TablePagination, { paged, label: "listings" })
    ] })
  ] });
}
export {
  ManageListingsPanel as M
};
