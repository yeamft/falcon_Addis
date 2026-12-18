import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ActionsTd, DataTable, Td, Th, THead, Tr } from "@/components/portal/DataTable";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  apiClient,
  type ApiPlace,
  type PlacePrice,
  type PlacePriceInput,
  type PriceAudience,
  type PricingType,
} from "@/lib/api-client";
import { PRICE_TRUST_LABEL, audienceLabel, formatPrice, priceTrust } from "@/lib/pricing";

/** The price types people actually pick, in plain words. */
const TYPE_OPTIONS: {
  value: PricingType;
  label: string;
  hint: string;
  range: boolean;
  unit: string;
}[] = [
  {
    value: "FIXED",
    label: "Fixed price",
    hint: "One amount, e.g. an entrance ticket",
    range: false,
    unit: "person",
  },
  {
    value: "MENU_BASED",
    label: "Typical spend",
    hint: "What one person usually spends from the menu",
    range: true,
    unit: "person",
  },
  {
    value: "RANGE",
    label: "Price range",
    hint: "From–to, e.g. a meal or a service",
    range: true,
    unit: "person",
  },
  { value: "PER_NIGHT", label: "Per night", hint: "Rooms and stays", range: false, unit: "night" },
  {
    value: "PER_HOUR",
    label: "Per hour",
    hint: "Pool time, horse riding, games",
    range: false,
    unit: "hour",
  },
  {
    value: "PER_GROUP",
    label: "Per group",
    hint: "One charge for a group, e.g. a guide",
    range: false,
    unit: "group",
  },
  { value: "FREE", label: "Free", hint: "No charge", range: false, unit: "visit" },
];
const AUDIENCES: PriceAudience[] = ["all", "adult", "child", "local", "foreign"];
const typeMeta = (t: PricingType) => TYPE_OPTIONS.find((o) => o.value === t) ?? TYPE_OPTIONS[0];

interface FormState {
  label: string;
  pricingType: PricingType;
  minPrice: string;
  maxPrice: string;
  weekend: boolean;
  weekendMinPrice: string;
  weekendMaxPrice: string;
  audience: PriceAudience;
  groupSize: string;
  isOptional: boolean;
  notes: string;
}

const emptyForm: FormState = {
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
  notes: "",
};

function toForm(p: PlacePrice): FormState {
  const s = (n: number | null | undefined) => (n == null ? "" : String(n));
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
    notes: p.notes ?? "",
  };
}

