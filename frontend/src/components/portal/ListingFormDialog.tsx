import { useEffect, useState, type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { ImagesField } from "@/components/portal/ImagesField";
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
import { Textarea } from "@/components/ui/textarea";
import {
  apiClient,
  type AdminPlacePatch,
  type ApiPlace,
  type ApiPlaceStatus,
  type CreatePlaceInput,
  type GoodFor,
} from "@/lib/api-client";
import { EVENT_CATEGORIES, PLACE_CATEGORIES } from "@/lib/categories";
import { GOOD_FOR, GOOD_FOR_LABEL, PARKING_LABEL, WIFI_LABEL } from "@/lib/visitor-info";

export type ListingFormMode = "admin" | "business" | "organizer" | "scout";
type Kind = "place" | "event";

interface FormState {
  name: string;
  neighborhood: string;
  category: string;
  kind: Kind;
  description: string;
  eventDate: string;
  eventPrice: string;
  latitude: string;
  longitude: string;
  status: ApiPlaceStatus;
  organizationId: string;
  images: string[];
  phone: string;
  website: string;
  address: string;
  goodFor: GoodFor[];
  parking: string;
  wifi: string;
}

const KIND_FOR_MODE: Partial<Record<ListingFormMode, Kind>> = {
  business: "place",
  scout: "place",
  organizer: "event",
};

const categoriesFor = (kind: Kind) => (kind === "event" ? EVENT_CATEGORIES : PLACE_CATEGORIES);

function initialState(place: ApiPlace | null, kind: Kind): FormState {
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
    wifi: place?.wifi ?? "",
  };
}

/** Optional number field: "" means not set; anything else must be a number in range. */
function parseCoord(raw: string, max: number): number | undefined | "invalid" {
  if (!raw.trim()) return undefined;
  const n = Number(raw);
  return Number.isFinite(n) && Math.abs(n) <= max ? n : "invalid";
}

/**
 * Create or edit a listing (venue or event) in a modal. Admins also get status,
 * organization and map location.
 */
