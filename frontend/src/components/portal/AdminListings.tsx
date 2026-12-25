import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import {
  Archive,
  ArchiveRestore,
  BadgeCheck,
  CheckCircle2,
  ExternalLink,
  EyeOff,
  Loader2,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  Trash2,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { ActionsTd, DataTable, PagedRows, Td, Th, THead, Tr } from "@/components/portal/DataTable";
import { EventEditorView } from "@/components/portal/EventEditorView";
import { ListingFormDialog } from "@/components/portal/ListingFormDialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { apiClient, type ApiPlace, type ApiPlaceStatus } from "@/lib/api-client";
import { EVENT_CATEGORIES, PLACE_CATEGORIES } from "@/lib/categories";
import { timeAgo } from "@/lib/time-ago";
import { cn } from "@/lib/utils";
import { LazyImage } from "@/components/ui/lazy-image";

type Kind = "place" | "event";
type StatusTab = "all" | ApiPlaceStatus;
type When = "upcoming" | "past" | "all";

const STATUS_LABEL: Record<ApiPlaceStatus, string> = {
  active: "Live",
  pending: "Pending review",
  archived: "Archived",
};
const STATUS_TONE: Record<ApiPlaceStatus, string> = {
  active: "border-[#cfe5dc] bg-[#e7f2ee] text-[#2f7d62]",
  pending: "border-[#f0dcb0] bg-[#f8f0de] text-[#a97620]",
  archived: "border-[var(--pc-border)] bg-[var(--pc-bg)] text-[var(--pc-text-3)]",
};
const FIELD =
  "h-9 rounded-md border border-[var(--pc-border)] bg-[var(--pc-surface)] px-3 text-sm text-[var(--pc-text)] outline-none focus:border-[#1677ff]";

const isEvent = (p: ApiPlace) => p.kind === "event" || p.category.toLowerCase().includes("event");

/** "Sat 21 Dec 2026, 17:00" in Addis Ababa time. */
function formatEventDate(p: ApiPlace) {
  if (!p.startsAt) return p.eventDate ?? "—";
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Addis_Ababa",
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(p.startsAt));
}

