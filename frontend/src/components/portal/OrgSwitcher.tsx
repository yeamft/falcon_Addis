import { Building2 } from "lucide-react";
import type { useOrganizations } from "@/hooks/use-organizations";

/** Which organization the portal is working in; a plain label when there's only one. */
export function OrgSwitcher({ orgs }: { orgs: ReturnType<typeof useOrganizations> }) {
  if (!orgs.active) return null;
  if (orgs.organizations.length === 1) {
    return (
      <span className="inline-flex h-10 items-center gap-2 rounded-xl border border-[var(--pc-border)] bg-white px-3 text-sm font-medium">
        <Building2 className="h-4 w-4 text-[var(--pc-text-3)]" />
        {orgs.active.name}
        <span className="rounded bg-[var(--pc-hover)] px-1.5 py-0.5 text-[11px] capitalize text-[var(--pc-text-2)]">
          {orgs.active.role}
        </span>
      </span>
    );
  }
  return (
    <label className="inline-flex h-10 items-center gap-2 rounded-xl border border-[var(--pc-border)] bg-white px-3 text-sm">
      <Building2 className="h-4 w-4 text-[var(--pc-text-3)]" />
      <span className="sr-only">Organization</span>
      <select
        value={orgs.active.organizationId}
        onChange={(e) => orgs.select(e.target.value)}
        className="bg-transparent font-medium outline-none"
      >
        {orgs.organizations.map((o) => (
          <option key={o.organizationId} value={o.organizationId}>
            {o.name} ({o.role})
          </option>
        ))}
      </select>
    </label>
  );
}
