import { useEffect, useState } from "react";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  LogOut,
  MoreHorizontal,
  Search,
  UserCog,
} from "lucide-react";
import { toast } from "sonner";
import { ActionsTd, DataTable, Td, Th, THead, Tr } from "@/components/portal/DataTable";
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
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAppStore } from "@/hooks/use-app-store";
import { PAGE_SIZES } from "@/hooks/use-paged";
import { apiClient, type AdminUser } from "@/lib/api-client";
import { timeAgo } from "@/lib/time-ago";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/types/app";

const ROLES: { value: UserRole; label: string; help: string }[] = [
  { value: "customer", label: "Traveler", help: "Browses, saves places and plans trips." },
  { value: "scout", label: "Scout", help: "Claims verification bounties and earns points." },
  { value: "business", label: "Business", help: "Manages venues for their organization." },
  {
    value: "organizer",
    label: "Event organizer",
    help: "Publishes events for their organization.",
  },
  { value: "admin", label: "Admin", help: "Full access to moderation and every account." },
];
const ROLE_LABEL = Object.fromEntries(ROLES.map((r) => [r.value, r.label])) as Record<
  UserRole,
  string
>;
const ROLE_TONE: Record<UserRole, string> = {
  admin: "border-[#f3c4bd] bg-[#fdecea] text-[#c63a28]",
  business: "border-[#cfe1ff] bg-[#e9f2ff] text-[#1677ff]",
  organizer: "border-[#e0d4f7] bg-[#f3eefc] text-[#7046c2]",
  scout: "border-[#cfe5dc] bg-[#e7f2ee] text-[#2f7d62]",
  customer: "border-[var(--pc-border)] bg-[var(--pc-bg)] text-[var(--pc-text-2)]",
};

const FIELD =
  "h-9 rounded-md border border-[var(--pc-border)] bg-[var(--pc-surface)] px-3 text-sm text-[var(--pc-text)] outline-none focus:border-[#1677ff]";

function useDebounced<T>(value: T, ms: number) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return debounced;
}