/** Every venue or every event on the platform, with full admin controls. */
export function AdminListings({ kind, onChanged }: { kind: Kind; onChanged?: () => void }) {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<StatusTab>("all");
  const [when, setWhen] = useState<When>("upcoming");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  // Venues edit in a dialog; events replace the list with the event editor.
  const [editing, setEditing] = useState<ApiPlace | "new" | null>(null);
  const edit = (target: ApiPlace | "new") => setEditing(target);
  const [rejecting, setRejecting] = useState<ApiPlace | null>(null);
  const [deleting, setDeleting] = useState<ApiPlace | null>(null);
  const [verifying, setVerifying] = useState<ApiPlace | null>(null);
  const [verifyBusy, setVerifyBusy] = useState(false);
  const verify = async (place: ApiPlace, phoneConfirmed: boolean) => {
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
    queryFn: async () => (await apiClient.getMyPlaces()).places,
  });
  const orgs = useQuery({
    queryKey: ["admin-organizations"],
    queryFn: async () => (await apiClient.getAdminOrganizations()).organizations,
  });
  const orgName = new Map((orgs.data ?? []).map((o) => [o.id, o.name]));
  // Organizers first for events, businesses first for venues; any organization is allowed.
  const preferred = kind === "event" ? "organizer" : "business";
  const orgOptions = [...(orgs.data ?? [])]
    .sort(
      (a, b) =>
        Number(b.type === preferred) - Number(a.type === preferred) || a.name.localeCompare(b.name),
    )
    .map((o) => ({ id: o.id, name: o.type === "organizer" ? `${o.name} (organizer)` : o.name }));

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ["admin-all-places"] });
    void queryClient.invalidateQueries({ queryKey: ["places-catalog"] });
    onChanged?.();
  };

  const act = useMutation({
    mutationFn: async ({
      action,
      place,
      note,
    }: {
      action: string;
      place: ApiPlace;
      note?: string;
    }) => {
      if (action === "approve") return apiClient.approvePlace(place.id);
      if (action === "reject") return apiClient.rejectPlace(place.id, note);
      if (action === "archive") return apiClient.updatePlace(place.id, { status: "archived" });
      if (action === "restore") return apiClient.updatePlace(place.id, { status: "active" });
      if (action === "delete") return apiClient.deletePlace(place.id);
      throw new Error("Unknown action");
    },
    onSuccess: (_r, { action, place }) => {
      const done: Record<string, string> = {
        approve: "is live",
        reject: "was rejected",
        archive: "is archived and hidden",
        restore: "is live again",
        delete: "was deleted",
      };
      toast.success(`${place.name} ${done[action]}`);
      refresh();
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Something went wrong"),
    onSettled: (_r, _e, { action }) => {
      if (action === "reject") setRejecting(null);
      if (action === "delete") setDeleting(null);
    },
  });

  const all = (places.data ?? []).filter((p) => (kind === "event" ? isEvent(p) : !isEvent(p)));
  const now = Date.now();
  const inWhen = (p: ApiPlace) => {
    if (kind !== "event" || when === "all") return true;
    const end = p.endsAt ?? p.startsAt;
    // Events without a date stay under "Upcoming" until someone dates them.
    if (!end) return when === "upcoming";
    return when === "upcoming" ? new Date(end).getTime() >= now : new Date(end).getTime() < now;
  };
  const scoped = all.filter(inWhen);
  const counts: Record<StatusTab, number> = {
    all: scoped.length,
    active: scoped.filter((p) => p.status === "active").length,
    pending: scoped.filter((p) => p.status === "pending").length,
    archived: scoped.filter((p) => p.status === "archived").length,
  };
  const q = query.trim().toLowerCase();
  const rows = scoped
    .filter((p) => tab === "all" || p.status === tab)
    .filter((p) => !category || p.category === category)
    .filter(
      (p) =>
        !q ||
        [
          p.name,
          p.neighborhood,
          p.category,
          p.venueName ?? "",
          orgName.get(p.organizationId ?? "") ?? "",
        ].some((v) => v.toLowerCase().includes(q)),
    )
    .sort((a, b) =>
      kind === "event" && a.startsAt && b.startsAt
        ? (when === "past" ? -1 : 1) *
          (new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime())
        : (b.updatedAt ?? b.createdAt ?? "").localeCompare(a.updatedAt ?? a.createdAt ?? ""),
    );

  const noun = kind === "event" ? "event" : "venue";
  const categories = kind === "event" ? EVENT_CATEGORIES : PLACE_CATEGORIES;
  const busyFor = (p: ApiPlace) => act.isPending && act.variables?.place.id === p.id;

  if (kind === "event" && editing !== null) {
    return (
      // The events section is a card without padding; the editor brings its own.
      <div className="px-4 py-6 sm:px-6 sm:py-8">
        <EventEditorView
          target={editing}
          admin
          organizations={orgOptions}
          onBack={() => setEditing(null)}
          onSaved={refresh}
        />
      </div>
    );
  }

  return (
    <div>
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3 border-b border-[var(--pc-border-soft)] px-6 py-4">
        <div
          role="tablist"
          aria-label="Status"
          className="flex flex-wrap gap-1 rounded-md bg-[var(--pc-hover)] p-1"
        >
          {(["all", "active", "pending", "archived"] as const).map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={cn(
                "rounded px-3 py-1 text-sm transition-colors",
                tab === t
                  ? "bg-[var(--pc-surface)] font-medium text-[var(--pc-text)] shadow-sm"
                  : "text-[var(--pc-text-2)] hover:text-[var(--pc-text)]",
              )}
            >
              {t === "all" ? "All" : STATUS_LABEL[t]}
              <span className="ml-1.5 text-xs text-[var(--pc-text-3)] tabular-nums">
                {counts[t]}
              </span>
            </button>
          ))}
        </div>
        {kind === "event" && (
          <select
            value={when}
            onChange={(e) => setWhen(e.target.value as When)}
            aria-label="When"
            className={FIELD}
          >
            <option value="upcoming">Upcoming</option>
            <option value="past">Past</option>
            <option value="all">Any date</option>
          </select>
        )}
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-label="Category"
          className={FIELD}
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <div className="relative min-w-48 flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--pc-text-3)]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${noun}s`}
            aria-label={`Search ${noun}s`}
            className={cn(FIELD, "w-full pl-9")}
          />
        </div>
        <div className="flex-1" />
        <Button onClick={() => edit("new")}>
          <Plus className="h-4 w-4" /> {kind === "event" ? "Create event" : "Add venue"}
        </Button>
      </div>

      {places.isLoading ? (
        <p className="flex items-center justify-center gap-2 px-6 py-12 text-sm text-[var(--pc-text-3)]">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading {noun}s…
        </p>
      ) : places.isError ? (
        <p className="px-6 py-12 text-center text-sm text-destructive">
          Couldn't load {noun}s. Is the API running?
        </p>
      ) : rows.length === 0 ? (
        <p className="px-6 py-12 text-center text-sm text-[var(--pc-text-3)]">
          {all.length === 0 ? `No ${noun}s yet.` : `No ${noun}s match these filters.`}
        </p>
      ) : (
        <PagedRows items={rows} label={`${noun}s`}>
          {(page) => (
            <DataTable>
              <THead>
                <Th>{kind === "event" ? "Event" : "Venue"}</Th>
                {kind === "event" ? <Th>Date</Th> : <Th>Category</Th>}
                <Th className="hidden lg:table-cell">
                  {kind === "event" ? "Organizer" : "Organization"}
                </Th>
                {kind === "event" ? (
                  <Th className="hidden md:table-cell">Tickets</Th>
                ) : (
                  <Th className="hidden md:table-cell text-right">Rating</Th>
                )}
                <Th>Status</Th>
                <Th className="hidden xl:table-cell">Updated</Th>
                <Th className="text-right">
                  <span className="sr-only">Actions</span>
                </Th>
              </THead>
              <tbody>
                {page.map((p) => (
                  <Tr key={p.id} className="align-middle">
                    <Td>
                      <div className="flex items-center gap-3">
                        {p.images?.[0] ? (
                          <LazyImage
                            src={p.images[0]}
                            alt=""
                            className="h-10 w-14 shrink-0 rounded-md object-cover"
                          />
                        ) : (
                          <span className="grid h-10 w-14 shrink-0 place-items-center rounded-md bg-[var(--pc-hover)] text-xs text-[var(--pc-text-3)]">
                            No image
                          </span>
                        )}
                        <div className="min-w-0">
                          <div className="truncate font-medium">{p.name}</div>
                          <div className="truncate text-xs text-[var(--pc-text-3)]">
                            {kind === "event"
                              ? [p.venueName, p.neighborhood].filter(Boolean).join(" · ")
                              : p.neighborhood}
                          </div>
                        </div>
                      </div>
                    </Td>
                    {kind === "event" ? (
                      <Td className="whitespace-nowrap">{formatEventDate(p)}</Td>
                    ) : (
                      <Td className="whitespace-nowrap">{p.category}</Td>
                    )}
                    <Td className="hidden lg:table-cell">
                      {p.organizationId ? (
                        (orgName.get(p.organizationId) ?? "—")
                      ) : (
                        <span className="text-[var(--pc-text-3)]">Platform</span>
                      )}
                    </Td>
                    {kind === "event" ? (
                      <Td className="hidden whitespace-nowrap md:table-cell">
                        {p.eventPrice ?? "—"}
                      </Td>
                    ) : (
                      <Td className="hidden text-right tabular-nums md:table-cell">
                        {p.reviewCount ? (
                          <>
                            {p.rating?.toFixed(1)}{" "}
                            <span className="text-xs text-[var(--pc-text-3)]">
                              ({p.reviewCount})
                            </span>
                          </>
                        ) : (
                          <span className="text-[var(--pc-text-3)]">—</span>
                        )}
                      </Td>
                    )}
                    <Td>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={cn(
                            "inline-block rounded border px-[7px] text-xs leading-5 whitespace-nowrap",
                            STATUS_TONE[p.status ?? "active"],
                          )}
                        >
                          {STATUS_LABEL[p.status ?? "active"]}
                        </span>
                        {p.visibility === "unlisted" && (
                          <span
                            title="Only people with the link can see it"
                            className="text-[var(--pc-text-3)]"
                          >
                            <EyeOff className="h-3.5 w-3.5" aria-label="Unlisted" />
                          </span>
                        )}
                        {kind === "place" && p.lastVerifiedAt && (
                          <span
                            title={`Verified ${timeAgo(p.lastVerifiedAt)}${p.phoneVerifiedAt ? ", phone confirmed" : ""}`}
                            className="text-[#2f7d62]"
                          >
                            <BadgeCheck className="h-3.5 w-3.5" aria-label="Verified" />
                          </span>
                        )}
                      </div>
                    </Td>
                    <Td className="hidden whitespace-nowrap text-[var(--pc-text-3)] xl:table-cell">
                      {p.updatedAt ? timeAgo(p.updatedAt) : "—"}
                    </Td>
                    <ActionsTd>
                      {p.status === "pending" && (
                        <Button
                          size="sm"
                          disabled={busyFor(p)}
                          onClick={() => act.mutate({ action: "approve", place: p })}
                        >
                          {busyFor(p) && act.variables?.action === "approve" ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <CheckCircle2 className="h-4 w-4" />
                          )}
                          Approve
                        </Button>
                      )}
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" aria-label={`Actions for ${p.name}`}>
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48">
                          <DropdownMenuItem onSelect={() => edit(p)}>
                            <Pencil className="h-4 w-4" /> Edit
                          </DropdownMenuItem>
                          {kind === "place" && (
                            <DropdownMenuItem onSelect={() => setVerifying(p)}>
                              <BadgeCheck className="h-4 w-4" /> Mark as verified…
                            </DropdownMenuItem>
                          )}
                          {p.status !== "archived" && (
                            <DropdownMenuItem asChild>
                              <Link to="/places/$id" params={{ id: p.id }} target="_blank">
                                <ExternalLink className="h-4 w-4" /> Open page
                              </Link>
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuSeparator />
                          {p.status === "pending" && (
                            <DropdownMenuItem onSelect={() => setRejecting(p)}>
                              <XCircle className="h-4 w-4" /> Reject…
                            </DropdownMenuItem>
                          )}
                          {p.status === "active" && (
                            <DropdownMenuItem
                              onSelect={() => act.mutate({ action: "archive", place: p })}
                            >
                              <Archive className="h-4 w-4" /> Archive
                            </DropdownMenuItem>
                          )}
                          {p.status === "archived" && (
                            <DropdownMenuItem
                              onSelect={() => act.mutate({ action: "restore", place: p })}
                            >
                              <ArchiveRestore className="h-4 w-4" /> Restore
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem
                            onSelect={() => setDeleting(p)}
                            className="text-[#c63a28] focus:text-[#c63a28]"
                          >
                            <Trash2 className="h-4 w-4" /> Delete…
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </ActionsTd>
                  </Tr>
                ))}
              </tbody>
            </DataTable>
          )}
        </PagedRows>
      )}

      {kind === "place" && (
        <ListingFormDialog
          open={editing !== null}
          onClose={() => setEditing(null)}
          place={editing === "new" ? null : editing}
          mode="admin"
          kind="place"
          organizations={orgOptions}
          onSaved={refresh}
        />
      )}

      <VerifyDialog
        place={verifying}
        busy={verifyBusy}
        onClose={() => setVerifying(null)}
        onVerify={(phoneConfirmed) => verifying && void verify(verifying, phoneConfirmed)}
      />

      <RejectDialog
        place={rejecting}
        busy={act.isPending}
        onClose={() => setRejecting(null)}
        onReject={(note) => rejecting && act.mutate({ action: "reject", place: rejecting, note })}
      />

      <AlertDialog open={deleting !== null} onOpenChange={(o) => !o && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {deleting?.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              This removes the {noun} for good, with its prices
              {kind === "event" ? ", tickets" : ""} and reports. To hide it but keep everything,
              archive it instead.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                if (deleting) act.mutate({ action: "delete", place: deleting });
              }}
              disabled={act.isPending}
              className="bg-[#c63a28] text-white hover:bg-[#d9533f]"
            >
              {act.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              Delete for good
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

/** Records a check of a venue's details; optionally that its phone number was confirmed. */
function VerifyDialog({
  place,
  busy,
  onClose,
  onVerify,
}: {
  place: ApiPlace | null;
  busy: boolean;
  onClose: () => void;
  onVerify: (phoneConfirmed: boolean) => void;
}) {
  const [phoneConfirmed, setPhoneConfirmed] = useState(false);
  return (
    <Dialog
      open={place !== null}
      onOpenChange={(o) => {
        if (!o && !busy) {
          setPhoneConfirmed(false);
          onClose();
        }
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Mark {place?.name} as verified?</DialogTitle>
          <DialogDescription>
            Visitors see "Checked by our team" with today's date. Do this after checking the name,
            location, prices and visitor info in person or by phone.
          </DialogDescription>
        </DialogHeader>
        {place?.phone ? (
          <label className="flex items-start gap-3 rounded-lg border p-3 text-sm">
            <input
              type="checkbox"
              checked={phoneConfirmed}
              onChange={(e) => setPhoneConfirmed(e.target.checked)}
              className="mt-0.5 h-4 w-4"
            />
            <span>
              I called <span className="font-medium">{place.phone}</span> and it reached this place
            </span>
          </label>
        ) : (
          <p className="text-sm text-muted-foreground">
            This listing has no phone number to confirm.
          </p>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button
            onClick={() => {
              onVerify(phoneConfirmed);
              setPhoneConfirmed(false);
            }}
            disabled={busy}
          >
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            Mark as verified
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function RejectDialog({
  place,
  busy,
  onClose,
  onReject,
}: {
  place: ApiPlace | null;
  busy: boolean;
  onClose: () => void;
  onReject: (note: string) => void;
}) {
  const [note, setNote] = useState("");
  return (
    <Dialog
      open={place !== null}
      onOpenChange={(o) => {
        if (!o && !busy) {
          setNote("");
          onClose();
        }
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Reject {place?.name}?</DialogTitle>
          <DialogDescription>
            It won't be published. Whoever submitted it gets a notification with your reason.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-1.5">
          <Label htmlFor="reject-listing-note">
            Reason <span className="font-normal text-muted-foreground">(optional)</span>
          </Label>
          <Textarea
            id="reject-listing-note"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
            maxLength={500}
            placeholder="e.g. This place is already listed as Tomoca Coffee."
          />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button
            onClick={() => {
              onReject(note.trim());
              setNote("");
            }}
            disabled={busy}
            className="bg-[#c63a28] text-white hover:bg-[#d9533f]"
          >
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            Reject listing
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