/** Builds the API payload; returns an error message instead when the form isn't valid. */
function toInput(f: FormState): PlacePriceInput | string {
  const num = (v: string) => (v.trim() === "" ? null : Number(v));
  if (!f.label.trim()) return "Give the price a name, e.g. “Entrance” or “Standard room”";
  if (f.pricingType === "FREE") {
    return {
      label: f.label.trim(),
      pricingType: "FREE",
      audience: f.audience,
      isOptional: f.isOptional,
      notes: f.notes.trim() || undefined,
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
  const wMax = f.weekend ? (meta.range ? num(f.weekendMaxPrice) : wMin) : null;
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
    notes: f.notes.trim() || undefined,
  };
}

/**
 * Lets a venue or organizer keep their prices current: pick a listing, then add, edit or
 * remove its prices. Changes from the venue show as "From the venue" until a scout checks them.
 */
export function PriceManager({
  places,
  readOnly = false,
}: {
  places: ApiPlace[];
  readOnly?: boolean;
}) {
  const queryClient = useQueryClient();
  const [placeId, setPlaceId] = useState<string>(places[0]?.id ?? "");
  const [editing, setEditing] = useState<PlacePrice | "new" | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [confirmDelete, setConfirmDelete] = useState<PlacePrice | null>(null);

  useEffect(() => {
    if (!places.some((p) => p.id === placeId)) setPlaceId(places[0]?.id ?? "");
  }, [places, placeId]);

  const pricesQuery = useQuery({
    queryKey: ["place-prices", placeId],
    queryFn: async () => (await apiClient.getPlacePrices(placeId)).prices,
    enabled: !!placeId,
  });
  const prices = pricesQuery.data ?? [];
  const place = useMemo(() => places.find((p) => p.id === placeId), [places, placeId]);

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ["place-prices", placeId] });
    void queryClient.invalidateQueries({ queryKey: ["place", placeId] });
    void queryClient.invalidateQueries({ queryKey: ["places-catalog"] });
  };

  const save = useMutation({
    mutationFn: async (input: PlacePriceInput) =>
      editing && editing !== "new"
        ? apiClient.updatePlacePrice(placeId, editing.id, input)
        : apiClient.createPlacePrice(placeId, input),
    onSuccess: () => {
      toast.success(editing === "new" ? "Price added" : "Price updated");
      setEditing(null);
      refresh();
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Could not save the price"),
  });

  const remove = useMutation({
    mutationFn: (price: PlacePrice) => apiClient.deletePlacePrice(placeId, price.id),
    onSuccess: () => {
      toast.success("Price removed");
      setConfirmDelete(null);
      refresh();
    },
    onError: (err) =>
      toast.error(err instanceof Error ? err.message : "Could not remove the price"),
  });

  const open = (target: PlacePrice | "new") => {
    setEditing(target);
    setForm(target === "new" ? emptyForm : toForm(target));
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const input = toInput(form);
    if (typeof input === "string") {
      toast.error(input);
      return;
    }
    save.mutate(input);
  };

  if (places.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Add a listing first, then set its prices here.
      </p>
    );
  }

  const meta = typeMeta(form.pricingType);
  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-56">
          <Label htmlFor="price-place" className="text-xs text-muted-foreground">
            Listing
          </Label>
          <select
            id="price-place"
            value={placeId}
            onChange={(e) => setPlaceId(e.target.value)}
            className="mt-1 h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
          >
            {places.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
                {p.status === "pending" ? " (pending review)" : ""}
              </option>
            ))}
          </select>
        </div>
        {!readOnly && (
          <Button onClick={() => open("new")}>
            <Plus className="h-4 w-4" /> Add price
          </Button>
        )}
      </div>

      {pricesQuery.isLoading ? (
        <p className="text-sm text-muted-foreground">Loading prices…</p>
      ) : prices.length === 0 ? (
        <div className="rounded-xl border border-dashed p-8 text-center">
          <p className="font-medium">No prices for {place?.name ?? "this listing"} yet</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Listings with real prices get picked for trip plans and budget searches.
          </p>
        </div>
      ) : (
        <DataTable className="rounded-xl border">
          <THead>
            <Th>Price</Th>
            <Th>Amount</Th>
            <Th className="hidden md:table-cell">Weekends</Th>
            <Th>Status</Th>
            {!readOnly && (
              <Th className="text-right">
                <span className="sr-only">Actions</span>
              </Th>
            )}
          </THead>
          <tbody>
            {prices.map((p) => {
              const trust = priceTrust(p);
              const audience = audienceLabel(p.audience);
              return (
                <Tr key={p.id}>
                  <Td>
                    <span className="font-medium">{p.label}</span>
                    {audience && <span className="text-muted-foreground"> · {audience}</span>}
                    {p.isOptional && (
                      <span className="ml-2 rounded bg-muted px-1.5 py-0.5 text-[11px]">
                        Optional
                      </span>
                    )}
                  </Td>
                  <Td className="whitespace-nowrap tabular-nums">{formatPrice(p)}</Td>
                  <Td className="hidden whitespace-nowrap text-muted-foreground tabular-nums md:table-cell">
                    {p.weekendMinPrice != null && p.pricingType !== "FREE"
                      ? formatPrice(p, true)
                      : "—"}
                  </Td>
                  <Td>
                    <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium whitespace-nowrap">
                      {PRICE_TRUST_LABEL[trust]}
                    </span>
                  </Td>
                  {!readOnly && (
                    <ActionsTd>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => open(p)}
                        aria-label={`Edit ${p.label}`}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setConfirmDelete(p)}
                        aria-label={`Remove ${p.label}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </ActionsTd>
                  )}
                </Tr>
              );
            })}
          </tbody>
        </DataTable>
      )}
      <p className="text-xs text-muted-foreground">
        Prices you enter show as “From the venue”. A scout visit marks them verified.
      </p>

      <Dialog open={editing !== null} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing === "new" ? "Add a price" : "Edit price"}</DialogTitle>
            <DialogDescription>
              {place?.name}. All amounts in Ethiopian birr (ETB).
            </DialogDescription>
          </DialogHeader>
          <form id="price-form" onSubmit={submit} className="space-y-4">
            <div>
              <Label htmlFor="pf-label">What is it for?</Label>
              <Input
                id="pf-label"
                value={form.label}
                onChange={(e) => set("label", e.target.value)}
                placeholder="Entrance, Standard room, Average meal…"
                maxLength={80}
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="pf-type">How is it charged?</Label>
              <select
                id="pf-type"
                value={form.pricingType}
                onChange={(e) => set("pricingType", e.target.value as PricingType)}
                className="mt-1 h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
              >
                {TYPE_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
              <p className="mt-1 text-xs text-muted-foreground">{meta.hint}</p>
            </div>

            {form.pricingType !== "FREE" && (
              <>
                <AmountFields
                  range={meta.range}
                  min={form.minPrice}
                  max={form.maxPrice}
                  onMin={(v) => set("minPrice", v)}
                  onMax={(v) => set("maxPrice", v)}
                  unit={meta.unit}
                />
                {form.pricingType === "PER_GROUP" && (
                  <div>
                    <Label htmlFor="pf-group">People per group (up to)</Label>
                    <Input
                      id="pf-group"
                      type="number"
                      min={1}
                      value={form.groupSize}
                      onChange={(e) => set("groupSize", e.target.value)}
                      className="mt-1"
                    />
                  </div>
                )}
                <label className="flex items-center justify-between gap-3 rounded-lg border p-3">
                  <span className="text-sm">
                    Different price on weekends
                    <span className="block text-xs text-muted-foreground">Saturday and Sunday</span>
                  </span>
                  <Switch checked={form.weekend} onCheckedChange={(v) => set("weekend", v)} />
                </label>
                {form.weekend && (
                  <AmountFields
                    range={meta.range}
                    min={form.weekendMinPrice}
                    max={form.weekendMaxPrice}
                    onMin={(v) => set("weekendMinPrice", v)}
                    onMax={(v) => set("weekendMaxPrice", v)}
                    unit={meta.unit}
                    prefix="Weekend "
                  />
                )}
              </>
            )}

            <div>
              <Label htmlFor="pf-audience">Who pays this price?</Label>
              <select
                id="pf-audience"
                value={form.audience}
                onChange={(e) => set("audience", e.target.value as PriceAudience)}
                className="mt-1 h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
              >
                {AUDIENCES.map((a) => (
                  <option key={a} value={a}>
                    {audienceLabel(a) || "Everyone"}
                  </option>
                ))}
              </select>
            </div>
            <label className="flex items-center justify-between gap-3 rounded-lg border p-3">
              <span className="text-sm">
                Optional extra
                <span className="block text-xs text-muted-foreground">
                  Not needed to visit, e.g. a guide or parking
                </span>
              </span>
              <Switch checked={form.isOptional} onCheckedChange={(v) => set("isOptional", v)} />
            </label>
            <div>
              <Label htmlFor="pf-notes">Notes (optional)</Label>
              <Input
                id="pf-notes"
                value={form.notes}
                onChange={(e) => set("notes", e.target.value)}
                placeholder="e.g. Includes coffee ceremony"
                maxLength={500}
                className="mt-1"
              />
            </div>
          </form>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button type="submit" form="price-form" disabled={save.isPending}>
              {save.isPending ? "Saving…" : "Save price"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={confirmDelete !== null} onOpenChange={(o) => !o && setConfirmDelete(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Remove this price?</DialogTitle>
            <DialogDescription>
              “{confirmDelete?.label}” will disappear from {place?.name} straight away.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmDelete(null)}>
              Keep it
            </Button>
            <Button
              variant="destructive"
              disabled={remove.isPending}
              onClick={() => confirmDelete && remove.mutate(confirmDelete)}
            >
              Remove
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function AmountFields({
  range,
  min,
  max,
  onMin,
  onMax,
  unit,
  prefix = "",
}: {
  range: boolean;
  min: string;
  max: string;
  onMin: (v: string) => void;
  onMax: (v: string) => void;
  unit: string;
  prefix?: string;
}) {
  return (
    <div className={range ? "grid grid-cols-2 gap-3" : ""}>
      <div>
        <Label>
          {prefix}
          {range ? "From (ETB)" : `Price (ETB per ${unit})`}
        </Label>
        <Input
          type="number"
          inputMode="decimal"
          min={0}
          step="any"
          value={min}
          onChange={(e) => onMin(e.target.value)}
          className="mt-1"
        />
      </div>
      {range && (
        <div>
          <Label>{prefix}To (ETB)</Label>
          <Input
            type="number"
            inputMode="decimal"
            min={0}
            step="any"
            value={max}
            onChange={(e) => onMax(e.target.value)}
            className="mt-1"
          />
        </div>
      )}
    </div>
  );
}
