import { useCallback, useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Plus, Pencil, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { apiClient, type ApiPlace, type CreatePlaceInput } from "@/lib/api-client";
import { webCard } from "@/components/web/layout";
import type { UserRole } from "@/types/app";

const PLACE_CATEGORIES = ["Restaurant", "Cafe", "Hotel", "Attraction", "Park", "Market"] as const;
const EVENT_CATEGORIES = ["Event", "Live music", "Nightlife"] as const;

type PortalMode = "admin" | "business" | "organizer" | "scout";

const modeMeta: Record<
  PortalMode,
  { listingLabel: string; createLabel: string; categories: readonly string[]; defaultCategory: string; kind?: "place" | "event" }
> = {
  admin: {
    listingLabel: "All listings",
    createLabel: "Add place or event",
    categories: [...PLACE_CATEGORIES, ...EVENT_CATEGORIES],
    defaultCategory: "Restaurant",
  },
  business: {
    listingLabel: "Your venues",
    createLabel: "Add venue",
    categories: PLACE_CATEGORIES,
    defaultCategory: "Restaurant",
    kind: "place",
  },
  organizer: {
    listingLabel: "Your events",
    createLabel: "Add event",
    categories: EVENT_CATEGORIES,
    defaultCategory: "Event",
    kind: "event",
  },
  scout: {
    listingLabel: "Places you submitted",
    createLabel: "Submit new place",
    categories: PLACE_CATEGORIES,
    defaultCategory: "Cafe",
    kind: "place",
  },
};

export function ManageListingsPanel({
  mode,
  role,
  variant = "web",
  onChanged,
}: {
  mode: PortalMode;
  role: UserRole;
  variant?: "web" | "card";
  onChanged?: () => void;
}) {
  const meta = modeMeta[mode];
  const queryClient = useQueryClient();
  const [places, setPlaces] = useState<ApiPlace[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<ApiPlace | null>(null);
  const [form, setForm] = useState<CreatePlaceInput>({
    name: "",
    neighborhood: "Bole",
    category: meta.defaultCategory,
    description: "",
    kind: meta.kind,
    eventDate: "",
    eventPrice: "",
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { places: list } = await apiClient.getMyPlaces();
      setPlaces(
        mode === "admin"
          ? list
          : mode === "organizer"
            ? list.filter((p) => p.kind === "event" || p.category.toLowerCase().includes("event"))
            : mode === "business"
              ? list.filter((p) => p.kind !== "event" && !p.category.toLowerCase().includes("event"))
              : list,
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not load listings");
    } finally {
      setLoading(false);
    }
  }, [mode]);

  useEffect(() => {
    void load();
  }, [load]);

  const resetForm = () => {
    setForm({
      name: "",
      neighborhood: "Bole",
      category: meta.defaultCategory,
      description: "",
      kind: meta.kind,
      eventDate: "",
      eventPrice: "",
    });
    setEditing(null);
    setShowForm(false);
  };

  const startEdit = (p: ApiPlace) => {
    setEditing(p);
    setForm({
      name: p.name,
      neighborhood: p.neighborhood,
      category: p.category,
      description: p.description ?? "",
      kind: p.kind,
      eventDate: p.eventDate ?? "",
      eventPrice: p.eventPrice ?? "",
    });
    setShowForm(true);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error("Name is required");
      return;
    }
    try {
      if (editing) {
        await apiClient.updatePlace(editing.id, form);
        toast.success("Listing updated");
      } else {
        const { place } = await apiClient.createPlace(form);
        toast.success(
          place.status === "pending"
            ? "Submitted for admin review"
            : role === "organizer"
              ? "Event published"
              : "Listing published",
        );
      }
      resetForm();
      await load();
      void queryClient.invalidateQueries({ queryKey: ["places-catalog"] });
      onChanged?.();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Save failed");
    }
  };

  const approve = async (id: string) => {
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
  const isEventForm =
    meta.kind === "event" || form.category.toLowerCase().includes("event");

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-lg font-bold text-[var(--web-brown-dark)]">{meta.listingLabel}</h2>
        <button
          type="button"
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
          className="inline-flex items-center gap-2 rounded-full bg-[var(--web-olive)] px-4 py-2 text-xs font-semibold text-white"
        >
          <Plus className="h-4 w-4" />
          {meta.createLabel}
        </button>
      </div>

      {showForm && (
        <form onSubmit={submit} className={`${card} space-y-3 p-4`}>
          <p className="text-sm font-semibold">{editing ? "Edit listing" : meta.createLabel}</p>
          <input
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            placeholder="Name"
            required
            className="w-full rounded-lg border border-[var(--web-border)] px-3 py-2 text-sm"
          />
          <input
            value={form.neighborhood}
            onChange={(e) => setForm((f) => ({ ...f, neighborhood: e.target.value }))}
            placeholder="Neighborhood"
            required
            className="w-full rounded-lg border border-[var(--web-border)] px-3 py-2 text-sm"
          />
          {mode === "admin" && (
            <select
              value={form.kind ?? "place"}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  kind: e.target.value as "place" | "event",
                  category: e.target.value === "event" ? "Event" : "Restaurant",
                }))
              }
              className="w-full rounded-lg border border-[var(--web-border)] px-3 py-2 text-sm"
            >
              <option value="place">Venue</option>
              <option value="event">Event</option>
            </select>
          )}
          <select
            value={form.category}
            onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
            className="w-full rounded-lg border border-[var(--web-border)] px-3 py-2 text-sm"
          >
            {meta.categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <textarea
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            placeholder="Description"
            rows={3}
            className="w-full rounded-lg border border-[var(--web-border)] px-3 py-2 text-sm"
          />
          {isEventForm && (
            <>
              <input
                value={form.eventDate}
                onChange={(e) => setForm((f) => ({ ...f, eventDate: e.target.value }))}
                placeholder="e.g. Sat · 17:00"
                className="w-full rounded-lg border border-[var(--web-border)] px-3 py-2 text-sm"
              />
              <input
                value={form.eventPrice}
                onChange={(e) => setForm((f) => ({ ...f, eventPrice: e.target.value }))}
                placeholder="e.g. 300 ETB"
                className="w-full rounded-lg border border-[var(--web-border)] px-3 py-2 text-sm"
              />
            </>
          )}
          <div className="flex gap-2">
            <button
              type="submit"
              className="rounded-full bg-[var(--web-brown)] px-4 py-2 text-xs font-semibold text-white"
            >
              {editing ? "Save changes" : "Publish"}
            </button>
            <button
              type="button"
              onClick={resetForm}
              className="rounded-full px-4 py-2 text-xs font-semibold ring-1 ring-[var(--web-border)]"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="text-sm text-[var(--web-muted)]">Loading listings…</p>
      ) : places.length === 0 ? (
        <p className={`${card} p-6 text-center text-sm text-[var(--web-muted)]`}>
          No listings yet. Create your first {mode === "organizer" ? "event" : "place"}.
        </p>
      ) : (
        <ul className="space-y-2">
          {places.map((p) => (
            <li key={p.id} className={`${card} flex flex-wrap items-center justify-between gap-3 p-4`}>
              <div>
                <p className="font-semibold text-[var(--web-brown-dark)]">{p.name}</p>
                <p className="text-xs text-[var(--web-muted)]">
                  {p.neighborhood} · {p.category}
                  {p.status === "pending" && (
                    <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-amber-800">
                      Pending review
                    </span>
                  )}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {mode === "admin" && p.status === "pending" && (
                  <button
                    type="button"
                    onClick={() => void approve(p.id)}
                    className="rounded-full bg-[var(--web-olive)] px-3 py-1 text-xs font-semibold text-white"
                  >
                    Approve
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => startEdit(p)}
                  className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-[var(--web-border)]"
                >
                  <Pencil className="h-3 w-3" /> Edit
                </button>
                {p.status === "active" && (
                  <Link
                    to="/places/$id"
                    params={{ id: p.id }}
                    className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold text-[var(--web-tan)]"
                  >
                    <ExternalLink className="h-3 w-3" /> View
                  </Link>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