export function ListingFormDialog({
  open,
  onClose,
  place,
  mode,
  kind: defaultKind = "place",
  organizations,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  /** The listing to edit; null to create one. */
  place: ApiPlace | null;
  mode: ListingFormMode;
  /** For admins creating from the Venues or Events view. */
  kind?: Kind;
  /** Admin only: organizations a listing can belong to. */
  organizations?: { id: string; name: string }[];
  onSaved: (place: ApiPlace) => void;
}) {
  const admin = mode === "admin";
  const fixedKind = KIND_FOR_MODE[mode];
  const [form, setForm] = useState<FormState>(() => initialState(place, fixedKind ?? defaultKind));
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (open) setForm(initialState(place, fixedKind ?? defaultKind));
  }, [open, place, fixedKind, defaultKind]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }));
  const isEvent = form.kind === "event";

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const latitude = parseCoord(form.latitude, 90);
    const longitude = parseCoord(form.longitude, 180);
    if (latitude === "invalid" || longitude === "invalid") {
      toast.error("Latitude must be between -90 and 90, longitude between -180 and 180");
      return;
    }
    if ((latitude === undefined) !== (longitude === undefined)) {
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

    const body: AdminPlacePatch = {
      name: form.name.trim(),
      neighborhood: form.neighborhood.trim(),
      category: form.category,
      description: form.description.trim() || undefined,
      eventDate: isEvent ? form.eventDate.trim() || undefined : undefined,
      eventPrice: isEvent ? form.eventPrice.trim() || undefined : undefined,
      latitude,
      longitude,
      images: form.images,
      ...(isEvent
        ? {}
        : {
            phone: form.phone.trim() || null,
            website: form.website.trim() || null,
            address: form.address.trim() || null,
            goodFor: form.goodFor,
            parking: (form.parking || null) as CreatePlaceInput["parking"],
            wifi: (form.wifi || null) as CreatePlaceInput["wifi"],
          }),
    };
    setSaving(true);
    try {
      let saved: ApiPlace;
      if (place) {
        const patch: AdminPlacePatch = admin
          ? {
              ...body,
              status: form.status,
              organizationId: form.organizationId || null,
            }
          : body;
        saved = (await apiClient.updatePlace(place.id, patch)).place;
        toast.success(`${saved.name} saved`);
      } else {
        saved = (
          await apiClient.createPlace({
            ...body,
            name: body.name!,
            neighborhood: body.neighborhood!,
            category: body.category!,
            kind: form.kind,
          })
        ).place;
        // Creating can't pick an organization for admins; assign it straight after.
        if (admin && form.organizationId) {
          saved = (await apiClient.updatePlace(saved.id, { organizationId: form.organizationId }))
            .place;
        }
        toast.success(
          saved.status === "pending" ? "Submitted for admin review" : `${saved.name} is live`,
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

  return (
    <Dialog open={open} onOpenChange={(o) => !o && !saving && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <form onSubmit={submit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>{place ? `Edit ${place.name}` : `Add ${noun}`}</DialogTitle>
            <DialogDescription>
              {place
                ? "Changes show on the listing as soon as you save."
                : mode === "scout"
                  ? "New places appear once an admin has reviewed them."
                  : `The ${noun} goes live as soon as you publish it.`}
            </DialogDescription>
          </DialogHeader>

          <Field label="Name" htmlFor="listing-name">
            <Input
              id="listing-name"
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
              required
              minLength={2}
              maxLength={120}
              autoFocus
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            {admin && !place && (
              <Field label="Type" htmlFor="listing-kind">
                <select
                  id="listing-kind"
                  value={form.kind}
                  onChange={(e) => {
                    const kind = e.target.value as Kind;
                    setForm((f) => ({
                      ...f,
                      kind,
                      category: kind === "event" ? "Event" : "Restaurant",
                    }));
                  }}
                  className={SELECT}
                >
                  <option value="place">Venue</option>
                  <option value="event">Event</option>
                </select>
              </Field>
            )}
            <Field label="Category" htmlFor="listing-category">
              <select
                id="listing-category"
                value={form.category}
                onChange={(e) => set("category", e.target.value)}
                className={SELECT}
              >
                {categoriesFor(form.kind).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Neighborhood" htmlFor="listing-neighborhood">
              <Input
                id="listing-neighborhood"
                value={form.neighborhood}
                onChange={(e) => set("neighborhood", e.target.value)}
                required
                minLength={2}
                maxLength={60}
              />
            </Field>
          </div>

          <Field label="Description" htmlFor="listing-description" optional>
            <Textarea
              id="listing-description"
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              rows={3}
              maxLength={2000}
            />
          </Field>

          {isEvent && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="When" htmlFor="listing-date" optional={mode !== "organizer"}>
                <Input
                  id="listing-date"
                  value={form.eventDate}
                  onChange={(e) => set("eventDate", e.target.value)}
                  placeholder="e.g. Sat 21 Dec · 17:00"
                  maxLength={80}
                />
              </Field>
              <Field label="Ticket price" htmlFor="listing-price" optional>
                <Input
                  id="listing-price"
                  value={form.eventPrice}
                  onChange={(e) => set("eventPrice", e.target.value)}
                  placeholder="e.g. 300 ETB"
                  maxLength={80}
                />
              </Field>
            </div>
          )}

          {!isEvent && (
            <fieldset className="space-y-4 rounded-lg border p-4">
              <legend className="px-1 text-sm font-medium">Visitor info</legend>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Phone" htmlFor="listing-phone" optional>
                  <Input
                    id="listing-phone"
                    type="tel"
                    value={form.phone}
                    onChange={(e) => set("phone", e.target.value)}
                    placeholder="+251 91 234 5678"
                    maxLength={40}
                  />
                </Field>
                <Field label="Website or social page" htmlFor="listing-website" optional>
                  <Input
                    id="listing-website"
                    type="url"
                    value={form.website}
                    onChange={(e) => set("website", e.target.value)}
                    placeholder="https://"
                    maxLength={300}
                  />
                </Field>
              </div>
              <Field label="Address" htmlFor="listing-address" optional>
                <Input
                  id="listing-address"
                  value={form.address}
                  onChange={(e) => set("address", e.target.value)}
                  placeholder="Street, building, landmark"
                  maxLength={240}
                />
              </Field>
              <div className="space-y-2">
                <p className="text-sm font-medium">Good for</p>
                <div className="flex flex-wrap gap-2">
                  {GOOD_FOR.map((g) => {
                    const on = form.goodFor.includes(g);
                    return (
                      <button
                        key={g}
                        type="button"
                        aria-pressed={on}
                        onClick={() =>
                          set(
                            "goodFor",
                            on ? form.goodFor.filter((x) => x !== g) : [...form.goodFor, g],
                          )
                        }
                        className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                          on
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-input bg-background hover:bg-muted"
                        }`}
                      >
                        {GOOD_FOR_LABEL[g]}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Parking" htmlFor="listing-parking" optional>
                  <select
                    id="listing-parking"
                    value={form.parking}
                    onChange={(e) => set("parking", e.target.value)}
                    className={SELECT}
                  >
                    <option value="">Not known</option>
                    {Object.entries(PARKING_LABEL).map(([v, l]) => (
                      <option key={v} value={v}>
                        {l}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Wi-Fi" htmlFor="listing-wifi" optional>
                  <select
                    id="listing-wifi"
                    value={form.wifi}
                    onChange={(e) => set("wifi", e.target.value)}
                    className={SELECT}
                  >
                    <option value="">Not known</option>
                    {Object.entries(WIFI_LABEL).map(([v, l]) => (
                      <option key={v} value={v}>
                        {l}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>
            </fieldset>
          )}

          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">
              Photos <span className="font-normal text-muted-foreground">(optional)</span>
            </legend>
            <ImagesField
              images={form.images}
              onChange={(next) =>
                setForm((f) => ({
                  ...f,
                  images: typeof next === "function" ? next(f.images) : next,
                }))
              }
              onBusyChange={setUploading}
            />
          </fieldset>

          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">
              Map location <span className="font-normal text-muted-foreground">(optional)</span>
            </legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                aria-label="Latitude"
                inputMode="decimal"
                value={form.latitude}
                onChange={(e) => set("latitude", e.target.value)}
                placeholder="Latitude, e.g. 9.0108"
              />
              <Input
                aria-label="Longitude"
                inputMode="decimal"
                value={form.longitude}
                onChange={(e) => set("longitude", e.target.value)}
                placeholder="Longitude, e.g. 38.7613"
              />
            </div>
            <p className="text-xs text-muted-foreground">
              Without a location the map shows an approximate pin.
            </p>
          </fieldset>

          {admin && (
            <div className="grid gap-4 rounded-lg border bg-muted/30 p-4 sm:grid-cols-2">
              {place && (
                <Field label="Status" htmlFor="listing-status">
                  <select
                    id="listing-status"
                    value={form.status}
                    onChange={(e) => set("status", e.target.value as ApiPlaceStatus)}
                    className={SELECT}
                  >
                    <option value="active">Live</option>
                    <option value="pending">Pending review</option>
                    <option value="archived">Archived (hidden)</option>
                  </select>
                </Field>
              )}
              <Field label="Organization" htmlFor="listing-org">
                <select
                  id="listing-org"
                  value={form.organizationId}
                  onChange={(e) => set("organizationId", e.target.value)}
                  className={SELECT}
                >
                  <option value="">None (managed by the platform)</option>
                  {(organizations ?? []).map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.name}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving || uploading}>
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {place ? "Save changes" : "Publish"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

const SELECT =
  "h-9 w-full rounded-md border border-input bg-background px-3 text-sm shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-ring";

function Field({
  label,
  htmlFor,
  optional,
  children,
}: {
  label: string;
  htmlFor: string;
  optional?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={htmlFor}>
        {label}
        {optional && <span className="ml-1 font-normal text-muted-foreground">(optional)</span>}
      </Label>
      {children}
    </div>
  );
}
