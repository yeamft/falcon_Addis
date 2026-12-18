import { useCallback, useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ExternalLink, Pencil, Plus } from "lucide-react";
import { toast } from "sonner";
import {
  ActionsTd,
  DataTable,
  TablePagination,
  Td,
  Th,
  THead,
  Tr,
} from "@/components/portal/DataTable";
import { EventEditorView } from "@/components/portal/EventEditorView";
import { ListingFormDialog } from "@/components/portal/ListingFormDialog";
import { usePaged } from "@/hooks/use-paged";
import { apiClient, type ApiPlace } from "@/lib/api-client";
import { webCard } from "@/components/web/layout";
import type { UserRole } from "@/types/app";
import { EVENT_CATEGORIES, PLACE_CATEGORIES } from "@/lib/categories";

type PortalMode = "admin" | "business" | "organizer" | "scout";

const modeMeta: Record<
  PortalMode,
  {
    listingLabel: string;
    createLabel: string;
    categories: readonly string[];
    defaultCategory: string;
    kind?: "place" | "event";
  }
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
  // null: closed; "new": creating; a place: editing it.
  // Organizers get the event editor in place of the list; other modes use the dialog.
  const [formTarget, setFormTarget] = useState<ApiPlace | "new" | null>(null);

  const paged = usePaged(places);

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
              ? list.filter(
                  (p) => p.kind !== "event" && !p.category.toLowerCase().includes("event"),
                )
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

  const onSaved = () => {
    void load();
    void queryClient.invalidateQueries({ queryKey: ["places-catalog"] });
    onChanged?.();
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

  if (mode === "organizer" && formTarget !== null) {
    return (
      <EventEditorView target={formTarget} onBack={() => setFormTarget(null)} onSaved={onSaved} />
    );
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-lg font-bold text-[var(--web-brown-dark)]">
          {meta.listingLabel}
        </h2>
        <button
          type="button"
          onClick={() => setFormTarget("new")}
          className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground"
        >
          <Plus className="h-4 w-4" />
          {meta.createLabel}
        </button>
      </div>

      {mode !== "organizer" && (
        <ListingFormDialog
          open={formTarget !== null}
          onClose={() => setFormTarget(null)}
          place={formTarget === "new" ? null : formTarget}
          mode={mode}
          onSaved={onSaved}
        />
      )}

      {loading ? (
        <p className="text-sm text-[var(--web-muted)]">Loading listings…</p>
      ) : places.length === 0 ? (
        <p className={`${card} p-6 text-center text-sm text-[var(--web-muted)]`}>
          No listings yet. Create your first {mode === "organizer" ? "event" : "place"}.
        </p>
      ) : (
        <div>
          <DataTable className="rounded-xl border border-[var(--web-border)]">
            <THead>
              <Th>Name</Th>
              <Th>Neighborhood</Th>
              <Th className="hidden sm:table-cell">Category</Th>
              <Th>Status</Th>
              <Th className="text-right">Actions</Th>
            </THead>
            <tbody>
              {paged.pageItems.map((p) => (
                <Tr key={p.id}>
                  <Td className="font-semibold text-[var(--web-brown-dark)]">{p.name}</Td>
                  <Td className="text-[var(--web-muted)]">{p.neighborhood}</Td>
                  <Td className="hidden text-[var(--web-muted)] sm:table-cell">{p.category}</Td>
                  <Td>
                    {p.status === "pending" ? (
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs whitespace-nowrap text-amber-800 dark:bg-amber-950/50 dark:text-amber-200">
                        Pending review
                      </span>
                    ) : (
                      <span className="text-xs capitalize text-[var(--web-muted)]">{p.status}</span>
                    )}
                  </Td>
                  <ActionsTd>
                    {mode === "admin" && p.status === "pending" && (
                      <button
                        type="button"
                        onClick={() => void approve(p.id)}
                        className="rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground"
                      >
                        Approve
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setFormTarget(p)}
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
                  </ActionsTd>
                </Tr>
              ))}
            </tbody>
          </DataTable>
          <TablePagination paged={paged} label="listings" />
        </div>
      )}
    </section>
  );
}
