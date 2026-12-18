import { j as jsxRuntimeExports, r as reactExports } from "../_libs/react.mjs";
import { i as cn } from "./dropdown-menu-YJIo7UPg.mjs";
import { a as useQuery } from "../_libs/tanstack__react-query.mjs";
import { L as Link } from "../_libs/tanstack__react-router.mjs";
import { t as toast } from "../_libs/sonner.mjs";
import { B as Button } from "./button-qvJpUJMM.mjs";
import { D as Dialog, a as DialogContent, d as DialogHeader, e as DialogTitle, b as DialogDescription, c as DialogFooter } from "./dialog-B8x3ZpEH.mjs";
import { R as Root, T as Thumb } from "../_libs/radix-ui__react-switch.mjs";
import { apiClient } from "./router-WmYntewz.mjs";
import { E as EVENT_CATEGORIES, P as PLACE_CATEGORIES } from "./pricing-aQ8NG905.mjs";
import { R as Root$1 } from "../_libs/radix-ui__react-label.mjs";
import { c as cva } from "../_libs/class-variance-authority.mjs";
import { G as GOOD_FOR, a as GOOD_FOR_LABEL, P as PARKING_LABEL, W as WIFI_LABEL } from "./visitor-info-Di2HtNxd.mjs";
import { as as Search, u as ChevronLeft, v as ChevronRight, d as ArrowLeft, M as ExternalLink, a3 as LoaderCircle, s as Check, an as Plus, x as CircleCheck, w as Circle, az as Star, aU as X, X as ImagePlus, aE as Trash2, $ as Layers, f as ArrowUp, c as ArrowDown } from "../_libs/lucide-react.mjs";
const PAGE_SIZES = [10, 20, 50];
function usePaged(items, initialSize = PAGE_SIZES[0]) {
  const [rawPage, setPage] = reactExports.useState(1);
  const [pageSize, setSize] = reactExports.useState(initialSize);
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
  const page = Math.min(rawPage, pageCount);
  const start = (page - 1) * pageSize;
  return {
    pageItems: items.slice(start, start + pageSize),
    page,
    pageCount,
    pageSize,
    total: items.length,
    from: items.length ? start + 1 : 0,
    to: Math.min(start + pageSize, items.length),
    setPage,
    setPageSize: (size) => {
      setSize(size);
      setPage(1);
    }
  };
}
function DataTable({ children, className }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: cn("overflow-x-auto", className), children: /* @__PURE__ */ jsxRuntimeExports.jsx("table", { className: "w-full text-sm", children }) });
}
function THead({ children }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { children: /* @__PURE__ */ jsxRuntimeExports.jsx("tr", { className: "bg-[var(--pc-hover,var(--muted))] text-left text-[var(--pc-text,var(--foreground))]", children }) });
}
function Th({ className, ...props }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: cn("px-4 py-2.5 font-medium whitespace-nowrap", className), ...props });
}
function Tr({ className, children }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    "tr",
    {
      className: cn("border-t border-[var(--pc-border-soft,var(--border))] align-top", className),
      children
    }
  );
}
function Td({ className, ...props }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: cn("px-4 py-3", className), ...props });
}
function ActionsTd({ children }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-wrap items-center justify-end gap-2", children }) });
}
function pageNumbers(page, count) {
  const keep = new Set([1, count, page - 1, page, page + 1].filter((n) => n >= 1 && n <= count));
  const sorted = [...keep].sort((a, b) => a - b);
  const out = [];
  sorted.forEach((n, i) => {
    if (i > 0 && n - sorted[i - 1] > 1) out.push("…");
    out.push(n);
  });
  return out;
}
const PAGE_BTN = "inline-flex h-8 min-w-8 items-center justify-center rounded-md border border-[var(--pc-border,var(--border))] px-2 text-sm transition-colors hover:border-[#1677ff] hover:text-[#1677ff] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-[var(--pc-border,var(--border))] disabled:hover:text-inherit";
function TablePagination({
  paged,
  label = "items"
}) {
  const { page, pageCount, pageSize, total, from, to, setPage, setPageSize } = paged;
  if (total === 0) return null;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "nav",
    {
      "aria-label": "Pagination",
      className: "flex flex-wrap items-center justify-between gap-3 px-1 py-3 text-sm text-[var(--pc-text-2,var(--muted-foreground))]",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
          "Showing ",
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-medium tabular-nums", children: from }),
          "–",
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-medium tabular-nums", children: to }),
          " of",
          " ",
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-medium tabular-nums", children: total }),
          " ",
          label
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center gap-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex items-center gap-2", children: [
            "Rows",
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "select",
              {
                value: pageSize,
                onChange: (e) => setPageSize(Number(e.target.value)),
                className: "h-8 rounded-md border border-[var(--pc-border,var(--border))] bg-transparent px-2 text-sm text-[var(--pc-text,var(--foreground))]",
                children: PAGE_SIZES.map((n) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: n, children: n }, n))
              }
            )
          ] }),
          pageCount > 1 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                className: PAGE_BTN,
                disabled: page === 1,
                onClick: () => setPage(page - 1),
                "aria-label": "Previous page",
                children: /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronLeft, { className: "h-4 w-4" })
              }
            ),
            pageNumbers(page, pageCount).map(
              (n, i) => n === "…" ? /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "px-1", children: "…" }, `gap-${i}`) : /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => setPage(n),
                  "aria-current": n === page ? "page" : void 0,
                  className: cn(
                    PAGE_BTN,
                    n === page && "border-[#1677ff] font-semibold text-[#1677ff]"
                  ),
                  children: n
                },
                n
              )
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                className: PAGE_BTN,
                disabled: page === pageCount,
                onClick: () => setPage(page + 1),
                "aria-label": "Next page",
                children: /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronRight, { className: "h-4 w-4" })
              }
            )
          ] })
        ] })
      ]
    }
  );
}
function PagedRows({
  items,
  label,
  searchPlaceholder = "Search",
  matches,
  children
}) {
  const [query, setQuery] = reactExports.useState("");
  const q = query.trim().toLowerCase();
  const filtered = q && matches ? items.filter((item) => matches(item, q)) : items;
  const paged = usePaged(filtered);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
    matches && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "border-b border-[var(--pc-border-soft,var(--border))] px-6 py-3", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative w-full max-w-sm", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Search, { className: "pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--pc-text-3,var(--muted-foreground))]" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "input",
        {
          value: query,
          onChange: (e) => setQuery(e.target.value),
          placeholder: searchPlaceholder,
          "aria-label": searchPlaceholder,
          className: "h-9 w-full rounded-md border border-[var(--pc-border,var(--border))] bg-transparent pr-3 pl-9 text-sm outline-none focus:border-[#1677ff]"
        }
      )
    ] }) }),
    filtered.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "px-6 py-10 text-center text-sm text-[var(--pc-text-3,var(--muted-foreground))]", children: [
      "Nothing matches “",
      query.trim(),
      "”."
    ] }) : children(paged.pageItems),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "border-t border-[var(--pc-border-soft,var(--border))] px-5", children: /* @__PURE__ */ jsxRuntimeExports.jsx(TablePagination, { paged, label }) })
  ] });
}
const Input = reactExports.forwardRef(
  ({ className, type, ...props }, ref) => {
    return /* @__PURE__ */ jsxRuntimeExports.jsx(
      "input",
      {
        type,
        className: cn(
          "flex h-9 w-full rounded-lg border border-input bg-card px-3 py-1 text-base transition-[color,box-shadow,border-color] file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/20 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
          className
        ),
        ref,
        ...props
      }
    );
  }
);
Input.displayName = "Input";
const labelVariants = cva(
  "text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
);
const Label = reactExports.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsxRuntimeExports.jsx(Root$1, { ref, className: cn(labelVariants(), className), ...props }));
Label.displayName = Root$1.displayName;
const MAX_IMAGES = 10;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp"];
function ImagesField({
  images,
  onChange,
  onBusyChange
}) {
  const [uploading, setUploading] = reactExports.useState(0);
  const fileInput = reactExports.useRef(null);
  reactExports.useEffect(() => onBusyChange?.(uploading > 0), [uploading, onBusyChange]);
  const upload = async (files) => {
    if (!files?.length) return;
    const room = MAX_IMAGES - images.length;
    if (files.length > room) toast.error(`Up to ${MAX_IMAGES} images`);
    for (const file of [...files].slice(0, room)) {
      if (!TYPES.includes(file.type)) {
        toast.error(`${file.name}: use a JPEG, PNG or WebP image`);
        continue;
      }
      if (file.size > MAX_IMAGE_BYTES) {
        toast.error(`${file.name} is larger than 5 MB`);
        continue;
      }
      setUploading((n) => n + 1);
      try {
        const { url } = await apiClient.uploadImage(file);
        onChange((list) => [...list, url].slice(0, MAX_IMAGES));
      } catch (err) {
        toast.error(err instanceof Error ? `${file.name}: ${err.message}` : "Upload failed");
      } finally {
        setUploading((n) => n - 1);
      }
    }
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-3 sm:grid-cols-4", children: [
      images.map((url, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "figure",
        {
          className: "group relative aspect-[4/3] overflow-hidden rounded-lg border bg-muted",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("img", { src: url, alt: "", className: "h-full w-full object-cover" }),
            i === 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "absolute top-1.5 left-1.5 rounded bg-black/70 px-1.5 py-0.5 text-[11px] font-medium text-white", children: "Cover" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "absolute top-1.5 right-1.5 flex gap-1 transition sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100", children: [
              i > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx(
                IconButton,
                {
                  label: "Make cover",
                  onClick: () => onChange((l) => [url, ...l.filter((u) => u !== url)]),
                  children: /* @__PURE__ */ jsxRuntimeExports.jsx(Star, { className: "h-3.5 w-3.5" })
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                IconButton,
                {
                  label: "Remove image",
                  onClick: () => onChange((l) => l.filter((u) => u !== url)),
                  children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "h-3.5 w-3.5" })
                }
              )
            ] })
          ]
        },
        url
      )),
      images.length < MAX_IMAGES && /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          type: "button",
          onClick: () => fileInput.current?.click(),
          disabled: uploading > 0,
          className: "flex aspect-[4/3] flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed text-sm text-muted-foreground transition-colors hover:border-primary hover:text-primary disabled:opacity-60",
          children: [
            uploading > 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "h-5 w-5 animate-spin" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(ImagePlus, { className: "h-5 w-5" }),
            uploading > 0 ? "Uploading…" : "Upload images"
          ]
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "input",
      {
        ref: fileInput,
        type: "file",
        accept: TYPES.join(","),
        multiple: true,
        hidden: true,
        onChange: (e) => {
          void upload(e.target.files);
          e.target.value = "";
        }
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground", children: [
      "JPEG, PNG or WebP, up to 5 MB each, ",
      MAX_IMAGES,
      " at most."
    ] })
  ] });
}
function IconButton({
  label,
  onClick,
  children
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    "button",
    {
      type: "button",
      onClick,
      "aria-label": label,
      title: label,
      className: "grid h-7 w-7 place-items-center rounded-md bg-black/70 text-white hover:bg-black/85",
      children
    }
  );
}
const Switch = reactExports.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsxRuntimeExports.jsx(
  Root,
  {
    className: cn(
      "peer inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-primary data-[state=unchecked]:bg-input",
      className
    ),
    ...props,
    ref,
    children: /* @__PURE__ */ jsxRuntimeExports.jsx(
      Thumb,
      {
        className: cn(
          "pointer-events-none block h-4 w-4 rounded-full bg-background shadow-lg ring-0 transition-transform data-[state=checked]:translate-x-4 data-[state=unchecked]:translate-x-0"
        )
      }
    )
  }
));
Switch.displayName = Root.displayName;
const Textarea = reactExports.forwardRef(
  ({ className, ...props }, ref) => {
    return /* @__PURE__ */ jsxRuntimeExports.jsx(
      "textarea",
      {
        className: cn(
          "flex min-h-[60px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-base shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
          className
        ),
        ref,
        ...props
      }
    );
  }
);
Textarea.displayName = "Textarea";
const ADDIS_OFFSET_MS = 3 * 36e5;
function addisToIso(date, time) {
  if (!date) return null;
  return (/* @__PURE__ */ new Date(`${date}T${time || "00:00"}:00+03:00`)).toISOString();
}
function isoToAddis(iso) {
  if (!iso) return { date: "", time: "" };
  const shifted = new Date(new Date(iso).getTime() + ADDIS_OFFSET_MS).toISOString();
  return { date: shifted.slice(0, 10), time: shifted.slice(11, 16) };
}
let keySeq = 0;
const newKey = () => `k${++keySeq}`;
function newWave(position, base) {
  return {
    key: newKey(),
    name: position === 1 ? "Regular" : `Wave ${position}`,
    description: "",
    price: "",
    quantity: "",
    maxPerOrder: "",
    trigger: position === 1 ? "default" : "date",
    startDate: "",
    startTime: "",
    sold: 0,
    ...base
  };
}
function newTicket(name = "Regular") {
  return { key: newKey(), name, description: "", waves: [newWave(1, { name })] };
}
const waveToDraft = (w) => {
  const { date, time } = isoToAddis(w.startsAt);
  return {
    key: newKey(),
    id: w.id,
    name: w.name,
    description: w.description ?? "",
    price: String(w.price),
    quantity: String(w.quantity),
    maxPerOrder: w.maxPerOrder ? String(w.maxPerOrder) : "",
    trigger: w.trigger,
    startDate: date,
    startTime: time,
    sold: w.sold
  };
};
function ticketsToDrafts(types) {
  return types.map((t) => ({
    key: newKey(),
    id: t.id,
    name: t.name,
    description: t.description ?? "",
    waves: t.waves.map(waveToDraft)
  }));
}
const num = (s) => s.trim() === "" ? NaN : Number(s);
function ticketProblems(t) {
  const problems = [];
  if (!t.name.trim()) problems.push("Name the ticket");
  t.waves.forEach((w, i) => {
    const label = i === 0 ? "" : `${w.name || `Wave ${i + 1}`}: `;
    const price = num(w.price);
    const qty = num(w.quantity);
    if (!(price >= 0)) problems.push(`${label}add a price`);
    if (!(Number.isInteger(qty) && qty > 0)) problems.push(`${label}add how many are on sale`);
    else if (qty < w.sold) problems.push(`${label}${w.sold} already sold`);
    if (w.maxPerOrder.trim() && !(Number.isInteger(num(w.maxPerOrder)) && num(w.maxPerOrder) > 0)) {
      problems.push(`${label}per-order limit must be a whole number`);
    }
    if (i > 0 && !w.name.trim()) problems.push(`Wave ${i + 1}: add a name`);
    if (i > 0 && w.trigger === "date" && !w.startDate) problems.push(`${label}pick when it starts`);
  });
  let last = 0;
  for (const w of t.waves.slice(1)) {
    if (w.trigger !== "date" || !w.startDate) continue;
    const at = new Date(addisToIso(w.startDate, w.startTime)).getTime();
    if (at <= last) {
      problems.push("Dated waves must start in order");
      break;
    }
    last = at;
  }
  return problems;
}
function ticketSummary(t) {
  const first = t.waves[0];
  const price = num(first.price);
  const qty = num(first.quantity);
  const parts = [
    price >= 0 ? price === 0 ? "Free" : `${price.toLocaleString("en-US")} ETB` : "No price yet",
    Number.isInteger(qty) && qty > 0 ? `${qty} tickets` : "No quantity yet"
  ];
  if (t.waves.length > 1) parts.push(`${t.waves.length} waves`);
  return parts.join(" · ");
}
function ticketListProblem(tickets) {
  const seen = /* @__PURE__ */ new Set();
  for (const t of tickets) {
    const key = t.name.trim().toLowerCase();
    if (!key) continue;
    if (seen.has(key))
      return `Two ticket types are called "${t.name.trim()}". Give each a different name.`;
    seen.add(key);
  }
  return null;
}
function draftsToInput(tickets) {
  return tickets.map((t) => ({
    id: t.id,
    name: t.name.trim(),
    description: t.description.trim() || void 0,
    waves: t.waves.map((w, i) => ({
      id: w.id,
      name: i === 0 ? t.name.trim() : w.name.trim(),
      description: w.description.trim() || void 0,
      price: Number(w.price),
      quantity: Number(w.quantity),
      maxPerOrder: w.maxPerOrder.trim() ? Number(w.maxPerOrder) : null,
      trigger: i === 0 ? "default" : w.trigger,
      startsAt: i > 0 && w.trigger === "date" ? addisToIso(w.startDate, w.startTime) : null
    }))
  }));
}
function detailsFrom(e) {
  const start = isoToAddis(e?.startsAt);
  const end = isoToAddis(e?.endsAt);
  return {
    name: e?.name ?? "",
    description: e?.description ?? "",
    category: e?.category ?? "Event",
    visibility: e?.visibility ?? "public",
    capacity: e?.capacity ? String(e.capacity) : "",
    tags: (e?.tags ?? []).join(", "),
    ageLimited: e?.minAge != null || e?.maxAge != null,
    minAge: String(e?.minAge ?? 18),
    maxAge: String(e?.maxAge ?? 60),
    startDate: start.date,
    startTime: start.time,
    endDate: end.date,
    endTime: end.time,
    venue: e?.venueName ?? e?.address ?? "",
    neighborhood: e?.neighborhood ?? "",
    city: e?.city ?? "Addis Ababa",
    country: e?.country ?? "Ethiopia",
    mapUrl: e?.mapUrl ?? "",
    status: e?.status ?? "active",
    organizationId: e?.organizationId ?? ""
  };
}
function EventForm({
  event,
  admin = false,
  organizations,
  onCancel,
  onSaved
}) {
  const [d, setD] = reactExports.useState(() => detailsFrom(event));
  const [tickets, setTickets] = reactExports.useState([]);
  const [images, setImages] = reactExports.useState([]);
  const [loadingTickets, setLoadingTickets] = reactExports.useState(false);
  const [saving, setSaving] = reactExports.useState(false);
  const [uploadingBusy, setUploadingBusy] = reactExports.useState(false);
  const [wavesFor, setWavesFor] = reactExports.useState(null);
  const [showErrors, setShowErrors] = reactExports.useState(false);
  const [step, setStep] = reactExports.useState(0);
  const [reached, setReached] = reactExports.useState(0);
  reactExports.useEffect(() => {
    setD(detailsFrom(event));
    setImages(event?.images ?? []);
    setShowErrors(false);
    setWavesFor(null);
    setStep(0);
    setReached(event ? LAST : 0);
    if (!event) {
      setTickets([newTicket()]);
      return;
    }
    setTickets([]);
    setLoadingTickets(true);
    apiClient.getTickets(event.id).then(({ ticketTypes }) => setTickets(ticketsToDrafts(ticketTypes))).catch(() => toast.error("Couldn't load this event's tickets")).finally(() => setLoadingTickets(false));
  }, [event]);
  const set = (key, value) => setD((prev) => ({ ...prev, [key]: value }));
  const updateTicket = (key, patch) => setTickets((list) => list.map((t) => t.key === key ? { ...t, ...patch } : t));
  const updateWave = (ticketKey, waveKey, patch) => setTickets(
    (list) => list.map(
      (t) => t.key === ticketKey ? { ...t, waves: t.waves.map((w) => w.key === waveKey ? { ...w, ...patch } : w) } : t
    )
  );
  const startIso = addisToIso(d.startDate, d.startTime);
  const endIso = addisToIso(d.endDate, d.endTime);
  const stepProblems = (() => {
    const details = [];
    if (d.name.trim().length < 2) details.push("Add the event name");
    if (d.capacity.trim() && !(Number.isInteger(Number(d.capacity)) && Number(d.capacity) > 0)) {
      details.push("Capacity must be a whole number");
    }
    if (d.ageLimited) {
      const min = Number(d.minAge);
      const max = Number(d.maxAge);
      if (!(min >= 0 && max <= 120 && max >= min)) details.push("Check the age range");
    }
    const where = [];
    if (!d.startDate) where.push("Pick the start date");
    if (endIso && startIso && new Date(endIso) <= new Date(startIso)) {
      where.push("The end must be after the start");
    }
    if (d.neighborhood.trim().length < 2) where.push("Add the neighborhood");
    if (d.mapUrl.trim() && !/^https?:\/\/\S+$/i.test(d.mapUrl.trim())) {
      where.push("The map link must start with https://");
    }
    const ticketList = [];
    const listProblem = ticketListProblem(tickets);
    if (listProblem) ticketList.push(listProblem);
    tickets.forEach((t) => {
      const p = ticketProblems(t);
      if (p.length) ticketList.push(`${t.name.trim() || "A ticket"}: ${p[0]}`);
    });
    return [details, where, ticketList, [], []];
  })();
  const problems = stepProblems.flat();
  const goTo = (next) => {
    setShowErrors(false);
    setStep(next);
    setReached((r) => Math.max(r, next));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const submit = (e) => {
    e.preventDefault();
    if (step < LAST) {
      const here = stepProblems[step];
      if (here.length) {
        setShowErrors(true);
        toast.error(here[0]);
        return;
      }
      goTo(step + 1);
      return;
    }
    const firstBad = stepProblems.findIndex((p) => p.length > 0);
    if (firstBad !== -1) {
      goTo(firstBad);
      setShowErrors(true);
      toast.error(stepProblems[firstBad][0]);
      return;
    }
    void save();
  };
  const save = async () => {
    const venue = d.venue.trim();
    const body = {
      name: d.name.trim(),
      neighborhood: d.neighborhood.trim(),
      category: d.category,
      kind: "event",
      description: d.description.trim() || void 0,
      visibility: d.visibility,
      capacity: d.capacity.trim() ? Number(d.capacity) : null,
      tags: [
        ...new Set(
          d.tags.split(",").map((t) => t.trim().toLowerCase()).filter(Boolean)
        )
      ].slice(0, 10),
      minAge: d.ageLimited ? Number(d.minAge) : null,
      maxAge: d.ageLimited ? Number(d.maxAge) : null,
      startsAt: startIso,
      endsAt: endIso,
      venueName: venue || null,
      city: d.city.trim() || null,
      country: d.country.trim() || null,
      mapUrl: d.mapUrl.trim() || null,
      images
    };
    setSaving(true);
    try {
      let saved;
      if (event) {
        saved = (await apiClient.updatePlace(event.id, {
          ...body,
          // Re-derive the display date from startsAt.
          eventDate: void 0,
          ...admin ? { status: d.status, organizationId: d.organizationId || null } : {}
        })).place;
      } else {
        saved = (await apiClient.createPlace(body)).place;
        if (admin && d.organizationId) {
          saved = (await apiClient.updatePlace(saved.id, { organizationId: d.organizationId })).place;
        }
      }
      try {
        await apiClient.saveTickets(saved.id, draftsToInput(tickets));
      } catch (err) {
        toast.error(
          `Event saved, but tickets weren't: ${err instanceof Error ? err.message : "try again"}`
        );
        onSaved(saved, false);
        return;
      }
      toast.success(event ? `${saved.name} saved` : `${saved.name} is live`);
      onSaved(saved, true);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Couldn't save the event");
    } finally {
      setSaving(false);
    }
  };
  const ticketCount = tickets.reduce((n, t) => n + (Number(t.waves[0]?.quantity) || 0), 0);
  const checklist = [
    { label: "Name", ok: d.name.trim().length >= 2, detail: d.name.trim() || void 0, step: 0 },
    {
      label: "Date & time",
      step: 1,
      ok: Boolean(d.startDate),
      detail: d.startDate ? `${d.startDate}${d.startTime ? ` · ${d.startTime}` : ""}` : void 0
    },
    {
      label: "Location",
      step: 1,
      ok: d.neighborhood.trim().length >= 2,
      detail: [d.venue.trim(), d.neighborhood.trim()].filter(Boolean).join(", ") || void 0
    },
    {
      label: "Tickets",
      step: 2,
      ok: !ticketListProblem(tickets) && tickets.every((t) => ticketProblems(t).length === 0),
      detail: tickets.length === 0 ? "Free entry" : `${tickets.length} type${tickets.length === 1 ? "" : "s"}${ticketCount ? ` · ${ticketCount} tickets` : ""}`
    },
    {
      label: "Cover image",
      step: 3,
      ok: images.length > 0,
      detail: images.length ? `${images.length} image${images.length === 1 ? "" : "s"}` : void 0
    }
  ];
  const wavesTicket = tickets.find((t) => t.key === wavesFor) ?? null;
  const busy = saving || uploadingBusy;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("form", { onSubmit: submit, noValidate: true, className: "space-y-6", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "ol",
        {
          className: "grid grid-cols-5 rounded-[10px] border border-[var(--pc-border-soft)] bg-[var(--pc-surface)] px-2 py-4 sm:px-6",
          "aria-label": "Steps",
          children: STEPS.map((label, i) => {
            const reachable = i <= reached;
            const current = i === step;
            const done = !current && i <= reached && (i < step || stepProblems[i].length === 0);
            return /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { className: "relative flex justify-center", children: [
              i < LAST && /* @__PURE__ */ jsxRuntimeExports.jsx(
                "span",
                {
                  "aria-hidden": true,
                  className: cn(
                    "absolute top-4 left-[calc(50%+22px)] h-px w-[calc(100%-44px)]",
                    i < reached ? "bg-primary/50" : "bg-[var(--pc-border)]"
                  )
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  type: "button",
                  disabled: !reachable || busy,
                  onClick: () => goTo(i),
                  "aria-current": current ? "step" : void 0,
                  className: "group flex flex-col items-center gap-1.5 text-center disabled:cursor-default",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "span",
                      {
                        className: cn(
                          "flex h-8 w-8 items-center justify-center rounded-full border text-sm font-semibold transition-colors",
                          current ? "border-primary bg-primary text-primary-foreground" : done ? "border-[#cfe5dc] bg-[#e7f2ee] text-[#2f7d62]" : reachable ? "border-[var(--pc-border)] bg-[var(--pc-surface)] text-[var(--pc-text)] group-hover:bg-[var(--pc-hover)]" : "border-[var(--pc-border-soft)] bg-[var(--pc-surface)] text-[var(--pc-text-3)]"
                        ),
                        children: done ? /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { className: "h-4 w-4" }) : i + 1
                      }
                    ),
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "span",
                      {
                        className: cn(
                          "text-xs sm:text-sm",
                          current ? "font-semibold text-[var(--pc-text)]" : reachable ? "text-[var(--pc-text-2)]" : "text-[var(--pc-text-3)]"
                        ),
                        children: label
                      }
                    )
                  ]
                }
              )
            ] }, label);
          })
        }
      ),
      step === 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs(Section, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Field$1, { label: "Event name", htmlFor: "ev-name", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
          Input,
          {
            id: "ev-name",
            value: d.name,
            onChange: (e) => set("name", e.target.value),
            placeholder: "e.g. Addis Jazz Night",
            maxLength: 120,
            autoFocus: !event
          }
        ) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Field$1, { label: "Description", htmlFor: "ev-description", optional: true, children: /* @__PURE__ */ jsxRuntimeExports.jsx(
          Textarea,
          {
            id: "ev-description",
            value: d.description,
            onChange: (e) => set("description", e.target.value),
            placeholder: "Who's playing, what to expect, dress code…",
            rows: 4,
            maxLength: 4e3
          }
        ) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-4 sm:grid-cols-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Field$1, { label: "Category", htmlFor: "ev-category", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
            "select",
            {
              id: "ev-category",
              value: d.category,
              onChange: (e) => set("category", e.target.value),
              className: SELECT$1,
              children: EVENT_CATEGORIES.map((c) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: c, children: c }, c))
            }
          ) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Field$1, { label: "Visibility", htmlFor: "ev-visibility", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "select",
            {
              id: "ev-visibility",
              value: d.visibility,
              onChange: (e) => set("visibility", e.target.value),
              className: SELECT$1,
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "public", children: "Public: listed on the site" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "unlisted", children: "Unlisted: only with the link" })
              ]
            }
          ) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Field$1, { label: "Capacity", htmlFor: "ev-capacity", optional: true, children: /* @__PURE__ */ jsxRuntimeExports.jsx(
            Input,
            {
              id: "ev-capacity",
              inputMode: "numeric",
              value: d.capacity,
              onChange: (e) => set("capacity", e.target.value.replace(/\D/g, "")),
              placeholder: "e.g. 500"
            }
          ) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Field$1, { label: "Tags", htmlFor: "ev-tags", optional: true, children: /* @__PURE__ */ jsxRuntimeExports.jsx(
          Input,
          {
            id: "ev-tags",
            value: d.tags,
            onChange: (e) => set("tags", e.target.value),
            placeholder: "music, festival, after party"
          }
        ) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-lg border p-4", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex items-center justify-between gap-4", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-sm font-medium", children: "Age restriction" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Switch,
              {
                checked: d.ageLimited,
                onCheckedChange: (v) => set("ageLimited", v),
                "aria-label": "Age restriction"
              }
            )
          ] }),
          d.ageLimited && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-4 grid grid-cols-2 gap-4", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Field$1, { label: "Minimum age", htmlFor: "ev-min-age", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
              Input,
              {
                id: "ev-min-age",
                inputMode: "numeric",
                value: d.minAge,
                onChange: (e) => set("minAge", e.target.value.replace(/\D/g, ""))
              }
            ) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Field$1, { label: "Maximum age", htmlFor: "ev-max-age", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
              Input,
              {
                id: "ev-max-age",
                inputMode: "numeric",
                value: d.maxAge,
                onChange: (e) => set("maxAge", e.target.value.replace(/\D/g, ""))
              }
            ) })
          ] })
        ] })
      ] }),
      step === 1 && /* @__PURE__ */ jsxRuntimeExports.jsxs(Section, { hint: "Addis Ababa time", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-4 sm:grid-cols-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Field$1, { label: "Starts", htmlFor: "ev-start-date", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Input,
              {
                id: "ev-start-date",
                type: "date",
                value: d.startDate,
                onChange: (e) => set("startDate", e.target.value)
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Input,
              {
                type: "time",
                "aria-label": "Start time",
                value: d.startTime,
                onChange: (e) => set("startTime", e.target.value),
                className: "w-32"
              }
            )
          ] }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Field$1, { label: "Ends", htmlFor: "ev-end-date", optional: true, children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Input,
              {
                id: "ev-end-date",
                type: "date",
                value: d.endDate,
                min: d.startDate || void 0,
                onChange: (e) => set("endDate", e.target.value)
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Input,
              {
                type: "time",
                "aria-label": "End time",
                value: d.endTime,
                onChange: (e) => set("endTime", e.target.value),
                className: "w-32"
              }
            )
          ] }) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Field$1, { label: "Venue", htmlFor: "ev-venue", optional: true, children: /* @__PURE__ */ jsxRuntimeExports.jsx(
          Input,
          {
            id: "ev-venue",
            value: d.venue,
            onChange: (e) => set("venue", e.target.value),
            placeholder: "Venue name or full address",
            maxLength: 120
          }
        ) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-4 sm:grid-cols-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Field$1, { label: "Neighborhood", htmlFor: "ev-neighborhood", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
            Input,
            {
              id: "ev-neighborhood",
              value: d.neighborhood,
              onChange: (e) => set("neighborhood", e.target.value),
              placeholder: "e.g. Bole",
              maxLength: 60
            }
          ) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Field$1, { label: "City", htmlFor: "ev-city", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
            Input,
            {
              id: "ev-city",
              value: d.city,
              onChange: (e) => set("city", e.target.value),
              maxLength: 60
            }
          ) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Field$1, { label: "Country", htmlFor: "ev-country", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
            Input,
            {
              id: "ev-country",
              value: d.country,
              onChange: (e) => set("country", e.target.value),
              maxLength: 60
            }
          ) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Field$1, { label: "Google Maps link", htmlFor: "ev-map", optional: true, children: /* @__PURE__ */ jsxRuntimeExports.jsx(
          Input,
          {
            id: "ev-map",
            type: "url",
            value: d.mapUrl,
            onChange: (e) => set("mapUrl", e.target.value),
            placeholder: "Paste a Google Maps link"
          }
        ) })
      ] }),
      step === 2 && /* @__PURE__ */ jsxRuntimeExports.jsx(
        Section,
        {
          title: "Ticket types",
          action: /* @__PURE__ */ jsxRuntimeExports.jsxs(
            Button,
            {
              type: "button",
              variant: "outline",
              size: "sm",
              onClick: () => setTickets((list) => [
                ...list,
                newTicket(list.length === 0 ? "Regular" : list.length === 1 ? "VIP" : "")
              ]),
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { className: "h-4 w-4" }),
                " Add ticket type"
              ]
            }
          ),
          children: loadingTickets ? /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "flex items-center gap-2 text-sm text-muted-foreground", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "h-4 w-4 animate-spin" }),
            " Loading tickets…"
          ] }) : tickets.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground", children: "No tickets: free entry." }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3", children: [
            ticketListProblem(tickets) && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-destructive", children: ticketListProblem(tickets) }),
            tickets.map((t) => /* @__PURE__ */ jsxRuntimeExports.jsx(
              TicketCard,
              {
                ticket: t,
                showErrors,
                onChange: (patch) => updateTicket(t.key, patch),
                onWaveChange: (waveKey, patch) => updateWave(t.key, waveKey, patch),
                onOpenWaves: () => setWavesFor(t.key),
                onRemove: t.waves.some((w) => w.sold > 0) ? void 0 : () => setTickets((list) => list.filter((x) => x.key !== t.key))
              },
              t.key
            ))
          ] })
        }
      ),
      step === 3 && /* @__PURE__ */ jsxRuntimeExports.jsx(Section, { hint: "The first image is the cover.", children: /* @__PURE__ */ jsxRuntimeExports.jsx(ImagesField, { images, onChange: setImages, onBusyChange: setUploadingBusy }) }),
      step === LAST && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Section, { title: "Summary", children: /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "divide-y divide-[var(--pc-border-soft)]", children: checklist.map((c) => /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { className: "flex items-center gap-3 py-3 first:pt-0 last:pb-0", children: [
          c.ok ? /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "h-4 w-4 shrink-0 text-[#2f7d62]" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Circle, { className: "h-4 w-4 shrink-0 text-[var(--pc-text-3)]" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-28 shrink-0 text-sm text-[var(--pc-text-2)]", children: c.label }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "min-w-0 flex-1 truncate text-sm text-[var(--pc-text)]", children: c.detail ?? "—" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: () => goTo(c.step),
              className: "text-xs font-semibold text-primary",
              children: "Edit"
            }
          )
        ] }, c.label)) }) }),
        admin && /* @__PURE__ */ jsxRuntimeExports.jsx(Section, { title: "Admin settings", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-4 sm:grid-cols-2", children: [
          event && /* @__PURE__ */ jsxRuntimeExports.jsx(Field$1, { label: "Status", htmlFor: "ev-status", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "select",
            {
              id: "ev-status",
              value: d.status,
              onChange: (e) => set("status", e.target.value),
              className: SELECT$1,
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "active", children: "Live" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "pending", children: "Pending review" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "archived", children: "Archived (hidden)" })
              ]
            }
          ) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Field$1, { label: "Organizer", htmlFor: "ev-org", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "select",
            {
              id: "ev-org",
              value: d.organizationId,
              onChange: (e) => set("organizationId", e.target.value),
              className: SELECT$1,
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "", children: "None (managed by the platform)" }),
                (organizations ?? []).map((o) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: o.id, children: o.name }, o.id))
              ]
            }
          ) })
        ] }) }),
        problems.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            role: "alert",
            className: "rounded-[10px] border border-destructive/40 bg-destructive/5 p-4 text-sm",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-medium text-destructive", children: "Before you publish:" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "mt-1 list-disc space-y-0.5 pl-5 text-destructive", children: problems.slice(0, 6).map((p) => /* @__PURE__ */ jsxRuntimeExports.jsx("li", { children: p }, p)) })
            ]
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 rounded-[10px] border border-[var(--pc-border-soft)] bg-[var(--pc-surface)] p-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          Button,
          {
            type: "button",
            variant: "outline",
            onClick: step === 0 ? onCancel : () => goTo(step - 1),
            disabled: busy,
            children: step === 0 ? "Cancel" : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronLeft, { className: "h-4 w-4" }),
              " Back"
            ] })
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "flex-1 text-center text-xs text-[var(--pc-text-3)]", children: [
          "Step ",
          step + 1,
          " of ",
          STEPS.length
        ] }),
        step < LAST ? /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { type: "submit", disabled: busy || step === 2 && loadingTickets, children: [
          "Next ",
          /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronRight, { className: "h-4 w-4" })
        ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { type: "submit", disabled: busy || loadingTickets, children: [
          saving && /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "h-4 w-4 animate-spin" }),
          event ? "Save changes" : "Publish event"
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      WavesDialog,
      {
        ticket: wavesTicket,
        onClose: () => setWavesFor(null),
        onSave: (waves) => {
          if (wavesTicket) updateTicket(wavesTicket.key, { waves });
          setWavesFor(null);
        }
      }
    )
  ] });
}
function TicketCard({
  ticket,
  showErrors,
  onChange,
  onWaveChange,
  onOpenWaves,
  onRemove
}) {
  const first = ticket.waves[0];
  const problems = ticketProblems(ticket);
  const id = ticket.key;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      className: cn(
        "rounded-lg border p-4",
        showErrors && problems.length && "border-destructive/50"
      ),
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-3 flex items-start justify-between gap-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "truncate font-medium", children: ticket.name.trim() || "New ticket" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground", children: [
              problems.length ? /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "mr-2 rounded bg-amber-100 px-1.5 py-0.5 font-medium text-amber-800 dark:bg-amber-950/60 dark:text-amber-200", children: "Needs details" }) : null,
              ticketSummary(ticket)
            ] })
          ] }),
          onRemove && /* @__PURE__ */ jsxRuntimeExports.jsx(
            Button,
            {
              type: "button",
              variant: "ghost",
              size: "icon",
              onClick: onRemove,
              "aria-label": `Remove ${ticket.name || "ticket"}`,
              children: /* @__PURE__ */ jsxRuntimeExports.jsx(Trash2, { className: "h-4 w-4" })
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-3 sm:grid-cols-4", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Field$1, { label: "Name", htmlFor: `${id}-name`, children: /* @__PURE__ */ jsxRuntimeExports.jsx(
            Input,
            {
              id: `${id}-name`,
              value: ticket.name,
              onChange: (e) => {
                onChange({ name: e.target.value });
                onWaveChange(first.key, { name: e.target.value });
              },
              placeholder: "Regular",
              maxLength: 60
            }
          ) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Field$1, { label: "Price (ETB)", htmlFor: `${id}-price`, children: /* @__PURE__ */ jsxRuntimeExports.jsx(
            Input,
            {
              id: `${id}-price`,
              inputMode: "decimal",
              value: first.price,
              onChange: (e) => onWaveChange(first.key, { price: e.target.value.replace(/[^\d.]/g, "") }),
              placeholder: "750"
            }
          ) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Field$1, { label: "Quantity", htmlFor: `${id}-qty`, children: /* @__PURE__ */ jsxRuntimeExports.jsx(
            Input,
            {
              id: `${id}-qty`,
              inputMode: "numeric",
              value: first.quantity,
              onChange: (e) => onWaveChange(first.key, { quantity: e.target.value.replace(/\D/g, "") }),
              placeholder: "250"
            }
          ) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Field$1, { label: "Max per order", htmlFor: `${id}-max`, optional: true, children: /* @__PURE__ */ jsxRuntimeExports.jsx(
            Input,
            {
              id: `${id}-max`,
              inputMode: "numeric",
              value: first.maxPerOrder,
              onChange: (e) => onWaveChange(first.key, { maxPerOrder: e.target.value.replace(/\D/g, "") }),
              placeholder: "20"
            }
          ) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-3", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
          Input,
          {
            "aria-label": "What does this ticket include?",
            value: ticket.description,
            onChange: (e) => onChange({ description: e.target.value }),
            placeholder: "What does this ticket include?",
            maxLength: 500
          }
        ) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-3 flex flex-wrap items-center justify-between gap-3 rounded-md bg-muted/50 px-3 py-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-medium", children: "Price waves" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { type: "button", variant: "outline", size: "sm", onClick: onOpenWaves, children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Layers, { className: "h-4 w-4" }),
            ticket.waves.length > 1 ? `Edit waves (${ticket.waves.length})` : "Add waves"
          ] })
        ] }),
        showErrors && problems.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-2 text-xs text-destructive", children: problems.join(" · ") })
      ]
    }
  );
}
function WavesDialog({
  ticket,
  onClose,
  onSave
}) {
  const [waves, setWaves] = reactExports.useState([]);
  const [showErrors, setShowErrors] = reactExports.useState(false);
  reactExports.useEffect(() => {
    if (ticket) {
      setWaves(ticket.waves.map((w) => ({ ...w })));
      setShowErrors(false);
    }
  }, [ticket]);
  const patch = (key, p) => setWaves((list) => list.map((w) => w.key === key ? { ...w, ...p } : w));
  const move = (index, by) => setWaves((list) => {
    const next = [...list];
    const [item] = next.splice(index, 1);
    next.splice(index + by, 0, item);
    return next;
  });
  const draft = ticket ? { ...ticket, waves } : null;
  const problems = draft ? ticketProblems(draft) : [];
  return /* @__PURE__ */ jsxRuntimeExports.jsx(Dialog, { open: ticket !== null, onOpenChange: (o) => !o && onClose(), children: /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogContent, { className: "max-h-[90vh] overflow-y-auto sm:max-w-2xl", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogHeader, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogTitle, { children: [
        "Wave tickets · ",
        ticket?.name || "Ticket"
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(DialogDescription, { children: "Each wave replaces the one before it on a date or when it sells out." })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("ol", { className: "flex flex-wrap gap-2 text-xs", "aria-label": "Wave sequence", children: waves.map((w, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { className: "rounded-full border px-2.5 py-1", children: [
      i + 1,
      ". ",
      i === 0 ? ticket?.name || "Regular" : w.name || `Wave ${i + 1}`
    ] }, w.key)) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-3", children: waves.map((w, i) => {
      const first = i === 0;
      const last = i === waves.length - 1;
      return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-lg border p-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-3 flex items-start justify-between gap-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { children: /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "font-medium", children: [
            "Wave ",
            i + 1
          ] }) }),
          !first && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-1", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Button,
              {
                type: "button",
                variant: "ghost",
                size: "icon",
                disabled: i === 1,
                onClick: () => move(i, -1),
                "aria-label": "Move wave up",
                children: /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowUp, { className: "h-4 w-4" })
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Button,
              {
                type: "button",
                variant: "ghost",
                size: "icon",
                disabled: last,
                onClick: () => move(i, 1),
                "aria-label": "Move wave down",
                children: /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowDown, { className: "h-4 w-4" })
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Button,
              {
                type: "button",
                variant: "ghost",
                size: "icon",
                disabled: w.sold > 0,
                onClick: () => setWaves((list) => list.filter((x) => x.key !== w.key)),
                "aria-label": "Remove wave",
                children: /* @__PURE__ */ jsxRuntimeExports.jsx(Trash2, { className: "h-4 w-4" })
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-3 sm:grid-cols-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Field$1, { label: "Name", htmlFor: `${w.key}-name`, children: /* @__PURE__ */ jsxRuntimeExports.jsx(
            Input,
            {
              id: `${w.key}-name`,
              value: first ? ticket?.name ?? "" : w.name,
              disabled: first,
              onChange: (e) => patch(w.key, { name: e.target.value }),
              maxLength: 60
            }
          ) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Field$1, { label: "Starts", htmlFor: `${w.key}-trigger`, children: first ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "flex h-9 items-center rounded-md border bg-muted/40 px-3 text-sm text-muted-foreground", children: "Live from the start" }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "select",
            {
              id: `${w.key}-trigger`,
              value: w.trigger,
              onChange: (e) => patch(w.key, { trigger: e.target.value }),
              className: SELECT$1,
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "date", children: "On a specific date" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "sell_out", children: "When the previous wave sells out" })
              ]
            }
          ) })
        ] }),
        !first && w.trigger === "date" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: `${w.key}-date`, children: "Replacement date" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-1.5 flex gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Input,
              {
                id: `${w.key}-date`,
                type: "date",
                value: w.startDate,
                onChange: (e) => patch(w.key, { startDate: e.target.value })
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Input,
              {
                type: "time",
                "aria-label": "Replacement time",
                value: w.startTime,
                onChange: (e) => patch(w.key, { startTime: e.target.value }),
                className: "w-32"
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-1 text-xs text-muted-foreground", children: "Addis Ababa time" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-3 grid gap-3 sm:grid-cols-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Field$1, { label: "Price (ETB)", htmlFor: `${w.key}-price`, children: /* @__PURE__ */ jsxRuntimeExports.jsx(
            Input,
            {
              id: `${w.key}-price`,
              inputMode: "decimal",
              value: w.price,
              onChange: (e) => patch(w.key, { price: e.target.value.replace(/[^\d.]/g, "") })
            }
          ) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Field$1, { label: "Quantity", htmlFor: `${w.key}-qty`, children: /* @__PURE__ */ jsxRuntimeExports.jsx(
            Input,
            {
              id: `${w.key}-qty`,
              inputMode: "numeric",
              value: w.quantity,
              onChange: (e) => patch(w.key, { quantity: e.target.value.replace(/\D/g, "") })
            }
          ) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Field$1, { label: "Max per order", htmlFor: `${w.key}-max`, optional: true, children: /* @__PURE__ */ jsxRuntimeExports.jsx(
            Input,
            {
              id: `${w.key}-max`,
              inputMode: "numeric",
              value: w.maxPerOrder,
              onChange: (e) => patch(w.key, { maxPerOrder: e.target.value.replace(/\D/g, "") })
            }
          ) })
        ] }),
        !first && /* @__PURE__ */ jsxRuntimeExports.jsx(
          Input,
          {
            "aria-label": "Description for this wave",
            value: w.description,
            onChange: (e) => patch(w.key, { description: e.target.value }),
            placeholder: "Optional description for this wave",
            maxLength: 500,
            className: "mt-3"
          }
        ),
        w.sold > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "mt-2 text-xs text-muted-foreground", children: [
          w.sold,
          " sold so far."
        ] })
      ] }, w.key);
    }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(
      Button,
      {
        type: "button",
        variant: "outline",
        disabled: waves.length >= 10,
        onClick: () => setWaves((list) => {
          const prev = list[list.length - 1];
          return [
            ...list,
            newWave(list.length + 1, {
              price: prev?.price ?? "",
              quantity: prev?.quantity ?? ""
            })
          ];
        }),
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { className: "h-4 w-4" }),
          " Add wave"
        ]
      }
    ),
    showErrors && problems.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { role: "alert", className: "text-sm text-destructive", children: problems.join(" · ") }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogFooter, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { type: "button", variant: "outline", onClick: onClose, children: "Cancel" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        Button,
        {
          type: "button",
          onClick: () => {
            if (problems.length) {
              setShowErrors(true);
              return;
            }
            onSave(waves);
          },
          children: "Save waves"
        }
      )
    ] })
  ] }) });
}
const STEPS = ["Details", "When & where", "Tickets", "Images", "Review"];
const LAST = STEPS.length - 1;
const CARD = "rounded-[10px] border border-[var(--pc-border-soft)] bg-[var(--pc-surface)] p-5";
const SELECT$1 = "h-9 w-full rounded-md border border-input bg-background px-3 text-sm shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-ring";
function Section({
  title,
  hint,
  action,
  children
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: cn(CARD, "space-y-4 sm:p-6"), children: [
    (title || hint || action) && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-start justify-between gap-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        title && /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-base font-semibold text-[var(--pc-text)]", children: title }),
        hint && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-[var(--pc-text-3)]", children: hint })
      ] }),
      action
    ] }),
    children
  ] });
}
function Field$1({
  label,
  htmlFor,
  optional,
  hint,
  children
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs(Label, { htmlFor, children: [
      label,
      optional && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "ml-1 font-normal text-muted-foreground", children: "(optional)" })
    ] }),
    children,
    hint && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: hint })
  ] });
}
function EventEditorView({
  target,
  admin = false,
  organizations,
  onBack,
  onSaved
}) {
  const eventId = target === "new" ? null : target.id;
  const [savedId, setSavedId] = reactExports.useState(null);
  const id = eventId ?? savedId;
  reactExports.useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);
  const event = useQuery({
    queryKey: ["event-editor", id],
    queryFn: async () => (await apiClient.getPlace(id)).place,
    enabled: Boolean(id),
    staleTime: 0,
    gcTime: 0
  });
  const loaded = id ? event.data ?? null : null;
  const handleSaved = (saved, done) => {
    onSaved(saved);
    if (done) onBack();
    else if (!id) setSavedId(saved.id);
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mx-auto w-full max-w-4xl space-y-6", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-[1fr_auto_1fr] items-center gap-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          type: "button",
          onClick: onBack,
          className: "inline-flex items-center gap-1.5 justify-self-start text-sm text-[var(--pc-text-2)] hover:text-[var(--pc-text)]",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowLeft, { className: "h-4 w-4" }),
            " Back to events"
          ]
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-center text-xl font-semibold text-[var(--pc-text)]", children: id ? loaded ? `Edit ${loaded.name}` : "Edit event" : "Create event" }),
      loaded?.status === "active" ? /* @__PURE__ */ jsxRuntimeExports.jsxs(
        Link,
        {
          to: "/places/$id",
          params: { id: loaded.id },
          className: "inline-flex items-center gap-1.5 justify-self-end text-sm text-[var(--pc-text-2)] hover:text-[var(--pc-text)]",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(ExternalLink, { className: "h-4 w-4" }),
            " View event page"
          ]
        }
      ) : /* @__PURE__ */ jsxRuntimeExports.jsx("span", {})
    ] }),
    id && event.isLoading ? /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "flex items-center justify-center gap-2 py-12 text-sm text-[var(--pc-text-3)]", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "h-4 w-4 animate-spin" }),
      " Loading event…"
    ] }) : id && !loaded ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-xl border bg-card p-8 text-center text-sm", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-destructive", children: "Couldn't load this event." }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", onClick: onBack, className: "mt-3 font-semibold text-primary", children: "Back to events" })
    ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx(
      EventForm,
      {
        event: loaded,
        admin,
        organizations,
        onCancel: onBack,
        onSaved: handleSaved
      },
      loaded?.id ?? "new"
    )
  ] });
}
const KIND_FOR_MODE = {
  business: "place",
  scout: "place",
  organizer: "event"
};
const categoriesFor = (kind) => kind === "event" ? EVENT_CATEGORIES : PLACE_CATEGORIES;
function initialState(place, kind) {
  return {
    name: place?.name ?? "",
    neighborhood: place?.neighborhood ?? "Bole",
    category: place?.category ?? (kind === "event" ? "Event" : "Restaurant"),
    kind: place?.kind ?? kind,
    description: place?.description ?? "",
    eventDate: place?.eventDate ?? "",
    eventPrice: place?.eventPrice ?? "",
    latitude: place?.latitude?.toString() ?? "",
    longitude: place?.longitude?.toString() ?? "",
    status: place?.status ?? "active",
    organizationId: place?.organizationId ?? "",
    images: place?.images ?? [],
    phone: place?.phone ?? "",
    website: place?.website ?? "",
    address: place?.address ?? "",
    goodFor: place?.goodFor ?? [],
    parking: place?.parking ?? "",
    wifi: place?.wifi ?? ""
  };
}
function parseCoord(raw, max) {
  if (!raw.trim()) return void 0;
  const n = Number(raw);
  return Number.isFinite(n) && Math.abs(n) <= max ? n : "invalid";
}
function ListingFormDialog({
  open,
  onClose,
  place,
  mode,
  kind: defaultKind = "place",
  organizations,
  onSaved
}) {
  const admin = mode === "admin";
  const fixedKind = KIND_FOR_MODE[mode];
  const [form, setForm] = reactExports.useState(() => initialState(place, fixedKind ?? defaultKind));
  const [saving, setSaving] = reactExports.useState(false);
  const [uploading, setUploading] = reactExports.useState(false);
  reactExports.useEffect(() => {
    if (open) setForm(initialState(place, fixedKind ?? defaultKind));
  }, [open, place, fixedKind, defaultKind]);
  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));
  const isEvent = form.kind === "event";
  const submit = async (e) => {
    e.preventDefault();
    const latitude = parseCoord(form.latitude, 90);
    const longitude = parseCoord(form.longitude, 180);
    if (latitude === "invalid" || longitude === "invalid") {
      toast.error("Latitude must be between -90 and 90, longitude between -180 and 180");
      return;
    }
    if (latitude === void 0 !== (longitude === void 0)) {
      toast.error("Enter both latitude and longitude, or neither");
      return;
    }
    if (form.website.trim() && !/^https?:\/\/\S+$/i.test(form.website.trim())) {
      toast.error("The website must start with https://");
      return;
    }
    if (form.phone.trim() && !/^[+\d][\d\s()-]*$/.test(form.phone.trim())) {
      toast.error("Use digits, spaces, +, - or brackets in the phone number");
      return;
    }
    if (isEvent && mode === "organizer" && !form.eventDate.trim()) {
      toast.error("Add when the event happens");
      return;
    }
    const body = {
      name: form.name.trim(),
      neighborhood: form.neighborhood.trim(),
      category: form.category,
      description: form.description.trim() || void 0,
      eventDate: isEvent ? form.eventDate.trim() || void 0 : void 0,
      eventPrice: isEvent ? form.eventPrice.trim() || void 0 : void 0,
      latitude,
      longitude,
      images: form.images,
      ...isEvent ? {} : {
        phone: form.phone.trim() || null,
        website: form.website.trim() || null,
        address: form.address.trim() || null,
        goodFor: form.goodFor,
        parking: form.parking || null,
        wifi: form.wifi || null
      }
    };
    setSaving(true);
    try {
      let saved;
      if (place) {
        const patch = admin ? {
          ...body,
          status: form.status,
          organizationId: form.organizationId || null
        } : body;
        saved = (await apiClient.updatePlace(place.id, patch)).place;
        toast.success(`${saved.name} saved`);
      } else {
        saved = (await apiClient.createPlace({
          ...body,
          name: body.name,
          neighborhood: body.neighborhood,
          category: body.category,
          kind: form.kind
        })).place;
        if (admin && form.organizationId) {
          saved = (await apiClient.updatePlace(saved.id, { organizationId: form.organizationId })).place;
        }
        toast.success(
          saved.status === "pending" ? "Submitted for admin review" : `${saved.name} is live`
        );
      }
      onSaved(saved);
      onClose();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Couldn't save the listing");
    } finally {
      setSaving(false);
    }
  };
  const noun = isEvent ? "event" : "venue";
  return /* @__PURE__ */ jsxRuntimeExports.jsx(Dialog, { open, onOpenChange: (o) => !o && !saving && onClose(), children: /* @__PURE__ */ jsxRuntimeExports.jsx(DialogContent, { className: "max-h-[90vh] overflow-y-auto sm:max-w-xl", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("form", { onSubmit: submit, className: "space-y-4", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogHeader, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(DialogTitle, { children: place ? `Edit ${place.name}` : `Add ${noun}` }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(DialogDescription, { children: place ? "Changes show on the listing as soon as you save." : mode === "scout" ? "New places appear once an admin has reviewed them." : `The ${noun} goes live as soon as you publish it.` })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "Name", htmlFor: "listing-name", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
      Input,
      {
        id: "listing-name",
        value: form.name,
        onChange: (e) => set("name", e.target.value),
        required: true,
        minLength: 2,
        maxLength: 120,
        autoFocus: true
      }
    ) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-4 sm:grid-cols-2", children: [
      admin && !place && /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "Type", htmlFor: "listing-kind", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "select",
        {
          id: "listing-kind",
          value: form.kind,
          onChange: (e) => {
            const kind = e.target.value;
            setForm((f) => ({
              ...f,
              kind,
              category: kind === "event" ? "Event" : "Restaurant"
            }));
          },
          className: SELECT,
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "place", children: "Venue" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "event", children: "Event" })
          ]
        }
      ) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "Category", htmlFor: "listing-category", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
        "select",
        {
          id: "listing-category",
          value: form.category,
          onChange: (e) => set("category", e.target.value),
          className: SELECT,
          children: categoriesFor(form.kind).map((c) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: c, children: c }, c))
        }
      ) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "Neighborhood", htmlFor: "listing-neighborhood", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
        Input,
        {
          id: "listing-neighborhood",
          value: form.neighborhood,
          onChange: (e) => set("neighborhood", e.target.value),
          required: true,
          minLength: 2,
          maxLength: 60
        }
      ) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "Description", htmlFor: "listing-description", optional: true, children: /* @__PURE__ */ jsxRuntimeExports.jsx(
      Textarea,
      {
        id: "listing-description",
        value: form.description,
        onChange: (e) => set("description", e.target.value),
        rows: 3,
        maxLength: 2e3
      }
    ) }),
    isEvent && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-4 sm:grid-cols-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "When", htmlFor: "listing-date", optional: mode !== "organizer", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
        Input,
        {
          id: "listing-date",
          value: form.eventDate,
          onChange: (e) => set("eventDate", e.target.value),
          placeholder: "e.g. Sat 21 Dec · 17:00",
          maxLength: 80
        }
      ) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "Ticket price", htmlFor: "listing-price", optional: true, children: /* @__PURE__ */ jsxRuntimeExports.jsx(
        Input,
        {
          id: "listing-price",
          value: form.eventPrice,
          onChange: (e) => set("eventPrice", e.target.value),
          placeholder: "e.g. 300 ETB",
          maxLength: 80
        }
      ) })
    ] }),
    !isEvent && /* @__PURE__ */ jsxRuntimeExports.jsxs("fieldset", { className: "space-y-4 rounded-lg border p-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("legend", { className: "px-1 text-sm font-medium", children: "Visitor info" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-4 sm:grid-cols-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "Phone", htmlFor: "listing-phone", optional: true, children: /* @__PURE__ */ jsxRuntimeExports.jsx(
          Input,
          {
            id: "listing-phone",
            type: "tel",
            value: form.phone,
            onChange: (e) => set("phone", e.target.value),
            placeholder: "+251 91 234 5678",
            maxLength: 40
          }
        ) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "Website or social page", htmlFor: "listing-website", optional: true, children: /* @__PURE__ */ jsxRuntimeExports.jsx(
          Input,
          {
            id: "listing-website",
            type: "url",
            value: form.website,
            onChange: (e) => set("website", e.target.value),
            placeholder: "https://",
            maxLength: 300
          }
        ) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "Address", htmlFor: "listing-address", optional: true, children: /* @__PURE__ */ jsxRuntimeExports.jsx(
        Input,
        {
          id: "listing-address",
          value: form.address,
          onChange: (e) => set("address", e.target.value),
          placeholder: "Street, building, landmark",
          maxLength: 240
        }
      ) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-medium", children: "Good for" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-wrap gap-2", children: GOOD_FOR.map((g) => {
          const on = form.goodFor.includes(g);
          return /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              "aria-pressed": on,
              onClick: () => set(
                "goodFor",
                on ? form.goodFor.filter((x) => x !== g) : [...form.goodFor, g]
              ),
              className: `rounded-full border px-3 py-1 text-xs font-medium transition ${on ? "border-primary bg-primary text-primary-foreground" : "border-input bg-background hover:bg-muted"}`,
              children: GOOD_FOR_LABEL[g]
            },
            g
          );
        }) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-4 sm:grid-cols-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "Parking", htmlFor: "listing-parking", optional: true, children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "select",
          {
            id: "listing-parking",
            value: form.parking,
            onChange: (e) => set("parking", e.target.value),
            className: SELECT,
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "", children: "Not known" }),
              Object.entries(PARKING_LABEL).map(([v, l]) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: v, children: l }, v))
            ]
          }
        ) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "Wi-Fi", htmlFor: "listing-wifi", optional: true, children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "select",
          {
            id: "listing-wifi",
            value: form.wifi,
            onChange: (e) => set("wifi", e.target.value),
            className: SELECT,
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "", children: "Not known" }),
              Object.entries(WIFI_LABEL).map(([v, l]) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: v, children: l }, v))
            ]
          }
        ) })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("fieldset", { className: "space-y-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("legend", { className: "text-sm font-medium", children: [
        "Photos ",
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-normal text-muted-foreground", children: "(optional)" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        ImagesField,
        {
          images: form.images,
          onChange: (next) => setForm((f) => ({
            ...f,
            images: typeof next === "function" ? next(f.images) : next
          })),
          onBusyChange: setUploading
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("fieldset", { className: "space-y-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("legend", { className: "text-sm font-medium", children: [
        "Map location ",
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-normal text-muted-foreground", children: "(optional)" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-4 sm:grid-cols-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          Input,
          {
            "aria-label": "Latitude",
            inputMode: "decimal",
            value: form.latitude,
            onChange: (e) => set("latitude", e.target.value),
            placeholder: "Latitude, e.g. 9.0108"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          Input,
          {
            "aria-label": "Longitude",
            inputMode: "decimal",
            value: form.longitude,
            onChange: (e) => set("longitude", e.target.value),
            placeholder: "Longitude, e.g. 38.7613"
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: "Without a location the map shows an approximate pin." })
    ] }),
    admin && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-4 rounded-lg border bg-muted/30 p-4 sm:grid-cols-2", children: [
      place && /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "Status", htmlFor: "listing-status", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "select",
        {
          id: "listing-status",
          value: form.status,
          onChange: (e) => set("status", e.target.value),
          className: SELECT,
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "active", children: "Live" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "pending", children: "Pending review" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "archived", children: "Archived (hidden)" })
          ]
        }
      ) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "Organization", htmlFor: "listing-org", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "select",
        {
          id: "listing-org",
          value: form.organizationId,
          onChange: (e) => set("organizationId", e.target.value),
          className: SELECT,
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "", children: "None (managed by the platform)" }),
            (organizations ?? []).map((o) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: o.id, children: o.name }, o.id))
          ]
        }
      ) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogFooter, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { type: "button", variant: "outline", onClick: onClose, disabled: saving, children: "Cancel" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { type: "submit", disabled: saving || uploading, children: [
        saving && /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "h-4 w-4 animate-spin" }),
        place ? "Save changes" : "Publish"
      ] })
    ] })
  ] }) }) });
}
const SELECT = "h-9 w-full rounded-md border border-input bg-background px-3 text-sm shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-ring";
function Field({
  label,
  htmlFor,
  optional,
  children
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs(Label, { htmlFor, children: [
      label,
      optional && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "ml-1 font-normal text-muted-foreground", children: "(optional)" })
    ] }),
    children
  ] });
}
export {
  ActionsTd as A,
  DataTable as D,
  EventEditorView as E,
  Input as I,
  Label as L,
  PAGE_SIZES as P,
  Switch as S,
  THead as T,
  ListingFormDialog as a,
  PagedRows as b,
  TablePagination as c,
  Td as d,
  Textarea as e,
  Th as f,
  Tr as g,
  usePaged as u
};
