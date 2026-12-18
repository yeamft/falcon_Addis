import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ActionsTd, DataTable, PagedRows, Td, Th, THead, Tr } from "@/components/portal/DataTable";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiClient } from "@/lib/api-client";
import { usePlacesCatalog } from "@/lib/places-catalog";
import { cn } from "@/lib/utils";
import type { BountyTask } from "@/types/app";

type Status = BountyTask["status"];
const STATUS_LABEL: Record<Status, string> = {
  open: "Open",
  claimed: "Claimed",
  submitted: "Awaiting review",
  approved: "Paid",
};
const STATUS_TONE: Record<Status, string> = {
  open: "border-[#cfe1ff] bg-[#e9f2ff] text-[#1677ff]",
  claimed: "border-[#e0d4f7] bg-[#f3eefc] text-[#7046c2]",
  submitted: "border-[#f0dcb0] bg-[#f8f0de] text-[#a97620]",
  approved: "border-[#cfe5dc] bg-[#e7f2ee] text-[#2f7d62]",
};
const FIELD =
  "h-9 rounded-md border border-[var(--pc-border)] bg-[var(--pc-surface)] px-3 text-sm text-[var(--pc-text)] outline-none focus:border-[#1677ff]";

/** Scout bounties: every mission and where it is, plus creating and cancelling them. */
export function AdminBounties({ onChanged }: { onChanged?: () => void }) {
  const queryClient = useQueryClient();
  const { getById } = usePlacesCatalog();
  const [status, setStatus] = useState<Status | "">("");
  const [query, setQuery] = useState("");
  const [creating, setCreating] = useState(false);
  const [cancelling, setCancelling] = useState<BountyTask | null>(null);

  const bounties = useQuery({
    queryKey: ["admin-bounties"],
    queryFn: async () => (await apiClient.getBounties()).bounties,
  });
  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ["admin-bounties"] });
    void queryClient.invalidateQueries({ queryKey: ["bounties"] });
    onChanged?.();
  };
  const cancel = useMutation({
    mutationFn: (b: BountyTask) => apiClient.cancelBounty(b.id),
    onSuccess: (_r, b) => {
      toast.success(`"${b.title}" cancelled`);
      refresh();
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Couldn't cancel"),
    onSettled: () => setCancelling(null),
  });

  const all = bounties.data ?? [];
  const q = query.trim().toLowerCase();
  const rows = all
    .filter((b) => !status || b.status === status)
    .filter(
      (b) =>
        !q ||
        [b.title, b.neighborhood, b.placeId ? (getById(b.placeId)?.name ?? "") : ""].some((v) =>
          v.toLowerCase().includes(q),
        ),
    );
  const onOffer = all.filter((b) => b.status === "open").reduce((t, b) => t + b.reward, 0);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3 border-b border-[var(--pc-border-soft)] px-6 py-4">
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as Status | "")}
          aria-label="Status"
          className={FIELD}
        >
          <option value="">All statuses</option>
          {(Object.keys(STATUS_LABEL) as Status[]).map((s) => (
            <option key={s} value={s}>
              {STATUS_LABEL[s]} ({all.filter((b) => b.status === s).length})
            </option>
          ))}
        </select>
        <div className="relative min-w-48 flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--pc-text-3)]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search bounties"
            aria-label="Search bounties"
            className={cn(FIELD, "w-full pl-9")}
          />
        </div>
        <span className="text-sm text-[var(--pc-text-3)]">
          {onOffer.toLocaleString("en-US")} ETB on offer
        </span>
        <div className="flex-1" />
        <Button onClick={() => setCreating(true)}>
          <Plus className="h-4 w-4" /> New bounty
        </Button>
      </div>

      {bounties.isLoading ? (
        <p className="px-6 py-12 text-center text-sm text-[var(--pc-text-3)]">Loading bounties…</p>
      ) : rows.length === 0 ? (
        <p className="px-6 py-12 text-center text-sm text-[var(--pc-text-3)]">
          {all.length ? "No bounties match." : "No bounties yet."}
        </p>
      ) : (
        <PagedRows items={rows} label="bounties">
          {(page) => (
            <DataTable>
              <THead>
                <Th>Mission</Th>
                <Th>Place</Th>
                <Th className="hidden md:table-cell">Neighborhood</Th>
                <Th className="text-right">Reward</Th>
                <Th>Status</Th>
                <Th className="text-right">
                  <span className="sr-only">Actions</span>
                </Th>
              </THead>
              <tbody>
                {page.map((b) => (
                  <Tr key={b.id} className="align-middle">
                    <Td className="font-medium">{b.title}</Td>
                    <Td>{b.placeId ? (getById(b.placeId)?.name ?? b.placeId) : "—"}</Td>
                    <Td className="hidden md:table-cell">{b.neighborhood}</Td>
                    <Td className="text-right whitespace-nowrap tabular-nums">{b.reward} ETB</Td>
                    <Td>
                      <span
                        className={cn(
                          "inline-block rounded border px-[7px] text-xs leading-5 whitespace-nowrap",
                          STATUS_TONE[b.status],
                        )}
                      >
                        {STATUS_LABEL[b.status]}
                      </span>
                    </Td>
                    <ActionsTd>
                      {(b.status === "open" || b.status === "claimed") && (
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setCancelling(b)}
                          aria-label={`Cancel ${b.title}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </ActionsTd>
                  </Tr>
                ))}
              </tbody>
            </DataTable>
          )}
        </PagedRows>
      )}

      <CreateBountyDialog open={creating} onClose={() => setCreating(false)} onCreated={refresh} />

      <AlertDialog open={cancelling !== null} onOpenChange={(o) => !o && setCancelling(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel "{cancelling?.title}"?</AlertDialogTitle>
            <AlertDialogDescription>
              {cancelling?.status === "claimed"
                ? "A scout is working on it; they'll get a notification that it was cancelled."
                : "Scouts will no longer see it."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep it</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                if (cancelling) cancel.mutate(cancelling);
              }}
              disabled={cancel.isPending}
              className="bg-[#c63a28] text-white hover:bg-[#d9533f]"
            >
              {cancel.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              Cancel bounty
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function CreateBountyDialog({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
}) {
  const { allItems } = usePlacesCatalog();
  const [title, setTitle] = useState("");
  const [placeId, setPlaceId] = useState("");
  const [neighborhood, setNeighborhood] = useState("");
  const [reward, setReward] = useState("50");

  const create = useMutation({
    mutationFn: () =>
      apiClient.createBounty({
        title: title.trim(),
        neighborhood: neighborhood.trim(),
        reward: Number(reward),
        placeId: placeId || undefined,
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
    onError: (err) =>
      toast.error(err instanceof Error ? err.message : "Couldn't create the bounty"),
  });

  const valid =
    title.trim().length >= 3 && neighborhood.trim().length >= 2 && Number.isInteger(Number(reward));
  const places = [...allItems].sort((a, b) => a.name.localeCompare(b.name));

  return (
    <Dialog open={open} onOpenChange={(o) => !o && !create.isPending && onClose()}>
      <DialogContent className="sm:max-w-md">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (valid) create.mutate();
          }}
          className="space-y-4"
        >
          <DialogHeader>
            <DialogTitle>New scout bounty</DialogTitle>
            <DialogDescription>
              A mission scouts can claim, e.g. checking opening hours or photographing an entrance.
              The reward is paid when you approve their submission.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-1.5">
            <Label htmlFor="bounty-title">Mission</Label>
            <Input
              id="bounty-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Confirm Sunday opening hours"
              maxLength={140}
              autoFocus
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="bounty-place">
              Place <span className="font-normal text-muted-foreground">(optional)</span>
            </Label>
            <select
              id="bounty-place"
              value={placeId}
              onChange={(e) => {
                setPlaceId(e.target.value);
                const p = allItems.find((x) => x.id === e.target.value);
                if (p) setNeighborhood(p.neighborhood);
              }}
              className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
            >
              <option value="">No specific place</option>
              {places.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} · {p.neighborhood}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="bounty-area">Neighborhood</Label>
              <Input
                id="bounty-area"
                value={neighborhood}
                onChange={(e) => setNeighborhood(e.target.value)}
                maxLength={60}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="bounty-reward">Reward (ETB)</Label>
              <Input
                id="bounty-reward"
                inputMode="numeric"
                value={reward}
                onChange={(e) => setReward(e.target.value.replace(/\D/g, ""))}
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={create.isPending}>
              Cancel
            </Button>
            <Button type="submit" disabled={!valid || create.isPending}>
              {create.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              Post bounty
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
