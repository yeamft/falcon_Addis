import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { UserPlus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAppStore } from "@/hooks/use-app-store";
import { atLeast } from "@/hooks/use-organizations";
import { apiClient, type ApiMembership, type MemberRole } from "@/lib/api-client";

const ROLE_INFO: Record<MemberRole, string> = {
  owner: "Everything, including other owners",
  admin: "Manage the team and all listings",
  editor: "Edit listings, prices and live status",
  viewer: "See listings and stats only",
};
const ROLES: MemberRole[] = ["owner", "admin", "editor", "viewer"];

/** The organization's team: who has access and with which role. */
export function TeamManager({ org }: { org: ApiMembership }) {
  const { user } = useAppStore();
  const queryClient = useQueryClient();
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<MemberRole>("editor");
  const canManage = atLeast(org.role, "admin");
  const isOwner = org.role === "owner";
  const key = ["org-members", org.organizationId];

  const members = useQuery({
    queryKey: key,
    queryFn: async () => (await apiClient.getOrganizationMembers(org.organizationId)).members,
  });

  const onError = (err: unknown) =>
    toast.error(err instanceof Error ? err.message : "Something went wrong");
  const add = useMutation({
    mutationFn: () => apiClient.addOrganizationMember(org.organizationId, email.trim(), role),
    onSuccess: (res) => {
      queryClient.setQueryData(key, res.members);
      toast.success(`${email.trim()} added as ${role}`);
      setEmail("");
    },
    onError,
  });
  const change = useMutation({
    mutationFn: ({ userId, next }: { userId: string; next: MemberRole }) =>
      apiClient.changeMemberRole(org.organizationId, userId, next),
    onSuccess: (res) => {
      queryClient.setQueryData(key, res.members);
      toast.success("Role updated");
    },
    onError,
  });
  const remove = useMutation({
    mutationFn: (userId: string) => apiClient.removeMember(org.organizationId, userId),
    onSuccess: (_res, userId) => {
      void queryClient.invalidateQueries({ queryKey: key });
      if (userId === user?.id)
        void queryClient.invalidateQueries({ queryKey: ["my-organizations"] });
      toast.success(userId === user?.id ? "You left the organization" : "Member removed");
    },
    onError,
  });

  // Only owners may hand out or take away the owner role.
  const assignable = ROLES.filter((r) => r !== "owner" || isOwner);

  return (
    <div className="space-y-5">
      {canManage && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (email.trim()) add.mutate();
          }}
          className="grid gap-3 rounded-xl border p-4 sm:grid-cols-[minmax(0,1fr)_10rem_auto] sm:items-end"
        >
          <div>
            <Label htmlFor="team-email">Add someone by email</Label>
            <Input
              id="team-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="colleague@example.com"
              className="mt-1"
            />
          </div>
          <div>
            <Label htmlFor="team-role">Role</Label>
            <select
              id="team-role"
              value={role}
              onChange={(e) => setRole(e.target.value as MemberRole)}
              className="mt-1 h-10 w-full rounded-lg border border-input bg-background px-3 text-sm capitalize"
            >
              {assignable.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
          <Button type="submit" disabled={!email.trim() || add.isPending}>
            <UserPlus className="h-4 w-4" /> Add
          </Button>
          <p className="text-xs text-muted-foreground sm:col-span-3">
            They need an account first. {ROLE_INFO[role]}.
          </p>
        </form>
      )}

      {members.isLoading ? (
        <p className="text-sm text-muted-foreground">Loading team…</p>
      ) : members.isError ? (
        <p className="text-sm text-destructive">Couldn't load the team. Is the API running?</p>
      ) : (
        <ul className="divide-y rounded-xl border">
          {(members.data ?? []).map((m) => {
            const me = m.userId === user?.id;
            const canEditThis = canManage && !me && (m.role !== "owner" || isOwner);
            return (
              <li key={m.userId} className="flex flex-wrap items-center gap-3 px-4 py-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                  {m.name.slice(0, 1).toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-medium">
                    {m.name}
                    {me && <span className="ml-1.5 text-xs text-muted-foreground">(you)</span>}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">{m.email}</p>
                </div>
                {canEditThis ? (
                  <select
                    value={m.role}
                    onChange={(e) =>
                      change.mutate({ userId: m.userId, next: e.target.value as MemberRole })
                    }
                    aria-label={`Role for ${m.name}`}
                    className="h-9 rounded-lg border border-input bg-background px-2 text-sm capitalize"
                  >
                    {assignable.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                ) : (
                  <span
                    className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium capitalize"
                    title={ROLE_INFO[m.role]}
                  >
                    {m.role}
                  </span>
                )}
                {(canEditThis || me) && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      const msg = me
                        ? `Leave ${org.name}? You'll lose access to its listings.`
                        : `Remove ${m.name} from ${org.name}?`;
                      if (window.confirm(msg)) remove.mutate(m.userId);
                    }}
                  >
                    {me ? "Leave" : "Remove"}
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <dl className="grid gap-2 text-xs text-muted-foreground sm:grid-cols-2">
        {ROLES.map((r) => (
          <div key={r}>
            <dt className="inline font-semibold capitalize text-foreground">{r}: </dt>
            <dd className="inline">{ROLE_INFO[r]}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
