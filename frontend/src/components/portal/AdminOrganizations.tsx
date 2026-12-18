import { Fragment, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronDown } from "lucide-react";
import { toast } from "sonner";
import { ActionsTd, DataTable, PagedRows, Td, Th, THead, Tr } from "@/components/portal/DataTable";
import { Button } from "@/components/ui/button";
import { apiClient, type AdminOrganization } from "@/lib/api-client";
import { timeAgo } from "@/lib/time-ago";

/** Every tenant on the platform, with its team and a suspend switch. */
export function AdminOrganizations() {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState<string | null>(null);
  const orgs = useQuery({
    queryKey: ["admin-organizations"],
    queryFn: async () => (await apiClient.getAdminOrganizations()).organizations,
  });

  const toggle = useMutation({
    mutationFn: (o: AdminOrganization) =>
      o.suspended ? apiClient.unsuspendOrganization(o.id) : apiClient.suspendOrganization(o.id),
    onSuccess: (res) => {
      toast.success(
        res.organization.suspended
          ? `${res.organization.name} suspended`
          : `${res.organization.name} is active again`,
      );
      void queryClient.invalidateQueries({ queryKey: ["admin-organizations"] });
      void queryClient.invalidateQueries({ queryKey: ["places-catalog"] });
    },
    onError: (err) =>
      toast.error(err instanceof Error ? err.message : "Could not update the organization"),
  });

  if (orgs.isLoading)
    return <p className="px-6 py-8 text-sm text-[var(--pc-text-3)]">Loading organizations…</p>;
  if (orgs.isError)
    return (
      <p className="px-6 py-8 text-sm text-destructive">
        Couldn't load organizations. Is the API running?
      </p>
    );

  return (
    <PagedRows
      items={orgs.data ?? []}
      label="organizations"
      searchPlaceholder="Search organizations"
      matches={(o, q) =>
        [o.name, o.slug, o.neighborhood ?? ""].some((v) => v.toLowerCase().includes(q))
      }
    >
      {(list) => (
        <DataTable>
          <THead>
            <Th>Organization</Th>
            <Th>Type</Th>
            <Th className="text-right">Members</Th>
            <Th className="text-right">Listings</Th>
            <Th className="hidden lg:table-cell">Neighborhood</Th>
            <Th className="hidden md:table-cell">Joined</Th>
            <Th>Status</Th>
            <Th className="text-right">Actions</Th>
          </THead>
          <tbody>
            {list.map((o) => (
              <Fragment key={o.id}>
                <Tr>
                  <Td className="font-semibold">{o.name}</Td>
                  <Td className="whitespace-nowrap">
                    {o.type === "organizer" ? "Event organizer" : "Business"}
                  </Td>
                  <Td className="text-right tabular-nums">{o.members}</Td>
                  <Td className="text-right tabular-nums">{o.listings}</Td>
                  <Td className="hidden lg:table-cell">{o.neighborhood ?? "—"}</Td>
                  <Td className="hidden whitespace-nowrap text-[var(--pc-text-3)] md:table-cell">
                    {timeAgo(o.createdAt)}
                  </Td>
                  <Td>
                    {o.suspended ? (
                      <span className="rounded border border-[#f3c4bd] bg-[#fdecea] px-1.5 text-xs font-medium text-[#c63a28]">
                        Suspended
                      </span>
                    ) : (
                      <span className="text-xs text-[#2f7d62]">Active</span>
                    )}
                  </Td>
                  <ActionsTd>
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-expanded={open === o.id}
                      onClick={() => setOpen(open === o.id ? null : o.id)}
                    >
                      Team{" "}
                      <ChevronDown
                        className={`h-4 w-4 transition ${open === o.id ? "rotate-180" : ""}`}
                      />
                    </Button>
                    <Button
                      variant={o.suspended ? "default" : "outline"}
                      size="sm"
                      disabled={toggle.isPending}
                      onClick={() => {
                        if (
                          o.suspended ||
                          window.confirm(
                            `Suspend ${o.name}? Its listings disappear from the site and its team can't edit until you lift it.`,
                          )
                        )
                          toggle.mutate(o);
                      }}
                    >
                      {o.suspended ? "Lift suspension" : "Suspend"}
                    </Button>
                  </ActionsTd>
                </Tr>
                {open === o.id && (
                  <tr className="bg-[var(--pc-bg)]">
                    <td colSpan={8} className="px-4 py-3">
                      <Members orgId={o.id} />
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </DataTable>
      )}
    </PagedRows>
  );
}

function Members({ orgId }: { orgId: string }) {
  const members = useQuery({
    queryKey: ["org-members", orgId],
    queryFn: async () => (await apiClient.getOrganizationMembers(orgId)).members,
  });
  if (members.isLoading) return <p className="text-sm text-[var(--pc-text-3)]">Loading…</p>;
  return (
    <DataTable className="rounded-lg border border-[var(--pc-border-soft)] bg-[var(--pc-surface)]">
      <THead>
        <Th>Member</Th>
        <Th>Email</Th>
        <Th>Role</Th>
      </THead>
      <tbody>
        {(members.data ?? []).map((m) => (
          <Tr key={m.userId}>
            <Td>{m.name}</Td>
            <Td className="text-[var(--pc-text-3)]">{m.email}</Td>
            <Td className="capitalize text-[var(--pc-text-2)]">{m.role}</Td>
          </Tr>
        ))}
      </tbody>
    </DataTable>
  );
}