/** Every account on the platform: search, filter by role, change roles, end sessions. */
export function AdminUsers() {
  const { user: me } = useAppStore();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [role, setRole] = useState<UserRole | "">("");
  const [pageSize, setPageSize] = useState<number>(PAGE_SIZES[1]);
  // The API pages with cursors: keep the cursor of every page visited, so "Previous" works.
  const [cursors, setCursors] = useState<(string | undefined)[]>([undefined]);
  const [editing, setEditing] = useState<AdminUser | null>(null);
  const [revoking, setRevoking] = useState<AdminUser | null>(null);
  const q = useDebounced(search.trim(), 300);
  const page = cursors.length - 1;

  // A new search, filter or page size starts again from page 1.
  useEffect(() => setCursors([undefined]), [q, role, pageSize]);

  const users = useQuery({
    queryKey: ["admin-users", q, role, pageSize, cursors[page]],
    queryFn: () =>
      apiClient.getAdminUsers({
        q,
        role: role || undefined,
        limit: pageSize,
        cursor: cursors[page],
      }),
    placeholderData: keepPreviousData,
  });

  const revoke = useMutation({
    mutationFn: (u: AdminUser) => apiClient.revokeUserSessions(u.id),
    onSuccess: (_r, u) => toast.success(`${u.name} was signed out everywhere`),
    onError: (err) => toast.error(err instanceof Error ? err.message : "Could not end sessions"),
    onSettled: () => setRevoking(null),
  });

  const rows = users.data?.users ?? [];
  const nextCursor = users.data?.nextCursor ?? null;

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3 border-b border-[var(--pc-border-soft)] px-6 py-4">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--pc-text-3)]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email"
            aria-label="Search users"
            className={cn(FIELD, "w-full pl-9")}
          />
        </div>
        <select
          value={role}
          onChange={(e) => setRole(e.target.value as UserRole | "")}
          aria-label="Filter by role"
          className={FIELD}
        >
          <option value="">All roles</option>
          {ROLES.map((r) => (
            <option key={r.value} value={r.value}>
              {r.label}
            </option>
          ))}
        </select>
        {users.isFetching && <Loader2 className="h-4 w-4 animate-spin text-[var(--pc-text-3)]" />}
      </div>

      {users.isError ? (
        <p className="px-6 py-10 text-center text-sm text-destructive">
          Couldn't load users. {users.error instanceof Error ? users.error.message : ""}
        </p>
      ) : users.isLoading ? (
        <p className="px-6 py-10 text-center text-sm text-[var(--pc-text-3)]">Loading users…</p>
      ) : rows.length === 0 ? (
        <p className="px-6 py-10 text-center text-sm text-[var(--pc-text-3)]">
          No users match{q ? ` “${q}”` : ""}.
        </p>
      ) : (
        <DataTable>
          <THead>
            <Th>User</Th>
            <Th>Role</Th>
            <Th className="hidden lg:table-cell">Neighborhood</Th>
            <Th className="hidden xl:table-cell">Phone</Th>
            <Th className="hidden md:table-cell">Last sign-in</Th>
            <Th className="hidden md:table-cell">Joined</Th>
            <Th className="text-right">
              <span className="sr-only">Actions</span>
            </Th>
          </THead>
          <tbody>
            {rows.map((u) => {
              const self = u.id === me?.id;
              return (
                <Tr key={u.id} className="align-middle">
                  <Td>
                    <div className="flex items-center gap-3">
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[var(--pc-hover)] text-sm font-semibold text-[var(--pc-text-2)]">
                        {u.name.trim().charAt(0).toUpperCase() || "?"}
                      </span>
                      <div className="min-w-0">
                        <div className="truncate font-medium">
                          {u.name}
                          {self && (
                            <span className="ml-1.5 text-xs font-normal text-[var(--pc-text-3)]">
                              (you)
                            </span>
                          )}
                        </div>
                        <div className="truncate text-xs text-[var(--pc-text-3)]">{u.email}</div>
                      </div>
                    </div>
                  </Td>
                  <Td>
                    <span
                      className={cn(
                        "inline-block rounded border px-[7px] text-xs leading-5 whitespace-nowrap",
                        ROLE_TONE[u.role],
                      )}
                    >
                      {ROLE_LABEL[u.role]}
                    </span>
                    {u.role === "scout" && (
                      <span className="ml-2 text-xs text-[var(--pc-text-3)] tabular-nums">
                        {u.scoutPoints} pts
                      </span>
                    )}
                  </Td>
                  <Td className="hidden lg:table-cell">{u.neighborhood ?? "—"}</Td>
                  <Td className="hidden whitespace-nowrap xl:table-cell">{u.phone ?? "—"}</Td>
                  <Td className="hidden whitespace-nowrap text-[var(--pc-text-3)] md:table-cell">
                    {u.lastLoginAt ? timeAgo(u.lastLoginAt) : "Never"}
                  </Td>
                  <Td className="hidden whitespace-nowrap text-[var(--pc-text-3)] md:table-cell">
                    {timeAgo(u.createdAt)}
                  </Td>
                  <ActionsTd>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" aria-label={`Actions for ${u.name}`}>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-52">
                        <DropdownMenuItem disabled={self} onSelect={() => setEditing(u)}>
                          <UserCog className="h-4 w-4" /> Change role…
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          disabled={self}
                          onSelect={() => setRevoking(u)}
                          className="text-[#c63a28] focus:text-[#c63a28]"
                        >
                          <LogOut className="h-4 w-4" /> Sign out everywhere…
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </ActionsTd>
                </Tr>
              );
            })}
          </tbody>
        </DataTable>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--pc-border-soft)] px-6 py-3 text-sm text-[var(--pc-text-2)]">
        <span>
          Page <span className="font-medium tabular-nums">{page + 1}</span>
          {rows.length > 0 && (
            <>
              {" "}
              · {rows.length} user{rows.length === 1 ? "" : "s"}
            </>
          )}
        </span>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2">
            Rows
            <select
              value={pageSize}
              onChange={(e) => setPageSize(Number(e.target.value))}
              className={cn(FIELD, "h-8 px-2")}
            >
              {PAGE_SIZES.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
          <Button
            variant="outline"
            size="sm"
            disabled={page === 0 || users.isFetching}
            onClick={() => setCursors((c) => c.slice(0, -1))}
          >
            <ChevronLeft className="h-4 w-4" /> Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={!nextCursor || users.isFetching}
            onClick={() => nextCursor && setCursors((c) => [...c, nextCursor])}
          >
            Next <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <ChangeRoleDialog
        user={editing}
        onClose={() => setEditing(null)}
        onSaved={() => void queryClient.invalidateQueries({ queryKey: ["admin-users"] })}
      />

      <AlertDialog open={revoking !== null} onOpenChange={(o) => !o && setRevoking(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Sign {revoking?.name} out everywhere?</AlertDialogTitle>
            <AlertDialogDescription>
              Every device they're signed in on is signed out within a few seconds. Their account
              and data stay as they are, and they can sign in again with their password.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                if (revoking) revoke.mutate(revoking);
              }}
              disabled={revoke.isPending}
              className="bg-[#c63a28] text-white hover:bg-[#d9533f]"
            >
              {revoke.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              Sign out everywhere
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function ChangeRoleDialog({
  user,
  onClose,
  onSaved,
}: {
  user: AdminUser | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [role, setRole] = useState<UserRole>("customer");
  useEffect(() => {
    if (user) setRole(user.role);
  }, [user]);

  const save = useMutation({
    mutationFn: () => apiClient.changeUserRole(user!.id, role),
    onSuccess: (res) => {
      toast.success(`${res.user.name} is now ${ROLE_LABEL[res.user.role].toLowerCase()}`);
      onSaved();
      onClose();
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Could not change the role"),
  });

  const unchanged = role === user?.role;

  return (
    <Dialog open={user !== null} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Change role</DialogTitle>
          <DialogDescription>
            {user?.name} · {user?.email}
          </DialogDescription>
        </DialogHeader>
        <fieldset className="space-y-2">
          <legend className="sr-only">Role</legend>
          {ROLES.map((r) => (
            <label
              key={r.value}
              className={cn(
                "flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition-colors",
                role === r.value
                  ? "border-[#1677ff] bg-[#1677ff]/5"
                  : "border-border hover:bg-muted/50",
              )}
            >
              <input
                type="radio"
                name="role"
                value={r.value}
                checked={role === r.value}
                onChange={() => setRole(r.value)}
                className="mt-1 accent-[#1677ff]"
              />
              <span>
                <span className="block text-sm font-medium">{r.label}</span>
                <span className="block text-xs text-muted-foreground">{r.help}</span>
              </span>
            </label>
          ))}
        </fieldset>
        {role === "admin" && !unchanged && (
          <p className="rounded-md border border-[#f0dcb0] bg-[#f8f0de] px-3 py-2 text-xs text-[#7a5418]">
            Admins can approve accounts, suspend organizations and change anyone's role.
          </p>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button disabled={unchanged || save.isPending} onClick={() => save.mutate()}>
            {save.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            Save role
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
