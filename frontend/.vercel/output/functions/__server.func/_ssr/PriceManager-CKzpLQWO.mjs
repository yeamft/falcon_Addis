import { r as reactExports, j as jsxRuntimeExports } from "../_libs/react.mjs";
import { b as useQueryClient, a as useQuery, u as useMutation } from "../_libs/tanstack__react-query.mjs";
import { t as toast } from "../_libs/sonner.mjs";
import { L as Label, D as DataTable, T as THead, f as Th, g as Tr, d as Td, A as ActionsTd, I as Input, S as Switch } from "./ListingFormDialog-BSMUqhug.mjs";
import { B as Button } from "./button-qvJpUJMM.mjs";
import { D as Dialog, a as DialogContent, d as DialogHeader, e as DialogTitle, b as DialogDescription, c as DialogFooter } from "./dialog-B8x3ZpEH.mjs";
import { apiClient } from "./router-WmYntewz.mjs";
import { l as priceTrust, c as audienceLabel, g as formatPrice, a as PRICE_TRUST_LABEL } from "./pricing-aQ8NG905.mjs";
import { an as Plus, ak as Pencil, aE as Trash2 } from "../_libs/lucide-react.mjs";
const TYPE_OPTIONS = [
  {
    value: "FIXED",
    label: "Fixed price",
    hint: "One amount, e.g. an entrance ticket",
    range: false,
    unit: "person"
  },
  {
    value: "MENU_BASED",
    label: "Typical spend",
    hint: "What one person usually spends from the menu",
    range: true,
    unit: "person"
  },
  {
    value: "RANGE",
    label: "Price range",
    hint: "From–to, e.g. a meal or a service",
    range: true,
    unit: "person"
  },
  { value: "PER_NIGHT", label: "Per night", hint: "Rooms and stays", range: false, unit: "night" },
  {
    value: "PER_HOUR",
    label: "Per hour",
    hint: "Pool time, horse riding, games",
    range: false,
    unit: "hour"
  },
  {
    value: "PER_GROUP",
    label: "Per group",
    hint: "One charge for a group, e.g. a guide",
    range: false,
    unit: "group"
  },
  { value: "FREE", label: "Free", hint: "No charge", range: false, unit: "visit" }
];
const AUDIENCES = ["all", "adult", "child", "local", "foreign"];
const typeMeta = (t) => TYPE_OPTIONS.find((o) => o.value === t) ?? TYPE_OPTIONS[0];
const emptyForm = {
  label: "",
  pricingType: "FIXED",
  minPrice: "",
  maxPrice: "",
  weekend: false,
  weekendMinPrice: "",
  weekendMaxPrice: "",
  audience: "all",
  groupSize: "",
  isOptional: false,
  notes: ""
};
function toForm(p) {
  const s = (n) => n == null ? "" : String(n);
  return {
    label: p.label,
    pricingType: p.pricingType,
    minPrice: s(p.minPrice),
    maxPrice: p.maxPrice !== p.minPrice ? s(p.maxPrice) : "",
    weekend: p.weekendMinPrice != null,
    weekendMinPrice: s(p.weekendMinPrice),
    weekendMaxPrice: p.weekendMaxPrice !== p.weekendMinPrice ? s(p.weekendMaxPrice) : "",
    audience: p.audience,
    groupSize: s(p.groupSize),
    isOptional: p.isOptional,
    notes: p.notes ?? ""
  };
}
function toInput(f) {
  const num = (v) => v.trim() === "" ? null : Number(v);
  if (!f.label.trim()) return "Give the price a name, e.g. “Entrance” or “Standard room”";
  if (f.pricingType === "FREE") {
    return {
      label: f.label.trim(),
      pricingType: "FREE",
      audience: f.audience,
      isOptional: f.isOptional,
      notes: f.notes.trim() || void 0
    };
  }
  const meta = typeMeta(f.pricingType);
  const min = num(f.minPrice);
  const max = meta.range ? num(f.maxPrice) : min;
  if (min == null || Number.isNaN(min) || min < 0) return "Enter the price in birr";
  if (meta.range && (max == null || Number.isNaN(max)))
    return "Enter both the lowest and highest price";
  if (max != null && max < min) return "The highest price can't be below the lowest";
  const wMin = f.weekend ? num(f.weekendMinPrice) : null;
  const wMax = f.weekend ? meta.range ? num(f.weekendMaxPrice) : wMin : null;
  if (f.weekend && (wMin == null || Number.isNaN(wMin)))
    return "Enter the weekend price, or turn weekend pricing off";
  if (wMin != null && wMax != null && wMax < wMin)
    return "The weekend highest price can't be below the lowest";
  const groupSize = f.pricingType === "PER_GROUP" ? num(f.groupSize) : null;
  if (f.pricingType === "PER_GROUP" && (!groupSize || groupSize < 1))
    return "How many people does one group price cover?";
  return {
    label: f.label.trim(),
    pricingType: f.pricingType,
    minPrice: min,
    maxPrice: max,
    weekendMinPrice: wMin,
    weekendMaxPrice: wMax,
    unit: meta.unit,
    audience: f.audience,
    groupSize,
    isOptional: f.isOptional,
    notes: f.notes.trim() || void 0
  };
}
function PriceManager({
  places,
  readOnly = false
}) {
  const queryClient = useQueryClient();
  const [placeId, setPlaceId] = reactExports.useState(places[0]?.id ?? "");
  const [editing, setEditing] = reactExports.useState(null);
  const [form, setForm] = reactExports.useState(emptyForm);
  const [confirmDelete, setConfirmDelete] = reactExports.useState(null);
  reactExports.useEffect(() => {
    if (!places.some((p) => p.id === placeId)) setPlaceId(places[0]?.id ?? "");
  }, [places, placeId]);
  const pricesQuery = useQuery({
    queryKey: ["place-prices", placeId],
    queryFn: async () => (await apiClient.getPlacePrices(placeId)).prices,
    enabled: !!placeId
  });
  const prices = pricesQuery.data ?? [];
  const place = reactExports.useMemo(() => places.find((p) => p.id === placeId), [places, placeId]);
  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ["place-prices", placeId] });
    void queryClient.invalidateQueries({ queryKey: ["place", placeId] });
    void queryClient.invalidateQueries({ queryKey: ["places-catalog"] });
  };
  const save = useMutation({
    mutationFn: async (input) => editing && editing !== "new" ? apiClient.updatePlacePrice(placeId, editing.id, input) : apiClient.createPlacePrice(placeId, input),
    onSuccess: () => {
      toast.success(editing === "new" ? "Price added" : "Price updated");
      setEditing(null);
      refresh();
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Could not save the price")
  });
  const remove = useMutation({
    mutationFn: (price) => apiClient.deletePlacePrice(placeId, price.id),
    onSuccess: () => {
      toast.success("Price removed");
      setConfirmDelete(null);
      refresh();
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Could not remove the price")
  });
  const open = (target) => {
    setEditing(target);
    setForm(target === "new" ? emptyForm : toForm(target));
  };
  const submit = (e) => {
    e.preventDefault();
    const input = toInput(form);
    if (typeof input === "string") {
      toast.error(input);
      return;
    }
    save.mutate(input);
  };
  if (places.length === 0) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground", children: "Add a listing first, then set its prices here." });
  }
  const meta = typeMeta(form.pricingType);
  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-4", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-end justify-between gap-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-56", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "price-place", className: "text-xs text-muted-foreground", children: "Listing" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "select",
          {
            id: "price-place",
            value: placeId,
            onChange: (e) => setPlaceId(e.target.value),
            className: "mt-1 h-10 w-full rounded-lg border border-input bg-background px-3 text-sm",
            children: places.map((p) => /* @__PURE__ */ jsxRuntimeExports.jsxs("option", { value: p.id, children: [
              p.name,
              p.status === "pending" ? " (pending review)" : ""
            ] }, p.id))
          }
        )
      ] }),
      !readOnly && /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { onClick: () => open("new"), children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { className: "h-4 w-4" }),
        " Add price"
      ] })
    ] }),
    pricesQuery.isLoading ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground", children: "Loading prices…" }) : prices.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-xl border border-dashed p-8 text-center", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "font-medium", children: [
        "No prices for ",
        place?.name ?? "this listing",
        " yet"
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-1 text-sm text-muted-foreground", children: "Listings with real prices get picked for trip plans and budget searches." })
    ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(DataTable, { className: "rounded-xl border", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(THead, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { children: "Price" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { children: "Amount" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { className: "hidden md:table-cell", children: "Weekends" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { children: "Status" }),
        !readOnly && /* @__PURE__ */ jsxRuntimeExports.jsx(Th, { className: "text-right", children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "sr-only", children: "Actions" }) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { children: prices.map((p) => {
        const trust = priceTrust(p);
        const audience = audienceLabel(p.audience);
        return /* @__PURE__ */ jsxRuntimeExports.jsxs(Tr, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs(Td, { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-medium", children: p.label }),
            audience && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-muted-foreground", children: [
              " · ",
              audience
            ] }),
            p.isOptional && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "ml-2 rounded bg-muted px-1.5 py-0.5 text-[11px]", children: "Optional" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Td, { className: "whitespace-nowrap tabular-nums", children: formatPrice(p) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Td, { className: "hidden whitespace-nowrap text-muted-foreground tabular-nums md:table-cell", children: p.weekendMinPrice != null && p.pricingType !== "FREE" ? formatPrice(p, true) : "—" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Td, { children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "rounded-full bg-muted px-2.5 py-1 text-xs font-medium whitespace-nowrap", children: PRICE_TRUST_LABEL[trust] }) }),
          !readOnly && /* @__PURE__ */ jsxRuntimeExports.jsxs(ActionsTd, { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Button,
              {
                variant: "ghost",
                size: "icon",
                onClick: () => open(p),
                "aria-label": `Edit ${p.label}`,
                children: /* @__PURE__ */ jsxRuntimeExports.jsx(Pencil, { className: "h-4 w-4" })
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Button,
              {
                variant: "ghost",
                size: "icon",
                onClick: () => setConfirmDelete(p),
                "aria-label": `Remove ${p.label}`,
                children: /* @__PURE__ */ jsxRuntimeExports.jsx(Trash2, { className: "h-4 w-4" })
              }
            )
          ] })
        ] }, p.id);
      }) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: "Prices you enter show as “From the venue”. A scout visit marks them verified." }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Dialog, { open: editing !== null, onOpenChange: (o) => !o && setEditing(null), children: /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogContent, { className: "max-h-[90vh] overflow-y-auto sm:max-w-lg", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogHeader, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(DialogTitle, { children: editing === "new" ? "Add a price" : "Edit price" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogDescription, { children: [
          place?.name,
          ". All amounts in Ethiopian birr (ETB)."
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("form", { id: "price-form", onSubmit: submit, className: "space-y-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "pf-label", children: "What is it for?" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            Input,
            {
              id: "pf-label",
              value: form.label,
              onChange: (e) => set("label", e.target.value),
              placeholder: "Entrance, Standard room, Average meal…",
              maxLength: 80,
              className: "mt-1"
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "pf-type", children: "How is it charged?" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "select",
            {
              id: "pf-type",
              value: form.pricingType,
              onChange: (e) => set("pricingType", e.target.value),
              className: "mt-1 h-10 w-full rounded-lg border border-input bg-background px-3 text-sm",
              children: TYPE_OPTIONS.map((o) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: o.value, children: o.label }, o.value))
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-1 text-xs text-muted-foreground", children: meta.hint })
        ] }),
        form.pricingType !== "FREE" && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            AmountFields,
            {
              range: meta.range,
              min: form.minPrice,
              max: form.maxPrice,
              onMin: (v) => set("minPrice", v),
              onMax: (v) => set("maxPrice", v),
              unit: meta.unit
            }
          ),
          form.pricingType === "PER_GROUP" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "pf-group", children: "People per group (up to)" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Input,
              {
                id: "pf-group",
                type: "number",
                min: 1,
                value: form.groupSize,
                onChange: (e) => set("groupSize", e.target.value),
                className: "mt-1"
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex items-center justify-between gap-3 rounded-lg border p-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-sm", children: [
              "Different price on weekends",
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "block text-xs text-muted-foreground", children: "Saturday and Sunday" })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Switch, { checked: form.weekend, onCheckedChange: (v) => set("weekend", v) })
          ] }),
          form.weekend && /* @__PURE__ */ jsxRuntimeExports.jsx(
            AmountFields,
            {
              range: meta.range,
              min: form.weekendMinPrice,
              max: form.weekendMaxPrice,
              onMin: (v) => set("weekendMinPrice", v),
              onMax: (v) => set("weekendMaxPrice", v),
              unit: meta.unit,
              prefix: "Weekend "
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "pf-audience", children: "Who pays this price?" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "select",
            {
              id: "pf-audience",
              value: form.audience,
              onChange: (e) => set("audience", e.target.value),
              className: "mt-1 h-10 w-full rounded-lg border border-input bg-background px-3 text-sm",
              children: AUDIENCES.map((a) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: a, children: audienceLabel(a) || "Everyone" }, a))
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex items-center justify-between gap-3 rounded-lg border p-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-sm", children: [
            "Optional extra",
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "block text-xs text-muted-foreground", children: "Not needed to visit, e.g. a guide or parking" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Switch, { checked: form.isOptional, onCheckedChange: (v) => set("isOptional", v) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "pf-notes", children: "Notes (optional)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            Input,
            {
              id: "pf-notes",
              value: form.notes,
              onChange: (e) => set("notes", e.target.value),
              placeholder: "e.g. Includes coffee ceremony",
              maxLength: 500,
              className: "mt-1"
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogFooter, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "outline", onClick: () => setEditing(null), children: "Cancel" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { type: "submit", form: "price-form", disabled: save.isPending, children: save.isPending ? "Saving…" : "Save price" })
      ] })
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Dialog, { open: confirmDelete !== null, onOpenChange: (o) => !o && setConfirmDelete(null), children: /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogContent, { className: "sm:max-w-sm", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogHeader, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(DialogTitle, { children: "Remove this price?" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogDescription, { children: [
          "“",
          confirmDelete?.label,
          "” will disappear from ",
          place?.name,
          " straight away."
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogFooter, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "outline", onClick: () => setConfirmDelete(null), children: "Keep it" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          Button,
          {
            variant: "destructive",
            disabled: remove.isPending,
            onClick: () => confirmDelete && remove.mutate(confirmDelete),
            children: "Remove"
          }
        )
      ] })
    ] }) })
  ] });
}
function AmountFields({
  range,
  min,
  max,
  onMin,
  onMax,
  unit,
  prefix = ""
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: range ? "grid grid-cols-2 gap-3" : "", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(Label, { children: [
        prefix,
        range ? "From (ETB)" : `Price (ETB per ${unit})`
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        Input,
        {
          type: "number",
          inputMode: "decimal",
          min: 0,
          step: "any",
          value: min,
          onChange: (e) => onMin(e.target.value),
          className: "mt-1"
        }
      )
    ] }),
    range && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(Label, { children: [
        prefix,
        "To (ETB)"
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        Input,
        {
          type: "number",
          inputMode: "decimal",
          min: 0,
          step: "any",
          value: max,
          onChange: (e) => onMax(e.target.value),
          className: "mt-1"
        }
      )
    ] })
  ] });
}
export {
  PriceManager as P
};
