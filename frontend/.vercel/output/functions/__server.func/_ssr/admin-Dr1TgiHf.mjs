import { r as reactExports, j as jsxRuntimeExports } from "../_libs/react.mjs";
import { k as keepPreviousData } from "../_libs/tanstack__query-core.mjs";
import { b as useQueryClient, a as useQuery, u as useMutation } from "../_libs/tanstack__react-query.mjs";
import { L as Link } from "../_libs/tanstack__react-router.mjs";
import { t as toast } from "../_libs/sonner.mjs";
import { D as DataTable, T as THead, f as Th, g as Tr, d as Td, b as PagedRows, A as ActionsTd, L as Label, e as Textarea, P as PAGE_SIZES, E as EventEditorView, a as ListingFormDialog, I as Input } from "./ListingFormDialog-BSMUqhug.mjs";
import { A as AlertDialog, h as AlertDialogTrigger, c as AlertDialogContent, f as AlertDialogHeader, g as AlertDialogTitle, d as AlertDialogDescription, e as AlertDialogFooter, b as AlertDialogCancel, a as AlertDialogAction } from "./alert-dialog-QRPiuV10.mjs";
import { B as Button } from "./button-qvJpUJMM.mjs";
import { D as Dialog, a as DialogContent, d as DialogHeader, e as DialogTitle, b as DialogDescription, c as DialogFooter } from "./dialog-B8x3ZpEH.mjs";
import { useAppStore, BRAND, getApiToken, apiClient } from "./router-WmYntewz.mjs";
import { u as usePlacesCatalog, t as timeAgo } from "./places-catalog-_5vlTjb0.mjs";
import { i as cn, T as Tooltip, h as TooltipTrigger, f as TooltipContent, D as DropdownMenu, e as DropdownMenuTrigger, a as DropdownMenuContent, b as DropdownMenuItem, d as DropdownMenuSeparator } from "./dropdown-menu-YJIo7UPg.mjs";
import { l as priceTrust, a as PRICE_TRUST_LABEL, f as formatEtb, i as fromPriceLabel, T as TYPE_LABEL, b as TYPE_LABELS, E as EVENT_CATEGORIES, P as PLACE_CATEGORIES } from "./pricing-aQ8NG905.mjs";
import { P as PriceManager } from "./PriceManager-CKzpLQWO.mjs";
import { b as useHashSection, P as PortalAccessGate, a as PortalDashboardShell } from "./use-hash-section-tsCbuFgO.mjs";
import { u as useApiHealth, c as cheapestPerPerson } from "./use-api-sync-C0pVHVhx.mjs";
import { i as isRated } from "./rating-CNOjPgPm.mjs";
import { aw as Shield, aN as Users, Z as Landmark, D as ClipboardCheck, P as FileExclamationPoint, r as ChartColumn, ab as MessageSquareText, o as CalendarDays, h as Banknote, aC as Target, l as Building2, aM as UserRound, a9 as MapPin, x as CircleCheck, aH as TriangleAlert, ap as RefreshCw, Y as Info, a3 as LoaderCircle, as as Search, L as Ellipsis, aK as UserCog, a6 as LogOut, u as ChevronLeft, v as ChevronRight, t as ChevronDown, az as Star, aE as Trash2, an as Plus, O as EyeOff, g as BadgeCheck, ak as Pencil, M as ExternalLink, z as CircleX, A as Archive, a as ArchiveRestore } from "../_libs/lucide-react.mjs";
import { R as ResponsiveContainer, a as BarChart, X as XAxis, T as Tooltip$1, B as Bar, C as CartesianGrid, Y as YAxis, c as PieChart, P as Pie, b as Cell } from "../_libs/recharts.mjs";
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
import "../_libs/radix-ui__react-switch.mjs";
import "../_libs/radix-ui__primitive.mjs";
import "../_libs/radix-ui__react-compose-refs.mjs";
import "../_libs/radix-ui__react-context.mjs";
import "../_libs/@radix-ui/react-use-controllable-state+[...].mjs";
import "../_libs/@radix-ui/react-use-layout-effect+[...].mjs";
import "../_libs/radix-ui__react-use-previous.mjs";
import "../_libs/radix-ui__react-use-size.mjs";
import "../_libs/radix-ui__react-primitive.mjs";
import "../_libs/radix-ui__react-slot.mjs";
import "../_libs/radix-ui__react-label.mjs";
import "../_libs/class-variance-authority.mjs";
import "../_libs/clsx.mjs";
import "./visitor-info-Di2HtNxd.mjs";
import "../_libs/radix-ui__react-alert-dialog.mjs";
import "../_libs/radix-ui__react-dialog.mjs";
import "../_libs/radix-ui__react-id.mjs";
import "../_libs/@radix-ui/react-dismissable-layer+[...].mjs";
import "../_libs/@radix-ui/react-use-callback-ref+[...].mjs";
import "../_libs/@radix-ui/react-use-escape-keydown+[...].mjs";
import "../_libs/radix-ui__react-focus-scope.mjs";
import "../_libs/radix-ui__react-portal.mjs";
import "../_libs/radix-ui__react-presence.mjs";
import "../_libs/radix-ui__react-focus-guards.mjs";
import "../_libs/react-remove-scroll.mjs";
import "tslib";
import "../_libs/react-remove-scroll-bar.mjs";
import "../_libs/react-style-singleton.mjs";
import "../_libs/get-nonce.mjs";
import "../_libs/use-sidecar.mjs";
import "../_libs/use-callback-ref.mjs";
import "../_libs/aria-hidden.mjs";
import "../_libs/radix-ui__react-tooltip.mjs";
import "../_libs/radix-ui__react-popper.mjs";
import "../_libs/floating-ui__react-dom.mjs";
import "../_libs/floating-ui__dom.mjs";
import "../_libs/floating-ui__core.mjs";
import "../_libs/floating-ui__utils.mjs";
import "../_libs/radix-ui__react-arrow.mjs";
import "../_libs/@radix-ui/react-visually-hidden+[...].mjs";
import "../_libs/radix-ui__react-dropdown-menu.mjs";
import "../_libs/radix-ui__react-menu.mjs";
import "../_libs/radix-ui__react-collection.mjs";
import "../_libs/radix-ui__react-direction.mjs";
import "../_libs/radix-ui__react-roving-focus.mjs";
import "../_libs/tailwind-merge.mjs";
import "../_libs/cmdk.mjs";
import "./AuthForm-FzsZA6cF.mjs";
import "./dashboard-routes-CUIWJPi0.mjs";
import "./RoleLoginPanel-Bi8Qmo-1.mjs";
import "./trip-cost-vuQz_wOO.mjs";
import "../_libs/lodash.mjs";
import "../_libs/tiny-invariant.mjs";
import "../_libs/react-is.mjs";
import "../_libs/d3-shape.mjs";
import "../_libs/d3-path.mjs";
import "../_libs/react-smooth.mjs";
import "../_libs/prop-types.mjs";
import "../_libs/fast-equals.mjs";
import "../_libs/victory-vendor.mjs";
import "../_libs/d3-scale.mjs";
import "../_libs/internmap.mjs";
import "../_libs/d3-array.mjs";
import "../_libs/d3-time-format.mjs";
import "../_libs/d3-time.mjs";
import "../_libs/d3-interpolate.mjs";
import "../_libs/d3-color.mjs";
import "../_libs/d3-format.mjs";
import "../_libs/recharts-scale.mjs";
import "../_libs/decimal.js-light.mjs";
import "../_libs/eventemitter3.mjs";
const STATUS_LABEL$1 = {
  open: "Open",
  claimed: "Claimed",
  submitted: "Awaiting review",
  approved: "Paid"
};
const STATUS_TONE$1 = {
  open: "border-[#cfe1ff] bg-[#e9f2ff] text-[#1677ff]",
  claimed: "border-[#e0d4f7] bg-[#f3eefc] text-[#7046c2]",
  submitted: "border-[#f0dcb0] bg-[#f8f0de] text-[#a97620]",
  approved: "border-[#cfe5dc] bg-[#e7f2ee] text-[#2f7d62]"
};
const FIELD$2 = "h-9 rounded-md border border-[var(--pc-border)] bg-[var(--pc-surface)] px-3 text-sm text-[var(--pc-text)] outline-none focus:border-[#1677ff]";
function AdminBounties({ onChanged }) {
  const queryClient = useQueryClient();
  const { getById } = usePlacesCatalog();
  const [status, setStatus] = reactExports.useState("");
  const [query, setQuery] = reactExports.useState("");
  const [creating, setCreating] = reactExports.useState(false);
  const [cancelling, setCancelling] = reactExports.useState(null);
  const bounties = useQuery({
    queryKey: ["admin-bounties"],
    queryFn: async () => (await apiClient.getBounties()).bounties
  });
  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ["admin-bounties"] });
    void queryClient.invalidateQueries({ queryKey: ["bounties"] });
    onChanged?.();
  };
  const cancel = useMutation({
    mutationFn: (b) => apiClient.cancelBounty(b.id),
    onSuccess: (_r, b) => {
      toast.success(`"${b.title}" cancelled`);
      refresh();
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Couldn't cancel"),
    onSettled: () => setCancelling(null)
  });
  const all = bounties.data ?? [];
  const q = query.trim().toLowerCase();
  const rows = all.filter((b) => !status || b.status === status).filter(
    (b) => !q || [b.title, b.neighborhood, b.placeId ? getById(b.placeId)?.name ?? "" : ""].some(
      (v) => v.toLowerCase().includes(q)
    )
  );
  const onOffer = all.filter((b) => b.status === "open").reduce((t, b) => t + b.reward, 0);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center gap-3 border-b border-[var(--pc-border-soft)] px-6 py-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "select",
        {
          value: status,
          onChange: (e) => setStatus(e.target.value),
          "aria-label": "Status",
          className: FIELD$2,
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "", children: "All statuses" }),
            Object.keys(STATUS_LABEL$1).map((s) => /* @__PURE__ */ jsxRuntimeExports.jsxs("option", { value: s, children: [
              STATUS_LABEL$1[s],
              " (",
              all.filter((b) => b.status === s).length,
              ")"
            ] }, s))
          ]
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative min-w-48 flex-1 sm:max-w-xs", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Search, { className: "pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--pc-text-3)]" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            value: query,
            onChange: (e) => setQuery(e.target.value),
            placeholder: "Search bounties",
            "aria-label": "Search bounties",
            className: cn(FIELD$2, "w-full pl-9")
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-sm text-[var(--pc-text-3)]", children: [
        onOffer.toLocaleString("en-US"),
        " ETB on offer"
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex-1" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { onClick: () => setCreating(true), children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { className: "h-4 w-4" }),
        " New bounty"
      ] })
    ] }),
    bounties.isLoading ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "px-6 py-12 text-center text-sm text-[var(--pc-text-3)]", children: "Loading bounties…" }) : rows.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "px-6 py-12 text-center text-sm text-[var(--pc-text-3)]", children: all.length ? "No bounties match." : "No bounties yet." }) : /* @__PURE__ */ jsxRuntimeExports.jsx(PagedRows, { items: rows, label: "bounties", children: (page) => /* @__PURE__ */ jsxRuntimeExports.jsxs(DataTable, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(THead, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { children: "Mission" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { children: "Place" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { className: "hidden md:table-cell", children: "Neighborhood" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { className: "text-right", children: "Reward" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { children: "Status" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { className: "text-right", children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "sr-only", children: "Actions" }) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { children: page.map((b) => /* @__PURE__ */ jsxRuntimeExports.jsxs(Tr, { className: "align-middle", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Td, { className: "font-medium", children: b.title }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Td, { children: b.placeId ? getById(b.placeId)?.name ?? b.placeId : "—" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Td, { className: "hidden md:table-cell", children: b.neighborhood }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Td, { className: "text-right whitespace-nowrap tabular-nums", children: [
          b.reward,
          " ETB"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Td, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(
          "span",
          {
            className: cn(
              "inline-block rounded border px-[7px] text-xs leading-5 whitespace-nowrap",
              STATUS_TONE$1[b.status]
            ),
            children: STATUS_LABEL$1[b.status]
          }
        ) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(ActionsTd, { children: (b.status === "open" || b.status === "claimed") && /* @__PURE__ */ jsxRuntimeExports.jsx(
          Button,
          {
            variant: "ghost",
            size: "icon",
            onClick: () => setCancelling(b),
            "aria-label": `Cancel ${b.title}`,
            children: /* @__PURE__ */ jsxRuntimeExports.jsx(Trash2, { className: "h-4 w-4" })
          }
        ) })
      ] }, b.id)) })
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(CreateBountyDialog, { open: creating, onClose: () => setCreating(false), onCreated: refresh }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(AlertDialog, { open: cancelling !== null, onOpenChange: (o) => !o && setCancelling(null), children: /* @__PURE__ */ jsxRuntimeExports.jsxs(AlertDialogContent, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(AlertDialogHeader, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(AlertDialogTitle, { children: [
          'Cancel "',
          cancelling?.title,
          '"?'
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(AlertDialogDescription, { children: cancelling?.status === "claimed" ? "A scout is working on it; they'll get a notification that it was cancelled." : "Scouts will no longer see it." })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(AlertDialogFooter, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(AlertDialogCancel, { children: "Keep it" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          AlertDialogAction,
          {
            onClick: (e) => {
              e.preventDefault();
              if (cancelling) cancel.mutate(cancelling);
            },
            disabled: cancel.isPending,
            className: "bg-[#c63a28] text-white hover:bg-[#d9533f]",
            children: [
              cancel.isPending && /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "h-4 w-4 animate-spin" }),
              "Cancel bounty"
            ]
          }
        )
      ] })
    ] }) })
  ] });
}
function CreateBountyDialog({
  open,
  onClose,
  onCreated
}) {
  const { allItems } = usePlacesCatalog();
  const [title, setTitle] = reactExports.useState("");
  const [placeId, setPlaceId] = reactExports.useState("");
  const [neighborhood, setNeighborhood] = reactExports.useState("");
  const [reward, setReward] = reactExports.useState("50");
  const create = useMutation({
    mutationFn: () => apiClient.createBounty({
      title: title.trim(),
      neighborhood: neighborhood.trim(),
      reward: Number(reward),
      placeId: placeId || void 0
    }),
    onSuccess: () => {
      toast.success("Bounty posted for scouts");
      onCreated();
      setTitle("");
      setPlaceId("");
      setNeighborhood("");
      setReward("50");
      onClose();
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Couldn't create the bounty")
  });
  const valid = title.trim().length >= 3 && neighborhood.trim().length >= 2 && Number.isInteger(Number(reward));
  const places = [...allItems].sort((a, b) => a.name.localeCompare(b.name));
  return /* @__PURE__ */ jsxRuntimeExports.jsx(Dialog, { open, onOpenChange: (o) => !o && !create.isPending && onClose(), children: /* @__PURE__ */ jsxRuntimeExports.jsx(DialogContent, { className: "sm:max-w-md", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "form",
    {
      onSubmit: (e) => {
        e.preventDefault();
        if (valid) create.mutate();
      },
      className: "space-y-4",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogHeader, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(DialogTitle, { children: "New scout bounty" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(DialogDescription, { children: "A mission scouts can claim, e.g. checking opening hours or photographing an entrance. The reward is paid when you approve their submission." })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "bounty-title", children: "Mission" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            Input,
            {
              id: "bounty-title",
              value: title,
              onChange: (e) => setTitle(e.target.value),
              placeholder: "e.g. Confirm Sunday opening hours",
              maxLength: 140,
              autoFocus: true
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs(Label, { htmlFor: "bounty-place", children: [
            "Place ",
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-normal text-muted-foreground", children: "(optional)" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "select",
            {
              id: "bounty-place",
              value: placeId,
              onChange: (e) => {
                setPlaceId(e.target.value);
                const p = allItems.find((x) => x.id === e.target.value);
                if (p) setNeighborhood(p.neighborhood);
              },
              className: "h-9 w-full rounded-md border border-input bg-background px-3 text-sm",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "", children: "No specific place" }),
                places.map((p) => /* @__PURE__ */ jsxRuntimeExports.jsxs("option", { value: p.id, children: [
                  p.name,
                  " · ",
                  p.neighborhood
                ] }, p.id))
              ]
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-4", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "bounty-area", children: "Neighborhood" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Input,
              {
                id: "bounty-area",
                value: neighborhood,
                onChange: (e) => setNeighborhood(e.target.value),
                maxLength: 60
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "bounty-reward", children: "Reward (ETB)" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Input,
              {
                id: "bounty-reward",
                inputMode: "numeric",
                value: reward,
                onChange: (e) => setReward(e.target.value.replace(/\D/g, ""))
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogFooter, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { type: "button", variant: "outline", onClick: onClose, disabled: create.isPending, children: "Cancel" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { type: "submit", disabled: !valid || create.isPending, children: [
            create.isPending && /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "h-4 w-4 animate-spin" }),
            "Post bounty"
          ] })
        ] })
      ]
    }
  ) }) });
}
const STATUS_LABEL = {
  active: "Live",
  pending: "Pending review",
  archived: "Archived"
};
const STATUS_TONE = {
  active: "border-[#cfe5dc] bg-[#e7f2ee] text-[#2f7d62]",
  pending: "border-[#f0dcb0] bg-[#f8f0de] text-[#a97620]",
  archived: "border-[var(--pc-border)] bg-[var(--pc-bg)] text-[var(--pc-text-3)]"
};
const FIELD$1 = "h-9 rounded-md border border-[var(--pc-border)] bg-[var(--pc-surface)] px-3 text-sm text-[var(--pc-text)] outline-none focus:border-[#1677ff]";
const isEvent = (p) => p.kind === "event" || p.category.toLowerCase().includes("event");
function formatEventDate(p) {
  if (!p.startsAt) return p.eventDate ?? "—";
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Addis_Ababa",
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(p.startsAt));
}
function AdminListings({ kind, onChanged }) {
  const queryClient = useQueryClient();
  const [tab, setTab] = reactExports.useState("all");
  const [when, setWhen] = reactExports.useState("upcoming");
  const [query, setQuery] = reactExports.useState("");
  const [category, setCategory] = reactExports.useState("");
  const [editing, setEditing] = reactExports.useState(null);
  const edit = (target) => setEditing(target);
  const [rejecting, setRejecting] = reactExports.useState(null);
  const [deleting, setDeleting] = reactExports.useState(null);
  const [verifying, setVerifying] = reactExports.useState(null);
  const [verifyBusy, setVerifyBusy] = reactExports.useState(false);
  const verify = async (place, phoneConfirmed) => {
    setVerifyBusy(true);
    try {
      await apiClient.verifyPlace(place.id, phoneConfirmed);
      toast.success(`${place.name} marked as verified`);
      setVerifying(null);
      refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Couldn't mark it as verified");
    } finally {
      setVerifyBusy(false);
    }
  };
  const places = useQuery({
    queryKey: ["admin-all-places"],
    queryFn: async () => (await apiClient.getMyPlaces()).places
  });
  const orgs = useQuery({
    queryKey: ["admin-organizations"],
    queryFn: async () => (await apiClient.getAdminOrganizations()).organizations
  });
  const orgName = new Map((orgs.data ?? []).map((o) => [o.id, o.name]));
  const preferred = kind === "event" ? "organizer" : "business";
  const orgOptions = [...orgs.data ?? []].sort(
    (a, b) => Number(b.type === preferred) - Number(a.type === preferred) || a.name.localeCompare(b.name)
  ).map((o) => ({ id: o.id, name: o.type === "organizer" ? `${o.name} (organizer)` : o.name }));
  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ["admin-all-places"] });
    void queryClient.invalidateQueries({ queryKey: ["places-catalog"] });
    onChanged?.();
  };
  const act = useMutation({
    mutationFn: async ({
      action,
      place,
      note
    }) => {
      if (action === "approve") return apiClient.approvePlace(place.id);
      if (action === "reject") return apiClient.rejectPlace(place.id, note);
      if (action === "archive") return apiClient.updatePlace(place.id, { status: "archived" });
      if (action === "restore") return apiClient.updatePlace(place.id, { status: "active" });
      if (action === "delete") return apiClient.deletePlace(place.id);
      throw new Error("Unknown action");
    },
    onSuccess: (_r, { action, place }) => {
      const done = {
        approve: "is live",
        reject: "was rejected",
        archive: "is archived and hidden",
        restore: "is live again",
        delete: "was deleted"
      };
      toast.success(`${place.name} ${done[action]}`);
      refresh();
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Something went wrong"),
    onSettled: (_r, _e, { action }) => {
      if (action === "reject") setRejecting(null);
      if (action === "delete") setDeleting(null);
    }
  });
  const all = (places.data ?? []).filter((p) => kind === "event" ? isEvent(p) : !isEvent(p));
  const now = Date.now();
  const inWhen = (p) => {
    if (kind !== "event" || when === "all") return true;
    const end = p.endsAt ?? p.startsAt;
    if (!end) return when === "upcoming";
    return when === "upcoming" ? new Date(end).getTime() >= now : new Date(end).getTime() < now;
  };
  const scoped = all.filter(inWhen);
  const counts = {
    all: scoped.length,
    active: scoped.filter((p) => p.status === "active").length,
    pending: scoped.filter((p) => p.status === "pending").length,
    archived: scoped.filter((p) => p.status === "archived").length
  };
  const q = query.trim().toLowerCase();
  const rows = scoped.filter((p) => tab === "all" || p.status === tab).filter((p) => !category || p.category === category).filter(
    (p) => !q || [
      p.name,
      p.neighborhood,
      p.category,
      p.venueName ?? "",
      orgName.get(p.organizationId ?? "") ?? ""
    ].some((v) => v.toLowerCase().includes(q))
  ).sort(
    (a, b) => kind === "event" && a.startsAt && b.startsAt ? (when === "past" ? -1 : 1) * (new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime()) : (b.updatedAt ?? b.createdAt ?? "").localeCompare(a.updatedAt ?? a.createdAt ?? "")
  );
  const noun = kind === "event" ? "event" : "venue";
  const categories = kind === "event" ? EVENT_CATEGORIES : PLACE_CATEGORIES;
  const busyFor = (p) => act.isPending && act.variables?.place.id === p.id;
  if (kind === "event" && editing !== null) {
    return (
      // The events section is a card without padding; the editor brings its own.
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "px-4 py-6 sm:px-6 sm:py-8", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
        EventEditorView,
        {
          target: editing,
          admin: true,
          organizations: orgOptions,
          onBack: () => setEditing(null),
          onSaved: refresh
        }
      ) })
    );
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center gap-3 border-b border-[var(--pc-border-soft)] px-6 py-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "div",
        {
          role: "tablist",
          "aria-label": "Status",
          className: "flex flex-wrap gap-1 rounded-md bg-[var(--pc-hover)] p-1",
          children: ["all", "active", "pending", "archived"].map((t) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              role: "tab",
              "aria-selected": tab === t,
              onClick: () => setTab(t),
              className: cn(
                "rounded px-3 py-1 text-sm transition-colors",
                tab === t ? "bg-[var(--pc-surface)] font-medium text-[var(--pc-text)] shadow-sm" : "text-[var(--pc-text-2)] hover:text-[var(--pc-text)]"
              ),
              children: [
                t === "all" ? "All" : STATUS_LABEL[t],
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "ml-1.5 text-xs text-[var(--pc-text-3)] tabular-nums", children: counts[t] })
              ]
            },
            t
          ))
        }
      ),
      kind === "event" && /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "select",
        {
          value: when,
          onChange: (e) => setWhen(e.target.value),
          "aria-label": "When",
          className: FIELD$1,
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "upcoming", children: "Upcoming" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "past", children: "Past" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "all", children: "Any date" })
          ]
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "select",
        {
          value: category,
          onChange: (e) => setCategory(e.target.value),
          "aria-label": "Category",
          className: FIELD$1,
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "", children: "All categories" }),
            categories.map((c) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: c, children: c }, c))
          ]
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative min-w-48 flex-1 sm:max-w-xs", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Search, { className: "pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--pc-text-3)]" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            value: query,
            onChange: (e) => setQuery(e.target.value),
            placeholder: `Search ${noun}s`,
            "aria-label": `Search ${noun}s`,
            className: cn(FIELD$1, "w-full pl-9")
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex-1" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { onClick: () => edit("new"), children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { className: "h-4 w-4" }),
        " ",
        kind === "event" ? "Create event" : "Add venue"
      ] })
    ] }),
    places.isLoading ? /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "flex items-center justify-center gap-2 px-6 py-12 text-sm text-[var(--pc-text-3)]", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "h-4 w-4 animate-spin" }),
      " Loading ",
      noun,
      "s…"
    ] }) : places.isError ? /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "px-6 py-12 text-center text-sm text-destructive", children: [
      "Couldn't load ",
      noun,
      "s. Is the API running?"
    ] }) : rows.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "px-6 py-12 text-center text-sm text-[var(--pc-text-3)]", children: all.length === 0 ? `No ${noun}s yet.` : `No ${noun}s match these filters.` }) : /* @__PURE__ */ jsxRuntimeExports.jsx(PagedRows, { items: rows, label: `${noun}s`, children: (page) => /* @__PURE__ */ jsxRuntimeExports.jsxs(DataTable, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(THead, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { children: kind === "event" ? "Event" : "Venue" }),
        kind === "event" ? /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { children: "Date" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { children: "Category" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { className: "hidden lg:table-cell", children: kind === "event" ? "Organizer" : "Organization" }),
        kind === "event" ? /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { className: "hidden md:table-cell", children: "Tickets" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { className: "hidden md:table-cell text-right", children: "Rating" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { children: "Status" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { className: "hidden xl:table-cell", children: "Updated" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { className: "text-right", children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "sr-only", children: "Actions" }) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { children: page.map((p) => /* @__PURE__ */ jsxRuntimeExports.jsxs(Tr, { className: "align-middle", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Td, { children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
          p.images?.[0] ? /* @__PURE__ */ jsxRuntimeExports.jsx(
            "img",
            {
              src: p.images[0],
              alt: "",
              className: "h-10 w-14 shrink-0 rounded-md object-cover"
            }
          ) : /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "grid h-10 w-14 shrink-0 place-items-center rounded-md bg-[var(--pc-hover)] text-xs text-[var(--pc-text-3)]", children: "No image" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "truncate font-medium", children: p.name }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "truncate text-xs text-[var(--pc-text-3)]", children: kind === "event" ? [p.venueName, p.neighborhood].filter(Boolean).join(" · ") : p.neighborhood })
          ] })
        ] }) }),
        kind === "event" ? /* @__PURE__ */ jsxRuntimeExports.jsx(Td, { className: "whitespace-nowrap", children: formatEventDate(p) }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Td, { className: "whitespace-nowrap", children: p.category }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Td, { className: "hidden lg:table-cell", children: p.organizationId ? orgName.get(p.organizationId) ?? "—" : /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[var(--pc-text-3)]", children: "Platform" }) }),
        kind === "event" ? /* @__PURE__ */ jsxRuntimeExports.jsx(Td, { className: "hidden whitespace-nowrap md:table-cell", children: p.eventPrice ?? "—" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Td, { className: "hidden text-right tabular-nums md:table-cell", children: p.reviewCount ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
          p.rating?.toFixed(1),
          " ",
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs text-[var(--pc-text-3)]", children: [
            "(",
            p.reviewCount,
            ")"
          ] })
        ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[var(--pc-text-3)]", children: "—" }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Td, { children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center gap-1.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "span",
            {
              className: cn(
                "inline-block rounded border px-[7px] text-xs leading-5 whitespace-nowrap",
                STATUS_TONE[p.status ?? "active"]
              ),
              children: STATUS_LABEL[p.status ?? "active"]
            }
          ),
          p.visibility === "unlisted" && /* @__PURE__ */ jsxRuntimeExports.jsx(
            "span",
            {
              title: "Only people with the link can see it",
              className: "text-[var(--pc-text-3)]",
              children: /* @__PURE__ */ jsxRuntimeExports.jsx(EyeOff, { className: "h-3.5 w-3.5", "aria-label": "Unlisted" })
            }
          ),
          kind === "place" && p.lastVerifiedAt && /* @__PURE__ */ jsxRuntimeExports.jsx(
            "span",
            {
              title: `Verified ${timeAgo(p.lastVerifiedAt)}${p.phoneVerifiedAt ? ", phone confirmed" : ""}`,
              className: "text-[#2f7d62]",
              children: /* @__PURE__ */ jsxRuntimeExports.jsx(BadgeCheck, { className: "h-3.5 w-3.5", "aria-label": "Verified" })
            }
          )
        ] }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Td, { className: "hidden whitespace-nowrap text-[var(--pc-text-3)] xl:table-cell", children: p.updatedAt ? timeAgo(p.updatedAt) : "—" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(ActionsTd, { children: [
          p.status === "pending" && /* @__PURE__ */ jsxRuntimeExports.jsxs(
            Button,
            {
              size: "sm",
              disabled: busyFor(p),
              onClick: () => act.mutate({ action: "approve", place: p }),
              children: [
                busyFor(p) && act.variables?.action === "approve" ? /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "h-4 w-4 animate-spin" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "h-4 w-4" }),
                "Approve"
              ]
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(DropdownMenu, { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(DropdownMenuTrigger, { asChild: true, children: /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "ghost", size: "icon", "aria-label": `Actions for ${p.name}`, children: /* @__PURE__ */ jsxRuntimeExports.jsx(Ellipsis, { className: "h-4 w-4" }) }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(DropdownMenuContent, { align: "end", className: "w-48", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs(DropdownMenuItem, { onSelect: () => edit(p), children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Pencil, { className: "h-4 w-4" }),
                " Edit"
              ] }),
              kind === "place" && /* @__PURE__ */ jsxRuntimeExports.jsxs(DropdownMenuItem, { onSelect: () => setVerifying(p), children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(BadgeCheck, { className: "h-4 w-4" }),
                " Mark as verified…"
              ] }),
              p.status !== "archived" && /* @__PURE__ */ jsxRuntimeExports.jsx(DropdownMenuItem, { asChild: true, children: /* @__PURE__ */ jsxRuntimeExports.jsxs(Link, { to: "/places/$id", params: { id: p.id }, target: "_blank", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(ExternalLink, { className: "h-4 w-4" }),
                " Open page"
              ] }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(DropdownMenuSeparator, {}),
              p.status === "pending" && /* @__PURE__ */ jsxRuntimeExports.jsxs(DropdownMenuItem, { onSelect: () => setRejecting(p), children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(CircleX, { className: "h-4 w-4" }),
                " Reject…"
              ] }),
              p.status === "active" && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                DropdownMenuItem,
                {
                  onSelect: () => act.mutate({ action: "archive", place: p }),
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(Archive, { className: "h-4 w-4" }),
                    " Archive"
                  ]
                }
              ),
              p.status === "archived" && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                DropdownMenuItem,
                {
                  onSelect: () => act.mutate({ action: "restore", place: p }),
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(ArchiveRestore, { className: "h-4 w-4" }),
                    " Restore"
                  ]
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                DropdownMenuItem,
                {
                  onSelect: () => setDeleting(p),
                  className: "text-[#c63a28] focus:text-[#c63a28]",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(Trash2, { className: "h-4 w-4" }),
                    " Delete…"
                  ]
                }
              )
            ] })
          ] })
        ] })
      ] }, p.id)) })
    ] }) }),
    kind === "place" && /* @__PURE__ */ jsxRuntimeExports.jsx(
      ListingFormDialog,
      {
        open: editing !== null,
        onClose: () => setEditing(null),
        place: editing === "new" ? null : editing,
        mode: "admin",
        kind: "place",
        organizations: orgOptions,
        onSaved: refresh
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      VerifyDialog,
      {
        place: verifying,
        busy: verifyBusy,
        onClose: () => setVerifying(null),
        onVerify: (phoneConfirmed) => verifying && void verify(verifying, phoneConfirmed)
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      RejectDialog,
      {
        place: rejecting,
        busy: act.isPending,
        onClose: () => setRejecting(null),
        onReject: (note) => rejecting && act.mutate({ action: "reject", place: rejecting, note })
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(AlertDialog, { open: deleting !== null, onOpenChange: (o) => !o && setDeleting(null), children: /* @__PURE__ */ jsxRuntimeExports.jsxs(AlertDialogContent, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(AlertDialogHeader, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(AlertDialogTitle, { children: [
          "Delete ",
          deleting?.name,
          "?"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(AlertDialogDescription, { children: [
          "This removes the ",
          noun,
          " for good, with its prices",
          kind === "event" ? ", tickets" : "",
          " and reports. To hide it but keep everything, archive it instead."
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(AlertDialogFooter, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(AlertDialogCancel, { children: "Cancel" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          AlertDialogAction,
          {
            onClick: (e) => {
              e.preventDefault();
              if (deleting) act.mutate({ action: "delete", place: deleting });
            },
            disabled: act.isPending,
            className: "bg-[#c63a28] text-white hover:bg-[#d9533f]",
            children: [
              act.isPending && /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "h-4 w-4 animate-spin" }),
              "Delete for good"
            ]
          }
        )
      ] })
    ] }) })
  ] });
}
function VerifyDialog({
  place,
  busy,
  onClose,
  onVerify
}) {
  const [phoneConfirmed, setPhoneConfirmed] = reactExports.useState(false);
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    Dialog,
    {
      open: place !== null,
      onOpenChange: (o) => {
        if (!o && !busy) {
          setPhoneConfirmed(false);
          onClose();
        }
      },
      children: /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogContent, { className: "sm:max-w-md", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogHeader, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogTitle, { children: [
            "Mark ",
            place?.name,
            " as verified?"
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(DialogDescription, { children: `Visitors see "Checked by our team" with today's date. Do this after checking the name, location, prices and visitor info in person or by phone.` })
        ] }),
        place?.phone ? /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex items-start gap-3 rounded-lg border p-3 text-sm", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "input",
            {
              type: "checkbox",
              checked: phoneConfirmed,
              onChange: (e) => setPhoneConfirmed(e.target.checked),
              className: "mt-0.5 h-4 w-4"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
            "I called ",
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-medium", children: place.phone }),
            " and it reached this place"
          ] })
        ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground", children: "This listing has no phone number to confirm." }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogFooter, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "outline", onClick: onClose, disabled: busy, children: "Cancel" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            Button,
            {
              onClick: () => {
                onVerify(phoneConfirmed);
                setPhoneConfirmed(false);
              },
              disabled: busy,
              children: [
                busy && /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "h-4 w-4 animate-spin" }),
                "Mark as verified"
              ]
            }
          )
        ] })
      ] })
    }
  );
}
function RejectDialog({
  place,
  busy,
  onClose,
  onReject
}) {
  const [note, setNote] = reactExports.useState("");
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    Dialog,
    {
      open: place !== null,
      onOpenChange: (o) => {
        if (!o && !busy) {
          setNote("");
          onClose();
        }
      },
      children: /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogContent, { className: "sm:max-w-md", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogHeader, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogTitle, { children: [
            "Reject ",
            place?.name,
            "?"
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(DialogDescription, { children: "It won't be published. Whoever submitted it gets a notification with your reason." })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs(Label, { htmlFor: "reject-listing-note", children: [
            "Reason ",
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-normal text-muted-foreground", children: "(optional)" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            Textarea,
            {
              id: "reject-listing-note",
              value: note,
              onChange: (e) => setNote(e.target.value),
              rows: 3,
              maxLength: 500,
              placeholder: "e.g. This place is already listed as Tomoca Coffee."
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogFooter, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "outline", onClick: onClose, disabled: busy, children: "Cancel" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            Button,
            {
              onClick: () => {
                onReject(note.trim());
                setNote("");
              },
              disabled: busy,
              className: "bg-[#c63a28] text-white hover:bg-[#d9533f]",
              children: [
                busy && /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "h-4 w-4 animate-spin" }),
                "Reject listing"
              ]
            }
          )
        ] })
      ] })
    }
  );
}
function AdminOrganizations() {
  const queryClient = useQueryClient();
  const [open, setOpen] = reactExports.useState(null);
  const orgs = useQuery({
    queryKey: ["admin-organizations"],
    queryFn: async () => (await apiClient.getAdminOrganizations()).organizations
  });
  const toggle = useMutation({
    mutationFn: (o) => o.suspended ? apiClient.unsuspendOrganization(o.id) : apiClient.suspendOrganization(o.id),
    onSuccess: (res) => {
      toast.success(
        res.organization.suspended ? `${res.organization.name} suspended` : `${res.organization.name} is active again`
      );
      void queryClient.invalidateQueries({ queryKey: ["admin-organizations"] });
      void queryClient.invalidateQueries({ queryKey: ["places-catalog"] });
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Could not update the organization")
  });
  if (orgs.isLoading)
    return /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "px-6 py-8 text-sm text-[var(--pc-text-3)]", children: "Loading organizations…" });
  if (orgs.isError)
    return /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "px-6 py-8 text-sm text-destructive", children: "Couldn't load organizations. Is the API running?" });
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    PagedRows,
    {
      items: orgs.data ?? [],
      label: "organizations",
      searchPlaceholder: "Search organizations",
      matches: (o, q) => [o.name, o.slug, o.neighborhood ?? ""].some((v) => v.toLowerCase().includes(q)),
      children: (list) => /* @__PURE__ */ jsxRuntimeExports.jsxs(DataTable, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(THead, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { children: "Organization" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { children: "Type" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { className: "text-right", children: "Members" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { className: "text-right", children: "Listings" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { className: "hidden lg:table-cell", children: "Neighborhood" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { className: "hidden md:table-cell", children: "Joined" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { children: "Status" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { className: "text-right", children: "Actions" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { children: list.map((o) => /* @__PURE__ */ jsxRuntimeExports.jsxs(reactExports.Fragment, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs(Tr, { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Td, { className: "font-semibold", children: o.name }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Td, { className: "whitespace-nowrap", children: o.type === "organizer" ? "Event organizer" : "Business" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Td, { className: "text-right tabular-nums", children: o.members }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Td, { className: "text-right tabular-nums", children: o.listings }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Td, { className: "hidden lg:table-cell", children: o.neighborhood ?? "—" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Td, { className: "hidden whitespace-nowrap text-[var(--pc-text-3)] md:table-cell", children: timeAgo(o.createdAt) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Td, { children: o.suspended ? /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "rounded border border-[#f3c4bd] bg-[#fdecea] px-1.5 text-xs font-medium text-[#c63a28]", children: "Suspended" }) : /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs text-[#2f7d62]", children: "Active" }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(ActionsTd, { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                Button,
                {
                  variant: "ghost",
                  size: "sm",
                  "aria-expanded": open === o.id,
                  onClick: () => setOpen(open === o.id ? null : o.id),
                  children: [
                    "Team",
                    " ",
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      ChevronDown,
                      {
                        className: `h-4 w-4 transition ${open === o.id ? "rotate-180" : ""}`
                      }
                    )
                  ]
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                Button,
                {
                  variant: o.suspended ? "default" : "outline",
                  size: "sm",
                  disabled: toggle.isPending,
                  onClick: () => {
                    if (o.suspended || window.confirm(
                      `Suspend ${o.name}? Its listings disappear from the site and its team can't edit until you lift it.`
                    ))
                      toggle.mutate(o);
                  },
                  children: o.suspended ? "Lift suspension" : "Suspend"
                }
              )
            ] })
          ] }),
          open === o.id && /* @__PURE__ */ jsxRuntimeExports.jsx("tr", { className: "bg-[var(--pc-bg)]", children: /* @__PURE__ */ jsxRuntimeExports.jsx("td", { colSpan: 8, className: "px-4 py-3", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Members, { orgId: o.id }) }) })
        ] }, o.id)) })
      ] })
    }
  );
}
function Members({ orgId }) {
  const members = useQuery({
    queryKey: ["org-members", orgId],
    queryFn: async () => (await apiClient.getOrganizationMembers(orgId)).members
  });
  if (members.isLoading) return /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-[var(--pc-text-3)]", children: "Loading…" });
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(DataTable, { className: "rounded-lg border border-[var(--pc-border-soft)] bg-[var(--pc-surface)]", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs(THead, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { children: "Member" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { children: "Email" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { children: "Role" })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { children: (members.data ?? []).map((m) => /* @__PURE__ */ jsxRuntimeExports.jsxs(Tr, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Td, { children: m.name }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Td, { className: "text-[var(--pc-text-3)]", children: m.email }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Td, { className: "capitalize text-[var(--pc-text-2)]", children: m.role })
    ] }, m.userId)) })
  ] });
}
const PAGE_SIZE = 20;
function AdminReviews() {
  const queryClient = useQueryClient();
  const { getById } = usePlacesCatalog();
  const [search, setSearch] = reactExports.useState("");
  const [q, setQ] = reactExports.useState("");
  const [cursors, setCursors] = reactExports.useState([void 0]);
  const [deleting, setDeleting] = reactExports.useState(null);
  const page = cursors.length - 1;
  reactExports.useEffect(() => {
    const t = setTimeout(() => setQ(search.trim()), 300);
    return () => clearTimeout(t);
  }, [search]);
  reactExports.useEffect(() => setCursors([void 0]), [q]);
  const reviews = useQuery({
    queryKey: ["admin-reviews", q, cursors[page]],
    queryFn: () => apiClient.getAdminReviews({ q, limit: PAGE_SIZE, cursor: cursors[page] }),
    placeholderData: keepPreviousData
  });
  const remove = useMutation({
    mutationFn: (r) => apiClient.deleteReview(r.id),
    onSuccess: () => {
      toast.success("Review removed and the place's rating updated");
      void queryClient.invalidateQueries({ queryKey: ["admin-reviews"] });
      void queryClient.invalidateQueries({ queryKey: ["places-catalog"] });
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Couldn't remove the review"),
    onSettled: () => setDeleting(null)
  });
  const rows = reviews.data?.reviews ?? [];
  const next = reviews.data?.nextCursor ?? null;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center gap-3 border-b border-[var(--pc-border-soft)] px-6 py-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative w-full max-w-sm", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Search, { className: "pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--pc-text-3)]" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            value: search,
            onChange: (e) => setSearch(e.target.value),
            placeholder: "Search by author, text or place id",
            "aria-label": "Search reviews",
            className: "h-9 w-full rounded-md border border-[var(--pc-border)] bg-[var(--pc-surface)] pr-3 pl-9 text-sm outline-none focus:border-[#1677ff]"
          }
        )
      ] }),
      reviews.isFetching && /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "h-4 w-4 animate-spin text-[var(--pc-text-3)]" })
    ] }),
    reviews.isLoading ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "px-6 py-12 text-center text-sm text-[var(--pc-text-3)]", children: "Loading reviews…" }) : reviews.isError ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "px-6 py-12 text-center text-sm text-destructive", children: "Couldn't load reviews." }) : rows.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "px-6 py-12 text-center text-sm text-[var(--pc-text-3)]", children: "No reviews found." }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(DataTable, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(THead, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { children: "Place" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { children: "Rating" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { children: "Review" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { className: "hidden md:table-cell", children: "Author" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { className: "hidden md:table-cell", children: "Posted" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { className: "text-right", children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "sr-only", children: "Actions" }) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { children: rows.map((r) => /* @__PURE__ */ jsxRuntimeExports.jsxs(Tr, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Td, { className: "whitespace-nowrap", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
          Link,
          {
            to: "/places/$id",
            params: { id: r.placeId },
            className: "font-medium hover:underline",
            children: getById(r.placeId)?.name ?? r.placeId
          }
        ) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Td, { className: "whitespace-nowrap", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "inline-flex items-center gap-1 tabular-nums", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Star, { className: "h-3.5 w-3.5 fill-[#f5a623] text-[#f5a623]", "aria-hidden": true }),
          r.rating
        ] }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Td, { className: "max-w-md text-[var(--pc-text-2)]", children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "line-clamp-3", children: r.text }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Td, { className: "hidden md:table-cell", children: r.author }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Td, { className: "hidden whitespace-nowrap text-[var(--pc-text-3)] md:table-cell", children: timeAgo(r.createdAt) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(ActionsTd, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(
          Button,
          {
            variant: "ghost",
            size: "icon",
            onClick: () => setDeleting(r),
            "aria-label": `Remove review by ${r.author}`,
            children: /* @__PURE__ */ jsxRuntimeExports.jsx(Trash2, { className: "h-4 w-4" })
          }
        ) })
      ] }, r.id)) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-3 border-t border-[var(--pc-border-soft)] px-6 py-3 text-sm text-[var(--pc-text-2)]", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
        "Page ",
        page + 1
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          Button,
          {
            variant: "outline",
            size: "sm",
            disabled: page === 0 || reviews.isFetching,
            onClick: () => setCursors((c) => c.slice(0, -1)),
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronLeft, { className: "h-4 w-4" }),
              " Previous"
            ]
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          Button,
          {
            variant: "outline",
            size: "sm",
            disabled: !next || reviews.isFetching,
            onClick: () => next && setCursors((c) => [...c, next]),
            children: [
              "Next ",
              /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronRight, { className: "h-4 w-4" })
            ]
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(AlertDialog, { open: deleting !== null, onOpenChange: (o) => !o && setDeleting(null), children: /* @__PURE__ */ jsxRuntimeExports.jsxs(AlertDialogContent, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(AlertDialogHeader, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(AlertDialogTitle, { children: "Remove this review?" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(AlertDialogDescription, { children: [
          "“",
          deleting?.text.slice(0, 140),
          (deleting?.text.length ?? 0) > 140 ? "…" : "",
          "” by ",
          deleting?.author,
          ". It's taken out of the place's rating. This can't be undone."
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(AlertDialogFooter, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(AlertDialogCancel, { children: "Keep it" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          AlertDialogAction,
          {
            onClick: (e) => {
              e.preventDefault();
              if (deleting) remove.mutate(deleting);
            },
            disabled: remove.isPending,
            className: "bg-[#c63a28] text-white hover:bg-[#d9533f]",
            children: [
              remove.isPending && /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "h-4 w-4 animate-spin" }),
              "Remove review"
            ]
          }
        )
      ] })
    ] }) })
  ] });
}
const ROLES = [
  { value: "customer", label: "Traveler", help: "Browses, saves places and plans trips." },
  { value: "scout", label: "Scout", help: "Claims verification bounties and earns points." },
  { value: "business", label: "Business", help: "Manages venues for their organization." },
  {
    value: "organizer",
    label: "Event organizer",
    help: "Publishes events for their organization."
  },
  { value: "admin", label: "Admin", help: "Full access to moderation and every account." }
];
const ROLE_LABEL = Object.fromEntries(ROLES.map((r) => [r.value, r.label]));
const ROLE_TONE = {
  admin: "border-[#f3c4bd] bg-[#fdecea] text-[#c63a28]",
  business: "border-[#cfe1ff] bg-[#e9f2ff] text-[#1677ff]",
  organizer: "border-[#e0d4f7] bg-[#f3eefc] text-[#7046c2]",
  scout: "border-[#cfe5dc] bg-[#e7f2ee] text-[#2f7d62]",
  customer: "border-[var(--pc-border)] bg-[var(--pc-bg)] text-[var(--pc-text-2)]"
};
const FIELD = "h-9 rounded-md border border-[var(--pc-border)] bg-[var(--pc-surface)] px-3 text-sm text-[var(--pc-text)] outline-none focus:border-[#1677ff]";
function useDebounced(value, ms) {
  const [debounced, setDebounced] = reactExports.useState(value);
  reactExports.useEffect(() => {
    const t = setTimeout(() => setDebounced(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return debounced;
}
function AdminUsers() {
  const { user: me } = useAppStore();
  const queryClient = useQueryClient();
  const [search, setSearch] = reactExports.useState("");
  const [role, setRole] = reactExports.useState("");
  const [pageSize, setPageSize] = reactExports.useState(PAGE_SIZES[1]);
  const [cursors, setCursors] = reactExports.useState([void 0]);
  const [editing, setEditing] = reactExports.useState(null);
  const [revoking, setRevoking] = reactExports.useState(null);
  const q = useDebounced(search.trim(), 300);
  const page = cursors.length - 1;
  reactExports.useEffect(() => setCursors([void 0]), [q, role, pageSize]);
  const users = useQuery({
    queryKey: ["admin-users", q, role, pageSize, cursors[page]],
    queryFn: () => apiClient.getAdminUsers({
      q,
      role: role || void 0,
      limit: pageSize,
      cursor: cursors[page]
    }),
    placeholderData: keepPreviousData
  });
  const revoke = useMutation({
    mutationFn: (u) => apiClient.revokeUserSessions(u.id),
    onSuccess: (_r, u) => toast.success(`${u.name} was signed out everywhere`),
    onError: (err) => toast.error(err instanceof Error ? err.message : "Could not end sessions"),
    onSettled: () => setRevoking(null)
  });
  const rows = users.data?.users ?? [];
  const nextCursor = users.data?.nextCursor ?? null;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center gap-3 border-b border-[var(--pc-border-soft)] px-6 py-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative w-full max-w-sm", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Search, { className: "pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--pc-text-3)]" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            value: search,
            onChange: (e) => setSearch(e.target.value),
            placeholder: "Search by name or email",
            "aria-label": "Search users",
            className: cn(FIELD, "w-full pl-9")
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "select",
        {
          value: role,
          onChange: (e) => setRole(e.target.value),
          "aria-label": "Filter by role",
          className: FIELD,
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "", children: "All roles" }),
            ROLES.map((r) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: r.value, children: r.label }, r.value))
          ]
        }
      ),
      users.isFetching && /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "h-4 w-4 animate-spin text-[var(--pc-text-3)]" })
    ] }),
    users.isError ? /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "px-6 py-10 text-center text-sm text-destructive", children: [
      "Couldn't load users. ",
      users.error instanceof Error ? users.error.message : ""
    ] }) : users.isLoading ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "px-6 py-10 text-center text-sm text-[var(--pc-text-3)]", children: "Loading users…" }) : rows.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "px-6 py-10 text-center text-sm text-[var(--pc-text-3)]", children: [
      "No users match",
      q ? ` “${q}”` : "",
      "."
    ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(DataTable, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(THead, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { children: "User" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { children: "Role" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { className: "hidden lg:table-cell", children: "Neighborhood" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { className: "hidden xl:table-cell", children: "Phone" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { className: "hidden md:table-cell", children: "Last sign-in" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { className: "hidden md:table-cell", children: "Joined" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { className: "text-right", children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "sr-only", children: "Actions" }) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { children: rows.map((u) => {
        const self = u.id === me?.id;
        return /* @__PURE__ */ jsxRuntimeExports.jsxs(Tr, { className: "align-middle", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Td, { children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[var(--pc-hover)] text-sm font-semibold text-[var(--pc-text-2)]", children: u.name.trim().charAt(0).toUpperCase() || "?" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "truncate font-medium", children: [
                u.name,
                self && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "ml-1.5 text-xs font-normal text-[var(--pc-text-3)]", children: "(you)" })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "truncate text-xs text-[var(--pc-text-3)]", children: u.email })
            ] })
          ] }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(Td, { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "span",
              {
                className: cn(
                  "inline-block rounded border px-[7px] text-xs leading-5 whitespace-nowrap",
                  ROLE_TONE[u.role]
                ),
                children: ROLE_LABEL[u.role]
              }
            ),
            u.role === "scout" && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "ml-2 text-xs text-[var(--pc-text-3)] tabular-nums", children: [
              u.scoutPoints,
              " pts"
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Td, { className: "hidden lg:table-cell", children: u.neighborhood ?? "—" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Td, { className: "hidden whitespace-nowrap xl:table-cell", children: u.phone ?? "—" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Td, { className: "hidden whitespace-nowrap text-[var(--pc-text-3)] md:table-cell", children: u.lastLoginAt ? timeAgo(u.lastLoginAt) : "Never" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Td, { className: "hidden whitespace-nowrap text-[var(--pc-text-3)] md:table-cell", children: timeAgo(u.createdAt) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(ActionsTd, { children: /* @__PURE__ */ jsxRuntimeExports.jsxs(DropdownMenu, { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(DropdownMenuTrigger, { asChild: true, children: /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "ghost", size: "icon", "aria-label": `Actions for ${u.name}`, children: /* @__PURE__ */ jsxRuntimeExports.jsx(Ellipsis, { className: "h-4 w-4" }) }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(DropdownMenuContent, { align: "end", className: "w-52", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs(DropdownMenuItem, { disabled: self, onSelect: () => setEditing(u), children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(UserCog, { className: "h-4 w-4" }),
                " Change role…"
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                DropdownMenuItem,
                {
                  disabled: self,
                  onSelect: () => setRevoking(u),
                  className: "text-[#c63a28] focus:text-[#c63a28]",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(LogOut, { className: "h-4 w-4" }),
                    " Sign out everywhere…"
                  ]
                }
              )
            ] })
          ] }) })
        ] }, u.id);
      }) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center justify-between gap-3 border-t border-[var(--pc-border-soft)] px-6 py-3 text-sm text-[var(--pc-text-2)]", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
        "Page ",
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-medium tabular-nums", children: page + 1 }),
        rows.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
          " ",
          "· ",
          rows.length,
          " user",
          rows.length === 1 ? "" : "s"
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex items-center gap-2", children: [
          "Rows",
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "select",
            {
              value: pageSize,
              onChange: (e) => setPageSize(Number(e.target.value)),
              className: cn(FIELD, "h-8 px-2"),
              children: PAGE_SIZES.map((n) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: n, children: n }, n))
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          Button,
          {
            variant: "outline",
            size: "sm",
            disabled: page === 0 || users.isFetching,
            onClick: () => setCursors((c) => c.slice(0, -1)),
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronLeft, { className: "h-4 w-4" }),
              " Previous"
            ]
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          Button,
          {
            variant: "outline",
            size: "sm",
            disabled: !nextCursor || users.isFetching,
            onClick: () => nextCursor && setCursors((c) => [...c, nextCursor]),
            children: [
              "Next ",
              /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronRight, { className: "h-4 w-4" })
            ]
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      ChangeRoleDialog,
      {
        user: editing,
        onClose: () => setEditing(null),
        onSaved: () => void queryClient.invalidateQueries({ queryKey: ["admin-users"] })
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(AlertDialog, { open: revoking !== null, onOpenChange: (o) => !o && setRevoking(null), children: /* @__PURE__ */ jsxRuntimeExports.jsxs(AlertDialogContent, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(AlertDialogHeader, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(AlertDialogTitle, { children: [
          "Sign ",
          revoking?.name,
          " out everywhere?"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(AlertDialogDescription, { children: "Every device they're signed in on is signed out within a few seconds. Their account and data stay as they are, and they can sign in again with their password." })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(AlertDialogFooter, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(AlertDialogCancel, { children: "Cancel" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          AlertDialogAction,
          {
            onClick: (e) => {
              e.preventDefault();
              if (revoking) revoke.mutate(revoking);
            },
            disabled: revoke.isPending,
            className: "bg-[#c63a28] text-white hover:bg-[#d9533f]",
            children: [
              revoke.isPending && /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "h-4 w-4 animate-spin" }),
              "Sign out everywhere"
            ]
          }
        )
      ] })
    ] }) })
  ] });
}
function ChangeRoleDialog({
  user,
  onClose,
  onSaved
}) {
  const [role, setRole] = reactExports.useState("customer");
  reactExports.useEffect(() => {
    if (user) setRole(user.role);
  }, [user]);
  const save = useMutation({
    mutationFn: () => apiClient.changeUserRole(user.id, role),
    onSuccess: (res) => {
      toast.success(`${res.user.name} is now ${ROLE_LABEL[res.user.role].toLowerCase()}`);
      onSaved();
      onClose();
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Could not change the role")
  });
  const unchanged = role === user?.role;
  return /* @__PURE__ */ jsxRuntimeExports.jsx(Dialog, { open: user !== null, onOpenChange: (o) => !o && onClose(), children: /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogContent, { className: "sm:max-w-md", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogHeader, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(DialogTitle, { children: "Change role" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogDescription, { children: [
        user?.name,
        " · ",
        user?.email
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("fieldset", { className: "space-y-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("legend", { className: "sr-only", children: "Role" }),
      ROLES.map((r) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "label",
        {
          className: cn(
            "flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition-colors",
            role === r.value ? "border-[#1677ff] bg-[#1677ff]/5" : "border-border hover:bg-muted/50"
          ),
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                type: "radio",
                name: "role",
                value: r.value,
                checked: role === r.value,
                onChange: () => setRole(r.value),
                className: "mt-1 accent-[#1677ff]"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "block text-sm font-medium", children: r.label }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "block text-xs text-muted-foreground", children: r.help })
            ] })
          ]
        },
        r.value
      ))
    ] }),
    role === "admin" && !unchanged && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "rounded-md border border-[#f0dcb0] bg-[#f8f0de] px-3 py-2 text-xs text-[#7a5418]", children: "Admins can approve accounts, suspend organizations and change anyone's role." }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogFooter, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "outline", onClick: onClose, children: "Cancel" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { disabled: unchanged || save.isPending, onClick: () => save.mutate(), children: [
        save.isPending && /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "h-4 w-4 animate-spin" }),
        "Save role"
      ] })
    ] })
  ] }) });
}
function SubmissionReviewDialog({
  submission,
  canReject,
  busy,
  onClose,
  onApprove,
  onReject
}) {
  const [rejecting, setRejecting] = reactExports.useState(false);
  const [reason, setReason] = reactExports.useState("");
  const [action, setAction] = reactExports.useState(null);
  reactExports.useEffect(() => {
    setRejecting(false);
    setReason("");
    setAction(null);
  }, [submission]);
  const run = async (kind) => {
    setAction(kind);
    try {
      await (kind === "approve" ? onApprove() : onReject(reason.trim()));
    } finally {
      setAction(null);
    }
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsx(Dialog, { open: submission !== null, onOpenChange: (o) => !o && !busy && onClose(), children: /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogContent, { className: "max-h-[90vh] overflow-y-auto sm:max-w-lg", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogHeader, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(DialogTitle, { children: "Review submission" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(DialogDescription, { children: submission?.title })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("dl", { className: "grid grid-cols-2 gap-4 rounded-lg border p-4 text-sm", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("dt", { className: "text-xs text-muted-foreground", children: "Place" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("dd", { className: "mt-0.5 font-medium", children: submission?.placeName ?? "—" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("dt", { className: "text-xs text-muted-foreground", children: "Reward" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("dd", { className: "mt-0.5 font-medium tabular-nums", children: [
          submission?.reward,
          " ETB"
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "col-span-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("dt", { className: "text-xs text-muted-foreground", children: "Scout's findings" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("dd", { className: "mt-1 whitespace-pre-wrap rounded-md bg-muted/50 p-3 leading-relaxed", children: submission?.note })
      ] })
    ] }),
    rejecting && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(Label, { htmlFor: "reject-reason", children: [
        "What should the scout fix?",
        " ",
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-normal text-muted-foreground", children: "(optional)" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        Textarea,
        {
          id: "reject-reason",
          value: reason,
          onChange: (e) => setReason(e.target.value),
          rows: 3,
          maxLength: 500,
          autoFocus: true,
          placeholder: "e.g. The photo doesn't show the entrance sign."
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: "The bounty goes back to the scout so they can submit again." })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(DialogFooter, { className: "gap-2 sm:justify-between", children: rejecting ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "outline", onClick: () => setRejecting(false), disabled: busy, children: "Back" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        Button,
        {
          onClick: () => void run("reject"),
          disabled: busy,
          className: "bg-[#c63a28] text-white hover:bg-[#d9533f]",
          children: [
            action === "reject" && /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "h-4 w-4 animate-spin" }),
            "Send back to scout"
          ]
        }
      )
    ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        Button,
        {
          variant: "outline",
          onClick: () => setRejecting(true),
          disabled: busy || !canReject,
          title: canReject ? void 0 : "Rejecting needs the API to be online",
          children: "Reject…"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { onClick: () => void run("approve"), disabled: busy, children: [
        action === "approve" && /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "h-4 w-4 animate-spin" }),
        "Approve · ",
        submission?.reward,
        " ETB"
      ] })
    ] }) })
  ] }) });
}
function useAdminDashboard(enabled) {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ["admin-dashboard"],
    queryFn: () => apiClient.getAdminDashboard(),
    enabled: enabled && Boolean(getApiToken()),
    staleTime: 15e3,
    retry: 1
  });
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
  return { ...query, refresh };
}
const VIZ = {
  primary: "#1677ff",
  /** Categorical order, validated for colour-blind separation. */
  series: ["#1677ff", "#f47230", "#00b894", "#f2a600"],
  empty: "var(--pc-border)",
  grid: "var(--pc-border-soft)",
  axis: "var(--pc-text-3)"
};
const axisProps = {
  tickLine: false,
  axisLine: false,
  tick: { fill: VIZ.axis, fontSize: 12 }
};
function Card({
  title,
  extra,
  children,
  className,
  bodyClassName
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "section",
    {
      className: cn(
        "rounded-[10px] border border-[var(--pc-border-soft)] bg-[var(--pc-surface)]",
        className
      ),
      children: [
        (title || extra) && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex min-h-14 items-center justify-between gap-3 border-b border-[var(--pc-border-soft)] px-6", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-base font-semibold", children: title }),
          extra && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-sm", children: extra })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: cn("p-6", bodyClassName), children })
      ]
    }
  );
}
function StatCard({
  label,
  help,
  value,
  note,
  children
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-[10px] border border-[var(--pc-border-soft)] bg-[var(--pc-surface)] p-5", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-2 flex items-center justify-between gap-2 text-[13px] text-[var(--pc-text-2)]", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: label }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(Tooltip, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(TooltipTrigger, { asChild: true, children: /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            "aria-label": `About ${label}`,
            className: "text-[var(--pc-text-3)] hover:text-[var(--pc-text-2)]",
            children: /* @__PURE__ */ jsxRuntimeExports.jsx(Info, { className: "h-3.5 w-3.5" })
          }
        ) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(TooltipContent, { className: "max-w-60", children: help })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { className: "block text-2xl font-semibold tracking-[-0.02em] tabular-nums", children: value }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-1 text-xs text-[var(--pc-text-3)]", children: note }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "-mx-1 mt-3 flex h-10 items-end", children })
  ] });
}
function Segmented({
  value,
  options,
  onChange,
  label
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { role: "radiogroup", "aria-label": label, className: "inline-flex", children: options.map((o, i) => {
    const on = o.value === value;
    return /* @__PURE__ */ jsxRuntimeExports.jsx(
      "button",
      {
        type: "button",
        role: "radio",
        "aria-checked": on,
        onClick: () => onChange(o.value),
        className: cn(
          "-ml-px h-8 border px-[15px] text-sm transition-colors first:ml-0",
          i === 0 && "rounded-l-md",
          i === options.length - 1 && "rounded-r-md",
          on ? "relative z-10 border-[#1677ff] bg-[#1677ff] text-white" : "border-[var(--pc-border)] bg-[var(--pc-surface)] text-[var(--pc-text)] hover:text-[#1677ff]"
        ),
        children: o.label
      },
      o.value
    );
  }) });
}
function makeTip(unit) {
  return function Tip({ active, payload }) {
    const d = payload?.[0]?.payload;
    if (!active || !d) return null;
    return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-[10px] border border-[var(--pc-border-soft)] bg-[var(--pc-surface)] px-3 py-2 text-xs shadow-[0_1px_2px_rgb(28_34_48/5%),0_6px_16px_-8px_rgb(28_34_48/14%)]", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-medium text-[var(--pc-text)]", children: d.label }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "mt-0.5 text-[var(--pc-text-2)]", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-semibold tabular-nums text-[var(--pc-text)]", children: d.value }),
        " ",
        unit
      ] })
    ] });
  };
}
function MiniColumns({ data, unit }) {
  if (data.length === 0) return null;
  return /* @__PURE__ */ jsxRuntimeExports.jsx(ResponsiveContainer, { width: "100%", height: 40, children: /* @__PURE__ */ jsxRuntimeExports.jsxs(BarChart, { data, margin: { top: 2, right: 4, bottom: 0, left: 4 }, barCategoryGap: 2, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(XAxis, { dataKey: "label", hide: true }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      Tooltip$1,
      {
        content: makeTip(unit),
        cursor: { fill: VIZ.grid },
        allowEscapeViewBox: { x: false, y: true },
        wrapperStyle: { zIndex: 20 }
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Bar, { dataKey: "value", fill: VIZ.primary, radius: [3, 3, 0, 0], isAnimationActive: false })
  ] }) });
}
function Meter({ percent, label }) {
  const p = Math.max(0, Math.min(100, Math.round(percent)));
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-3 flex w-full items-center gap-3 px-1", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "div",
      {
        className: "h-2 flex-1 overflow-hidden rounded-full bg-[var(--pc-hover)]",
        role: "meter",
        "aria-valuenow": p,
        "aria-valuemin": 0,
        "aria-valuemax": 100,
        "aria-label": label,
        children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "h-full rounded-full", style: { width: `${p}%`, background: VIZ.primary } })
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs tabular-nums text-[var(--pc-text-2)]", children: [
      p,
      "%"
    ] })
  ] });
}
function ColumnChart({ data, unit }) {
  const tilt = data.length > 6;
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "h-[300px]", children: /* @__PURE__ */ jsxRuntimeExports.jsx(ResponsiveContainer, { width: "100%", height: "100%", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(BarChart, { data, margin: { top: 8, right: 8, bottom: 0, left: -12 }, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(CartesianGrid, { stroke: VIZ.grid, strokeDasharray: "3 3", vertical: false }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      XAxis,
      {
        dataKey: "label",
        ...axisProps,
        interval: 0,
        height: tilt ? 56 : 30,
        angle: tilt ? -30 : 0,
        textAnchor: tilt ? "end" : "middle"
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(YAxis, { allowDecimals: false, ...axisProps }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Tooltip$1, { content: makeTip(unit), cursor: { fill: VIZ.grid } }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      Bar,
      {
        dataKey: "value",
        fill: VIZ.primary,
        radius: [4, 4, 0, 0],
        maxBarSize: 40,
        isAnimationActive: false
      }
    )
  ] }) }) });
}
function HBarChart({ data, unit }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "h-[288px]", children: /* @__PURE__ */ jsxRuntimeExports.jsx(ResponsiveContainer, { width: "100%", height: "100%", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(BarChart, { data, layout: "vertical", margin: { top: 4, right: 16, bottom: 4, left: 8 }, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(CartesianGrid, { stroke: VIZ.grid, strokeDasharray: "3 3", horizontal: false }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(XAxis, { type: "number", allowDecimals: false, ...axisProps }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(YAxis, { type: "category", dataKey: "label", width: 96, ...axisProps }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Tooltip$1, { content: makeTip(unit), cursor: { fill: VIZ.grid } }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      Bar,
      {
        dataKey: "value",
        fill: VIZ.primary,
        radius: [0, 4, 4, 0],
        maxBarSize: 22,
        isAnimationActive: false
      }
    )
  ] }) }) });
}
function Donut({
  data,
  colors,
  centerLabel,
  unit
}) {
  const total = data.reduce((s, d) => s + d.value, 0);
  const slices = total > 0 ? data.map((d, i) => ({ ...d, color: colors[i] })).filter((d) => d.value > 0) : [{ label: "None yet", value: 1, color: VIZ.empty }];
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative h-[220px]", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(ResponsiveContainer, { width: "100%", height: "100%", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(PieChart, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Tooltip$1, { content: total > 0 ? makeTip(unit) : () => null }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          Pie,
          {
            data: slices,
            dataKey: "value",
            nameKey: "label",
            innerRadius: 62,
            outerRadius: 94,
            paddingAngle: slices.length > 1 ? 2 : 0,
            stroke: "none",
            isAnimationActive: false,
            children: slices.map((d) => /* @__PURE__ */ jsxRuntimeExports.jsx(Cell, { fill: d.color }, d.label))
          }
        )
      ] }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "pointer-events-none absolute inset-0 flex flex-col items-center justify-center", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs text-[var(--pc-text-3)]", children: centerLabel }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-2xl font-semibold tabular-nums", children: total })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "mt-2 grid grid-cols-2 gap-x-4 gap-y-2 text-xs", children: data.map((d, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "span",
        {
          className: "h-2 w-2 shrink-0 rounded-full",
          style: { background: colors[i] },
          "aria-hidden": true
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "flex-1 truncate text-[var(--pc-text-2)]", children: d.label }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-medium tabular-nums", children: d.value })
    ] }, d.label)) })
  ] });
}
const ADMIN_SECTIONS = ["#overview", "#applications", "#listings", "#events", "#bounties", "#reviews", "#submissions", "#reports", "#prices", "#organizations", "#users"];
const card = "rounded-[10px] border border-[var(--pc-border-soft)] bg-[var(--pc-surface)]";
const SECTION_META = {
  "#overview": {
    title: "Analysis",
    description: `Catalog, pricing and moderation at a glance for ${BRAND}.`
  },
  "#applications": {
    title: "Account applications",
    description: "Approve businesses and event organizers before they can publish listings."
  },
  "#listings": {
    title: "Venues",
    description: "Every venue on the platform. Approve scouts' submissions, fix details, archive or delete."
  },
  "#events": {
    title: "Events",
    description: "Every event, upcoming and past, with its tickets. Create, edit, archive or delete."
  },
  "#bounties": {
    title: "Scout bounties",
    description: "Missions scouts can claim, and where each one is. Post new ones or cancel open ones."
  },
  "#reviews": {
    title: "Reviews",
    description: "Every review, newest first. Remove spam or abuse; ratings update automatically."
  },
  "#prices": {
    title: "Prices",
    description: "Fix any listing's prices. Prices you save are marked verified."
  },
  "#organizations": {
    title: "Organizations",
    description: "Businesses and event organizers on the platform, their teams, and suspensions."
  },
  "#users": {
    title: "Users",
    description: "Every account on the platform. Change roles or sign someone out of all devices."
  },
  "#submissions": {
    title: "Scout submissions",
    description: "Check each scout's findings, then approve to credit their reward."
  },
  "#reports": {
    title: "Reports",
    description: "Fix the listing yourself and resolve, or send a scout to check it in person."
  }
};
const PRICE_BANDS = [{
  label: "Free",
  max: 0
}, {
  label: "Up to 100",
  max: 100
}, {
  label: "101–300",
  max: 300
}, {
  label: "301–1,000",
  max: 1e3
}, {
  label: "Over 1,000",
  max: Infinity
}];
const TRUST_RANK = ["verified", "owner_reported", "unverified", "stale"];
const TRUST_TONE = {
  verified: "success",
  owner_reported: "info",
  unverified: "default",
  stale: "warning"
};
function bestTrust(prices) {
  const found = new Set((prices ?? []).map(priceTrust));
  return TRUST_RANK.find((t) => found.has(t)) ?? null;
}
const REPORT_TYPE_LABEL = {
  hours: "Opening hours",
  price: "Price",
  navigation: "Directions",
  closed: "Closed",
  location: "Location",
  photo: "Photos"
};
function AdminPage() {
  const {
    user,
    signOut,
    bounties: localBounties,
    reports: localReports,
    scoutSubmissions: localSubmissions,
    approveSubmission: approveLocalSubmission,
    approveBounty: approveLocalBounty,
    resolveReport: resolveLocalReport,
    createBountyFromReport: createLocalBounty,
    syncFromApi
  } = useAppStore();
  const [rawSection, setSection] = useHashSection(ADMIN_SECTIONS);
  const section = rawSection;
  const [busyKey, setBusyKey] = reactExports.useState(null);
  const [reviewing, setReviewing] = reactExports.useState(null);
  const isAdmin = user?.role === "admin";
  const catalog = usePlacesCatalog();
  const {
    getById
  } = catalog;
  const [catalogTab, setCatalogTab] = reactExports.useState("category");
  const admin = useAdminDashboard(isAdmin);
  const {
    data: apiOnline
  } = useApiHealth();
  if (!isAdmin) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx(PortalAccessGate, { brand: "Admin", title: "Admin dashboard", description: `Moderation, account approvals, listings and scout operations for ${BRAND}.`, loginTo: "/admin-login", loginLabel: "Admin login", icon: Shield });
  }
  const data = admin.data;
  const live = Boolean(data);
  const bountyById = new Map((data?.bounties ?? localBounties).map((b) => [b.id, b]));
  const submissions = live ? data.submissions.filter((s) => s.status === "pending").map((s) => {
    const bounty = bountyById.get(s.bountyId);
    return {
      id: s.id,
      bountyId: s.bountyId,
      note: s.note,
      title: bounty?.title ?? "Scout mission",
      reward: bounty?.reward ?? 0,
      placeId: bounty?.placeId
    };
  }) : localSubmissions.filter((s) => s.status === "pending").map((s) => ({
    id: s.id,
    bountyId: s.bountyId,
    note: s.note,
    title: s.missionTitle,
    reward: s.reward,
    placeId: bountyById.get(s.bountyId)?.placeId
  }));
  const reports = live ? data.reports : localReports.map((r) => ({
    ...r,
    bountyCreated: r.bountyCreated ?? false
  }));
  const applications = data?.roleApplications ?? [];
  const pendingPlaces = data?.stats.pendingPlaces ?? data?.pendingPlaces?.length ?? 0;
  const pendingEvents = (data?.pendingPlaces ?? []).filter((p) => p.kind === "event").length;
  const pendingVenues = Math.max(0, pendingPlaces - pendingEvents);
  const openBounties = data?.stats.openBounties ?? localBounties.filter((b) => b.status === "open").length;
  const queue = [{
    section: "#applications",
    label: "Account applications",
    detail: "Businesses and organizers waiting for access",
    count: applications.length,
    icon: Users
  }, {
    section: "#listings",
    label: "Listings to review",
    detail: "Places added by scouts, not yet public",
    count: pendingPlaces,
    icon: Landmark
  }, {
    section: "#submissions",
    label: "Scout submissions",
    detail: "Completed missions waiting for approval",
    count: submissions.length,
    icon: ClipboardCheck
  }, {
    section: "#reports",
    label: "Open reports",
    detail: "Problems reported by visitors",
    count: reports.length,
    icon: FileExclamationPoint
  }];
  const waiting = queue.reduce((sum, q) => sum + q.count, 0);
  const navItems = [{
    label: "Analysis",
    href: "#overview",
    icon: ChartColumn,
    group: "Dashboard"
  }, {
    label: "Applications",
    href: "#applications",
    icon: Users,
    badge: applications.length,
    group: "Moderation"
  }, {
    label: "Submissions",
    href: "#submissions",
    icon: ClipboardCheck,
    badge: submissions.length,
    group: "Moderation"
  }, {
    label: "Reports",
    href: "#reports",
    icon: FileExclamationPoint,
    badge: reports.length,
    group: "Moderation"
  }, {
    label: "Reviews",
    href: "#reviews",
    icon: MessageSquareText,
    group: "Moderation"
  }, {
    label: "Venues",
    href: "#listings",
    icon: Landmark,
    badge: pendingVenues,
    group: "Catalog"
  }, {
    label: "Events",
    href: "#events",
    icon: CalendarDays,
    badge: pendingEvents,
    group: "Catalog"
  }, {
    label: "Prices",
    href: "#prices",
    icon: Banknote,
    group: "Catalog"
  }, {
    label: "Bounties",
    href: "#bounties",
    icon: Target,
    group: "Scouting"
  }, {
    label: "Organizations",
    href: "#organizations",
    icon: Building2,
    group: "Directory"
  }, {
    label: "Users",
    href: "#users",
    icon: UserRound,
    group: "Directory"
  }];
  const run = async (key, action, success) => {
    setBusyKey(key);
    try {
      await action();
      toast.success(success);
      await admin.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusyKey(null);
    }
  };
  const approveApplication = (a) => run(`app-${a.id}`, () => apiClient.approveRoleApplication(a.id), `${a.organizationName} approved — they can now sign in`);
  const rejectApplication = (a) => run(`app-${a.id}`, () => apiClient.rejectRoleApplication(a.id), `${a.organizationName} rejected`);
  const approveSubmission = (s) => run(`sub-${s.id ?? s.bountyId}`, async () => {
    if (live && s.id) {
      await apiClient.approveSubmission(s.id);
      await syncFromApi();
    } else if (s.id) approveLocalSubmission(s.id);
    else approveLocalBounty(s.bountyId);
  }, `Submission approved · ${s.reward} ETB reward`);
  const rejectSubmission = (s, note) => run(`sub-${s.id ?? s.bountyId}`, async () => {
    if (!s.id) throw new Error("Rejecting needs the API. Refresh once it is online.");
    await apiClient.rejectSubmission(s.id, note);
    await syncFromApi();
  }, "Submission sent back to the scout");
  const resolveReport = (r) => run(`rep-${r.id}`, async () => {
    if (live) await apiClient.resolveReport(r.id);
    else resolveLocalReport(r.id);
  }, "Report resolved");
  const sendScout = (r) => run(`rep-${r.id}`, async () => {
    if (live) await apiClient.createReportBounty(r.id);
    else createLocalBounty(r.id, {
      placeId: r.placeId,
      type: r.type
    });
  }, "Scout bounty created to re-check this place");
  const placeName = (id) => id ? getById(id)?.name ?? id : void 0;
  const allItems = catalog.allItems;
  const countBy = (keyOf) => {
    const counts = /* @__PURE__ */ new Map();
    for (const d of allItems) counts.set(keyOf(d), (counts.get(keyOf(d)) ?? 0) + 1);
    return [...counts].map(([label, value]) => ({
      label,
      value
    })).sort((x, y) => y.value - x.value);
  };
  const byCategory = countBy((d) => TYPE_LABELS[d.type]);
  const byNeighborhoodAll = countBy((d) => d.neighborhood || "Unknown");
  const byNeighborhood = byNeighborhoodAll.length > 10 ? [...byNeighborhoodAll.slice(0, 9), {
    label: "Other",
    value: byNeighborhoodAll.slice(9).reduce((t, d) => t + d.value, 0)
  }] : byNeighborhoodAll;
  const trustCounts = {
    verified: 0,
    owner_reported: 0,
    unverified: 0,
    stale: 0
  };
  for (const d of allItems) for (const pr of d.prices ?? []) trustCounts[priceTrust(pr)] += 1;
  const trustData = Object.keys(trustCounts).map((k) => ({
    label: PRICE_TRUST_LABEL[k],
    value: trustCounts[k]
  }));
  const pricedItems = allItems.filter((d) => (d.prices?.length ?? 0) > 0);
  const coverage = allItems.length ? pricedItems.length / allItems.length * 100 : 0;
  const bandCounts = PRICE_BANDS.map((band) => ({
    label: band.label,
    value: 0
  }));
  for (const d of pricedItems) {
    const cost = cheapestPerPerson(d);
    const idx = PRICE_BANDS.findIndex((band) => cost <= band.max);
    bandCounts[idx === -1 ? PRICE_BANDS.length - 1 : idx].value += 1;
  }
  const costBands = [...bandCounts, {
    label: "No price yet",
    value: allItems.length - pricedItems.length
  }];
  const bounties = data?.bounties ?? localBounties;
  const pipeline = ["open", "claimed", "submitted", "approved"].map((st) => ({
    label: st.charAt(0).toUpperCase() + st.slice(1),
    value: bounties.filter((bo) => bo.status === st).length
  }));
  const rewardsOnOffer = bounties.filter((bo) => bo.status === "open").reduce((t, bo) => t + (bo.reward ?? 0), 0);
  const topRated = catalog.destinations.filter(isRated).sort((x, y) => y.rating - x.rating || y.reviewCount - x.reviewCount).slice(0, 6);
  const overview = /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-24", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "xl:col-span-6", children: /* @__PURE__ */ jsxRuntimeExports.jsx(StatCard, { label: "Listings in the app", help: "Places and events people can see, including the sample listings. Hover a column to see its category.", value: allItems.length.toLocaleString("en-US"), note: `${pendingPlaces} awaiting review`, children: /* @__PURE__ */ jsxRuntimeExports.jsx(MiniColumns, { data: byCategory, unit: "listings" }) }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "xl:col-span-6", children: /* @__PURE__ */ jsxRuntimeExports.jsx(StatCard, { label: "Waiting for review", help: "Applications, listings, scout submissions and reports that need an admin.", value: waiting, note: waiting === 0 ? "All caught up" : "Across 4 queues", children: /* @__PURE__ */ jsxRuntimeExports.jsx(MiniColumns, { data: queue.map((q) => ({
      label: q.label,
      value: q.count
    })), unit: "waiting" }) }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "xl:col-span-6", children: /* @__PURE__ */ jsxRuntimeExports.jsx(StatCard, { label: "Open scout bounties", help: "Missions scouts can pick up, and where the rest are in the pipeline.", value: openBounties, note: `${formatEtb(rewardsOnOffer)} on offer`, children: /* @__PURE__ */ jsxRuntimeExports.jsx(MiniColumns, { data: pipeline, unit: "bounties" }) }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "xl:col-span-6", children: /* @__PURE__ */ jsxRuntimeExports.jsx(StatCard, { label: "Price coverage", help: "Share of listings with at least one price. Visitors need prices to plan a trip within budget.", value: `${Math.round(coverage)}%`, note: `${trustCounts.verified} verified prices`, children: /* @__PURE__ */ jsxRuntimeExports.jsx(Meter, { percent: coverage, label: "Listings with a price" }) }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Card, { className: "sm:col-span-2 xl:col-span-16", title: catalogTab === "category" ? "Listings by category" : "Listings by neighborhood", extra: /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[var(--pc-text-3)]", children: [
      allItems.length,
      " listings"
    ] }), children: /* @__PURE__ */ jsxRuntimeExports.jsx(ColumnChart, { data: catalogTab === "category" ? byCategory : byNeighborhood, unit: "listings" }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Card, { className: "sm:col-span-2 xl:col-span-8", title: "Price trust", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Donut, { data: trustData, colors: VIZ.series, centerLabel: "Prices", unit: "prices" }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Card, { className: "sm:col-span-2 xl:col-span-10", title: "Cost to visit, per person", children: /* @__PURE__ */ jsxRuntimeExports.jsx(HBarChart, { data: costBands, unit: "listings" }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Card, { className: "sm:col-span-2 xl:col-span-14", title: "Top rated places", bodyClassName: "p-0", children: topRated.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx(Empty, { icon: MapPin, text: "No reviewed places yet." }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "overflow-x-auto", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "w-full text-sm", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { className: "bg-[var(--pc-hover)] text-left text-[var(--pc-text)]", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-2.5 font-medium", children: "Place" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "hidden px-4 py-2.5 font-medium md:table-cell", children: "Category" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-2.5 text-right font-medium", children: "From" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-2.5 text-right font-medium", children: "Rating" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-2.5 font-medium", children: "Price status" })
      ] }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { children: topRated.map((d) => {
        const from = fromPriceLabel(d.prices);
        const trust = bestTrust(d.prices);
        return /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { className: "border-t border-[var(--pc-border-soft)]", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("td", { className: "px-4 py-2.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/places/$id", params: {
              id: d.id
            }, className: "font-medium hover:text-[#1677ff]", children: d.name }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs text-[var(--pc-text-3)]", children: d.neighborhood })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "hidden px-4 py-2.5 md:table-cell", children: TYPE_LABEL[d.type] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-2.5 text-right whitespace-nowrap tabular-nums", children: from ?? "—" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("td", { className: "px-4 py-2.5 text-right tabular-nums", children: [
            d.rating.toFixed(1),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "ml-1 text-xs text-[var(--pc-text-3)]", children: [
              "(",
              d.reviewCount,
              ")"
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-2.5", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Tag, { tone: trust ? TRUST_TONE[trust] : "default", children: trust ? PRICE_TRUST_LABEL[trust] : "No price" }) })
        ] }, d.id);
      }) })
    ] }) }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Card, { className: "sm:col-span-2 xl:col-span-8", title: "Needs your attention", bodyClassName: "p-0", extra: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[var(--pc-text-3)]", children: waiting === 0 ? "All caught up" : `${waiting} waiting` }), children: /* @__PURE__ */ jsxRuntimeExports.jsxs(DataTable, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(THead, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { children: "Queue" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { className: "text-right", children: "Waiting" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { className: "text-right", children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "sr-only", children: "Action" }) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { children: queue.map((q) => /* @__PURE__ */ jsxRuntimeExports.jsxs(Tr, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Td, { children: /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(q.icon, { className: cn("h-4 w-4 shrink-0", q.count > 0 ? "text-[#a97620]" : "text-[var(--pc-text-3)]") }),
          q.label
        ] }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Td, { className: cn("text-right font-semibold tabular-nums", q.count === 0 && "text-[var(--pc-text-3)]"), children: q.count }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Td, { className: "text-right", children: /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", onClick: () => setSection(q.section), disabled: q.count === 0, className: "text-[#1677ff] hover:text-[#4096ff] disabled:cursor-default disabled:text-[var(--pc-border-strong)]", children: "Review" }) })
      ] }, q.section)) })
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Card, { className: "sm:col-span-2 xl:col-span-10", title: "Latest reports", bodyClassName: "p-0", extra: reports.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", onClick: () => setSection("#reports"), className: "text-[#1677ff] hover:text-[#4096ff]", children: "View all" }), children: reports.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx(Empty, { icon: CircleCheck, text: "No open reports." }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(DataTable, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(THead, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { children: "Type" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { children: "Place" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { children: "Message" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { className: "text-right", children: "When" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { children: reports.slice(0, 4).map((r) => /* @__PURE__ */ jsxRuntimeExports.jsxs(Tr, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Td, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(TypeTag, { type: r.type }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Td, { className: "font-medium whitespace-nowrap", children: placeName(r.placeId) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Td, { className: "max-w-64 truncate text-[var(--pc-text-2)]", children: r.message }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Td, { className: "text-right text-xs whitespace-nowrap text-[var(--pc-text-3)]", children: timeAgo(r.createdAt) })
      ] }, r.id)) })
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Card, { className: "sm:col-span-2 xl:col-span-6", title: "System status", bodyClassName: "p-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(DataTable, { children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tbody", { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(StatusRow, { label: "API", ok: Boolean(apiOnline), value: apiOnline ? "Online" : "Unreachable" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(StatusRow, { label: "Admin data", ok: live, value: live ? "Live" : admin.isLoading ? "Loading…" : "Demo data" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(Tr, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Td, { className: "text-[var(--pc-text-2)]", children: "Registered users" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Td, { className: "text-right font-medium tabular-nums", children: data?.stats.users ?? "—" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(Tr, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Td, { className: "text-[var(--pc-text-2)]", children: "Last updated" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Td, { className: "text-right font-medium", children: admin.dataUpdatedAt ? timeAgo(new Date(admin.dataUpdatedAt).toISOString()) : "—" })
      ] })
    ] }) }) })
  ] });
  const applicationsSection = /* @__PURE__ */ jsxRuntimeExports.jsx(SectionCard, { title: "Account applications", count: applications.length, children: !live ? /* @__PURE__ */ jsxRuntimeExports.jsx(Empty, { icon: TriangleAlert, text: "Applications need the API. Refresh once it is online." }) : applications.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx(Empty, { icon: CircleCheck, text: "No applications waiting." }) : /* @__PURE__ */ jsxRuntimeExports.jsx(PagedRows, { items: applications, label: "applications", searchPlaceholder: "Search applications", matches: (a, q) => [a.organizationName, a.name, a.email, a.neighborhood ?? ""].some((v) => v.toLowerCase().includes(q)), children: (rows) => /* @__PURE__ */ jsxRuntimeExports.jsxs(DataTable, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs(THead, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { children: "Organization" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { children: "Type" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { children: "Applicant" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { className: "hidden lg:table-cell", children: "Neighborhood" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { className: "hidden xl:table-cell", children: "Notes" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { children: "Applied" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { className: "text-right", children: "Actions" })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { children: rows.map((a) => {
      const busy = busyKey === `app-${a.id}`;
      return /* @__PURE__ */ jsxRuntimeExports.jsxs(Tr, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Td, { className: "font-semibold", children: a.organizationName }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Td, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(Tag, { children: a.requestedRole === "organizer" ? "Event organizer" : "Business" }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Td, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { children: a.name }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-xs text-[var(--pc-text-3)]", children: [
            a.email,
            a.phone ? ` · ${a.phone}` : ""
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Td, { className: "hidden lg:table-cell", children: a.neighborhood ?? "—" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Td, { className: "hidden max-w-64 text-[var(--pc-text-2)] xl:table-cell", children: a.notes ? `“${a.notes}”` : "—" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Td, { className: "whitespace-nowrap text-[var(--pc-text-3)]", children: timeAgo(a.createdAt) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(ActionsTd, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(ConfirmButton, { label: "Reject", title: `Reject ${a.organizationName}?`, description: "They won't get access, and will need to apply again.", confirmLabel: "Reject application", disabled: busy, onConfirm: () => void rejectApplication(a) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(PrimaryButton, { busy, onClick: () => void approveApplication(a), children: "Approve" })
        ] })
      ] }, a.id);
    }) })
  ] }) }) });
  const listingsSection = /* @__PURE__ */ jsxRuntimeExports.jsx("section", { className: card, children: /* @__PURE__ */ jsxRuntimeExports.jsx(AdminListings, { kind: "place", onChanged: () => void admin.refresh() }) });
  const submissionsSection = /* @__PURE__ */ jsxRuntimeExports.jsx(SectionCard, { title: "Scout submissions", count: submissions.length, children: submissions.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx(Empty, { icon: CircleCheck, text: "No submissions waiting." }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(PagedRows, { items: submissions, label: "submissions", searchPlaceholder: "Search submissions", matches: (s, q) => [s.title, s.note, placeName(s.placeId) ?? ""].some((v) => v.toLowerCase().includes(q)), children: (rows) => /* @__PURE__ */ jsxRuntimeExports.jsxs(DataTable, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(THead, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { children: "Mission" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { children: "Place" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { children: "Scout note" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { className: "text-right", children: "Reward" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { className: "text-right", children: "Actions" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { children: rows.map((s) => {
        const key = `sub-${s.id ?? s.bountyId}`;
        return /* @__PURE__ */ jsxRuntimeExports.jsxs(Tr, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Td, { className: "font-semibold", children: s.title }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Td, { className: "whitespace-nowrap", children: s.placeId ? placeName(s.placeId) : "—" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Td, { className: "max-w-80 text-[var(--pc-text-2)]", children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "line-clamp-2", children: s.note }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(Td, { className: "text-right whitespace-nowrap tabular-nums", children: [
            s.reward,
            " ETB"
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(ActionsTd, { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", onClick: () => setReviewing(s), className: DEFAULT_BTN, children: "Review" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(PrimaryButton, { busy: busyKey === key, onClick: () => void approveSubmission(s), children: "Approve" })
          ] })
        ] }, key);
      }) })
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "px-6 py-3 text-xs text-[var(--pc-text-3)]", children: "Approving records the reward for the scout. TeleBirr transfers are not sent automatically yet." })
  ] }) });
  const reportsSection = /* @__PURE__ */ jsxRuntimeExports.jsx(SectionCard, { title: "Reports", count: reports.length, children: reports.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx(Empty, { icon: CircleCheck, text: "No open reports." }) : /* @__PURE__ */ jsxRuntimeExports.jsx(PagedRows, { items: reports, label: "reports", searchPlaceholder: "Search reports", matches: (r, q) => [r.type, r.message, placeName(r.placeId) ?? ""].some((v) => v.toLowerCase().includes(q)), children: (rows) => /* @__PURE__ */ jsxRuntimeExports.jsxs(DataTable, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs(THead, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { children: "Type" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { children: "Place" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { children: "Message" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { children: "Reported" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { className: "text-right", children: "Actions" })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { children: rows.map((r) => {
      const busy = busyKey === `rep-${r.id}`;
      return /* @__PURE__ */ jsxRuntimeExports.jsxs(Tr, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Td, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(TypeTag, { type: r.type }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Td, { className: "whitespace-nowrap", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/places/$id", params: {
          id: r.placeId
        }, className: "font-semibold hover:underline", children: placeName(r.placeId) }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Td, { className: "max-w-80 text-[var(--pc-text-2)]", children: r.message }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Td, { className: "whitespace-nowrap text-[var(--pc-text-3)]", children: timeAgo(r.createdAt) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(ActionsTd, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", disabled: busy || r.bountyCreated, onClick: () => void sendScout(r), className: DEFAULT_BTN, children: r.bountyCreated ? "Scout sent" : "Send a scout" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(PrimaryButton, { busy, onClick: () => void resolveReport(r), children: "Resolve" })
        ] })
      ] }, r.id);
    }) })
  ] }) }) });
  const sections = {
    "#overview": overview,
    "#applications": applicationsSection,
    "#listings": listingsSection,
    "#events": /* @__PURE__ */ jsxRuntimeExports.jsx("section", { className: card, children: /* @__PURE__ */ jsxRuntimeExports.jsx(AdminListings, { kind: "event", onChanged: () => void admin.refresh() }) }),
    "#bounties": /* @__PURE__ */ jsxRuntimeExports.jsx("section", { className: card, children: /* @__PURE__ */ jsxRuntimeExports.jsx(AdminBounties, { onChanged: () => void admin.refresh() }) }),
    "#reviews": /* @__PURE__ */ jsxRuntimeExports.jsx("section", { className: card, children: /* @__PURE__ */ jsxRuntimeExports.jsx(AdminReviews, {}) }),
    "#prices": /* @__PURE__ */ jsxRuntimeExports.jsx("section", { className: `${card} p-6`, children: /* @__PURE__ */ jsxRuntimeExports.jsx(AdminPrices, {}) }),
    "#organizations": /* @__PURE__ */ jsxRuntimeExports.jsx("section", { className: card, children: /* @__PURE__ */ jsxRuntimeExports.jsx(AdminOrganizations, {}) }),
    "#users": /* @__PURE__ */ jsxRuntimeExports.jsx("section", { className: card, children: /* @__PURE__ */ jsxRuntimeExports.jsx(AdminUsers, {}) }),
    "#submissions": submissionsSection,
    "#reports": reportsSection
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(PortalDashboardShell, { brand: "Admin", title: SECTION_META[section].title, subtitle: SECTION_META[section].description, userName: user.name, userEmail: user.email, icon: Shield, navItems, activeHref: section, onNavigate: (item) => setSection(item.href), onSignOut: () => {
    signOut();
    toast.success("Signed out");
  }, actions: /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
    section === "#overview" && /* @__PURE__ */ jsxRuntimeExports.jsx(Segmented, { label: "Chart breakdown", value: catalogTab, onChange: setCatalogTab, options: [{
      value: "category",
      label: "Category"
    }, {
      value: "neighborhood",
      label: "Neighborhood"
    }] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { type: "button", onClick: () => void admin.refresh(), disabled: admin.isFetching, className: DEFAULT_BTN, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(RefreshCw, { className: cn("h-4 w-4", admin.isFetching && "animate-spin") }),
      admin.isFetching ? "Refreshing…" : "Refresh"
    ] })
  ] }), children: [
    admin.isError && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-4 flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#f0dcb0] bg-[#f8f0de] px-4 py-2.5 text-sm text-[#7a5418]", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
        "Couldn't load live admin data",
        admin.error instanceof Error ? ` (${admin.error.message})` : "",
        ". Showing this device's demo data."
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", onClick: () => void admin.refresh(), className: "font-semibold", children: "Try again" })
    ] }),
    sections[section],
    /* @__PURE__ */ jsxRuntimeExports.jsx(SubmissionReviewDialog, { submission: reviewing && {
      ...reviewing,
      placeName: placeName(reviewing.placeId)
    }, canReject: live && Boolean(reviewing?.id), busy: reviewing ? busyKey === `sub-${reviewing.id ?? reviewing.bountyId}` : false, onClose: () => setReviewing(null), onApprove: async () => {
      if (reviewing) await approveSubmission(reviewing);
      setReviewing(null);
    }, onReject: async (note) => {
      if (reviewing) await rejectSubmission(reviewing, note);
      setReviewing(null);
    } })
  ] });
}
function SectionCard({
  title,
  count,
  countLabel = "waiting",
  children
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: card, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex min-h-14 flex-wrap items-center justify-between gap-3 border-b border-[var(--pc-border-soft)] px-6", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-base font-semibold", children: title }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(Tag, { tone: count > 0 ? "warning" : "default", children: [
        count,
        " ",
        countLabel
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { children })
  ] });
}
const TAG_TONE = {
  default: "border-[var(--pc-border)] bg-[var(--pc-bg)] text-[var(--pc-text-2)]",
  success: "border-[#cfe5dc] bg-[#e7f2ee] text-[#2f7d62]",
  info: "border-[#cfe1ff] bg-[#e9f2ff] text-[#1677ff]",
  warning: "border-[#f0dcb0] bg-[#f8f0de] text-[#a97620]"
};
function Tag({
  tone = "default",
  children
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: cn("inline-block shrink-0 rounded border px-[7px] text-xs leading-5 whitespace-nowrap", TAG_TONE[tone]), children });
}
const DEFAULT_BTN = "inline-flex h-8 items-center justify-center gap-2 rounded-md border border-[var(--pc-border)] bg-[var(--pc-surface)] px-[15px] text-sm text-[var(--pc-text)] transition-colors hover:border-[#1677ff] hover:text-[#1677ff] disabled:cursor-not-allowed disabled:opacity-50";
function StatusRow({
  label,
  ok,
  value
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(Tr, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(Td, { className: "text-[var(--pc-text-2)]", children: label }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Td, { className: "text-right font-medium", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "inline-flex items-center gap-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: cn("h-2 w-2 rounded-full", ok ? "bg-[#2f7d62]" : "bg-[#a97620]"), "aria-hidden": true }),
      value
    ] }) })
  ] });
}
function TypeTag({
  type
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: /* @__PURE__ */ jsxRuntimeExports.jsx(Tag, { tone: "warning", children: REPORT_TYPE_LABEL[type] ?? type.charAt(0).toUpperCase() + type.slice(1) }) });
}
function Empty({
  icon: Icon,
  text
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col items-center gap-2 py-10 text-center text-sm text-[var(--pc-text-3)]", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { className: "h-8 w-8 text-[var(--pc-border-strong)]" }),
    text
  ] });
}
function PrimaryButton({
  busy,
  onClick,
  children
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { type: "button", onClick, disabled: busy, className: "inline-flex h-8 min-w-20 items-center justify-center gap-2 rounded-md bg-[#1677ff] px-[15px] text-sm text-white shadow-[0_2px_0_rgb(5_145_255/10%)] transition-colors hover:bg-[#4096ff] disabled:opacity-60", children: [
    busy && /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "h-3.5 w-3.5 animate-spin" }),
    children
  ] });
}
function ConfirmButton({
  label,
  title,
  description,
  confirmLabel,
  disabled,
  onConfirm
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(AlertDialog, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(AlertDialogTrigger, { asChild: true, children: /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", disabled, className: DEFAULT_BTN, children: label }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(AlertDialogContent, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(AlertDialogHeader, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(AlertDialogTitle, { children: title }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(AlertDialogDescription, { children: description })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(AlertDialogFooter, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(AlertDialogCancel, { children: "Cancel" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(AlertDialogAction, { onClick: onConfirm, className: "bg-[#c63a28] text-white hover:bg-[#d9533f]", children: confirmLabel })
      ] })
    ] })
  ] });
}
function AdminPrices() {
  const places = useQuery({
    queryKey: ["admin-all-places"],
    queryFn: async () => (await apiClient.getMyPlaces()).places
  });
  if (places.isLoading) return /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-[var(--pc-text-3)]", children: "Loading listings…" });
  if (places.isError) return /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-destructive", children: "Couldn't load listings. Is the API running?" });
  const sorted = [...places.data ?? []].sort((a, b) => a.name.localeCompare(b.name));
  return /* @__PURE__ */ jsxRuntimeExports.jsx(PriceManager, { places: sorted });
}
export {
  AdminPage as component
};
