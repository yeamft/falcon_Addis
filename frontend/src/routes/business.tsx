import { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BarChart3,
  Banknote,
  CheckCircle2,
  Eye,
  Gauge,
  Globe,
  type LucideIcon,
  Navigation,
  RadioTower,
  Settings,
  Store,
  Users,
  Wifi,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { AccountPanel } from "@/components/portal/AccountPanel";
import { ManageListingsPanel } from "@/components/portal/ManageListingsPanel";
import { OrgSwitcher } from "@/components/portal/OrgSwitcher";
import {
  PortalAccessGate,
  PortalDashboardShell,
  type PortalNavItem,
} from "@/components/portal/PortalDashboardShell";
import { PriceManager } from "@/components/portal/PriceManager";
import { TeamManager } from "@/components/portal/TeamManager";
import { Switch } from "@/components/ui/switch";
import { useAppStore } from "@/hooks/use-app-store";
import { useHashSection } from "@/hooks/use-hash-section";
import { useOrganizations } from "@/hooks/use-organizations";
import { apiClient } from "@/lib/api-client";
import { BRAND } from "@/lib/brand";
import type { BusinessListing } from "@/types/app";

export const Route = createFileRoute("/business")({
  component: BusinessPage,
  head: () => ({ meta: [{ title: `Business — ${BRAND}` }] }),
});

const SECTIONS = ["#overview", "#live-status", "#venues", "#prices", "#team", "#account"] as const;
const card = "rounded-2xl border border-[var(--pc-border)] bg-white";
const isVenue = (p: { kind?: string; category: string }) =>
  p.kind !== "event" && !p.category.toLowerCase().includes("event");

function BusinessPage() {
  const { user, signOut, businessListings, updateBusinessListing, syncFromApi } = useAppStore();
  const queryClient = useQueryClient();
  const [activeSection, setActiveSection] = useHashSection(SECTIONS);
  const isBusiness = user?.role === "business";
  const orgs = useOrganizations();
  const orgId = orgs.active?.organizationId;

  const venuesQuery = useQuery({
    queryKey: ["my-venues", user?.id],
    queryFn: async () => (await apiClient.getMyPlaces()).places.filter(isVenue),
    enabled: isBusiness,
  });
  // Venues of the organization being worked on (all of them for single-org accounts).
  const venues = useMemo(
    () =>
      (venuesQuery.data ?? []).filter(
        (v) => !orgId || !v.organizationId || v.organizationId === orgId,
      ),
    [venuesQuery.data, orgId],
  );
  const listings = useMemo(
    () => businessListings.filter((l) => !orgId || !l.organizationId || l.organizationId === orgId),
    [businessListings, orgId],
  );

  const [venueId, setVenueId] = useState<string | null>(null);
  const listing: BusinessListing | undefined =
    listings.find((l) => l.placeId === venueId) ?? listings[0];
  const venue = venues.find((v) => v.id === listing?.placeId);
  useEffect(() => {
    if (listing && listing.placeId !== venueId) setVenueId(listing.placeId);
  }, [listing, venueId]);

  if (!isBusiness) {
    return (
      <PortalAccessGate
        brand="Business"
        title="Business dashboard"
        description="Manage your venues, prices, live status and team."
        loginTo="/login"
        loginLabel="Sign in"
        icon={Store}
      />
    );
  }

  const totals = listings.reduce(
    (acc, l) => ({
      views: acc.views + l.views,
      navigations: acc.navigations + l.navigations,
      checkIns: acc.checkIns + l.checkIns,
    }),
    { views: 0, navigations: 0, checkIns: 0 },
  );
  const conversion = totals.views > 0 ? Math.round((totals.navigations / totals.views) * 100) : 0;
  const pendingVenues = venues.filter((v) => v.status === "pending").length;
  const unpricedVenues = venues.filter((v) => !(v.prices?.length ?? 0)).length;

  const navItems: PortalNavItem[] = [
    { label: "Overview", href: "#overview", icon: BarChart3 },
    { label: "Live status", href: "#live-status", icon: RadioTower },
    { label: "Venues", href: "#venues", icon: Store, badge: pendingVenues },
    { label: "Prices", href: "#prices", icon: Banknote, badge: unpricedVenues },
    { label: "Team", href: "#team", icon: Users },
    { label: "Account", href: "#account", icon: Settings },
  ];
  const current = navItems.find((n) => n.href === activeSection) ?? navItems[0];

  const handleSignOut = () => {
    signOut();
    toast.success("Signed out");
  };

  const refreshVenues = () => {
    void queryClient.invalidateQueries({ queryKey: ["my-venues"] });
    void queryClient.invalidateQueries({ queryKey: ["places-catalog"] });
    void syncFromApi();
  };

  const venuePicker =
    listings.length > 1 ? (
      <select
        value={listing?.placeId}
        onChange={(e) => setVenueId(e.target.value)}
        aria-label="Venue"
        className="h-10 rounded-xl border border-[var(--pc-border)] bg-white px-3 text-sm font-medium"
      >
        {listings.map((l) => (
          <option key={l.placeId} value={l.placeId}>
            {venues.find((v) => v.id === l.placeId)?.name ?? l.placeId}
          </option>
        ))}
      </select>
    ) : null;

  const overview = (
    <div className="space-y-6">
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Profile views" value={totals.views} icon={Eye} />
        <Stat label="Directions started" value={totals.navigations} icon={Navigation} />
        <Stat label="Check-ins" value={totals.checkIns} icon={CheckCircle2} />
        <Stat label="Views → directions" value={`${conversion}%`} icon={Gauge} />
      </section>

      <section className={`${card} p-5`}>
        <h2 className="text-base font-semibold">To do</h2>
        <ul className="mt-3 divide-y divide-[var(--pc-border-soft)]">
          <TodoRow
            done={venues.length > 0}
            title={
              venues.length > 0
                ? `${venues.length} venue${venues.length === 1 ? "" : "s"} listed`
                : "Add your first venue"
            }
            onClick={() => setActiveSection("#venues")}
          />
          <TodoRow
            done={venues.length > 0 && unpricedVenues === 0}
            title={
              unpricedVenues > 0
                ? `${unpricedVenues} venue${unpricedVenues === 1 ? " has" : "s have"} no prices yet`
                : "Every venue has prices"
            }
            detail="Listings with prices show up in budget searches and trip plans."
            onClick={() => setActiveSection("#prices")}
          />
          <TodoRow
            done={pendingVenues === 0}
            title={
              pendingVenues > 0
                ? `${pendingVenues} venue${pendingVenues === 1 ? "" : "s"} waiting for review`
                : "Nothing waiting for review"
            }
            onClick={() => setActiveSection("#venues")}
          />
          <TodoRow
            done={!!listing}
            title={
              listing
                ? `Live status: ${listing.isOpen ? "open" : "closed"}, ${listing.crowd}`
                : "Set your live status"
            }
            detail="Update it when things change so visitors aren't surprised."
            onClick={() => setActiveSection("#live-status")}
          />
        </ul>
      </section>

      {listings.length > 0 && (
        <section className={`${card} overflow-x-auto p-5`}>
          <h2 className="text-base font-semibold">By venue</h2>
          <table className="mt-3 w-full min-w-[32rem] text-sm">
            <thead className="text-left text-xs text-[var(--pc-text-3)]">
              <tr>
                <th className="py-2 font-medium">Venue</th>
                <th className="py-2 text-right font-medium">Views</th>
                <th className="py-2 text-right font-medium">Directions</th>
                <th className="py-2 text-right font-medium">Check-ins</th>
                <th className="py-2 text-right font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--pc-border-soft)]">
              {listings.map((l) => {
                const v = venues.find((x) => x.id === l.placeId);
                return (
                  <tr key={l.placeId}>
                    <td className="py-2.5 font-medium">
                      <Link
                        to="/places/$id"
                        params={{ id: l.placeId }}
                        className="hover:text-primary"
                      >
                        {v?.name ?? l.placeId}
                      </Link>
                    </td>
                    <td className="py-2.5 text-right tabular-nums">{l.views.toLocaleString()}</td>
                    <td className="py-2.5 text-right tabular-nums">
                      {l.navigations.toLocaleString()}
                    </td>
                    <td className="py-2.5 text-right tabular-nums">
                      {l.checkIns.toLocaleString()}
                    </td>
                    <td className="py-2.5 text-right">
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-semibold ${l.isOpen ? "bg-[#e9f5ef] text-[#2f7d62]" : "bg-[var(--pc-hover)] text-[var(--pc-text-2)]"}`}
                      >
                        {l.isOpen ? "Open" : "Closed"}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      )}
    </div>
  );

  const update = (
    patch: Partial<Pick<BusinessListing, "isOpen" | "crowd" | "powerStatus" | "wifiStatus">>,
  ) => {
    if (!listing) return;
    if (!orgs.canEdit) {
      toast.error("Your role can't change live status");
      return;
    }
    updateBusinessListing(listing.placeId, patch);
    toast.success("Live status updated");
  };

  const liveStatus = !listing ? (
    <Empty
      title="No venue yet"
      detail="Add a venue to set whether it's open, how busy it is, and power and Wi-Fi."
      action={() => setActiveSection("#venues")}
      actionLabel="Add a venue"
    />
  ) : (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="space-y-3">
        {venuePicker}
        <div className={`${card} flex items-center justify-between gap-4 p-5`}>
          <div>
            <p className="font-semibold">Open now</p>
            <p className="text-sm text-[var(--pc-text-3)]">Shown on your listing straight away.</p>
          </div>
          <Switch
            checked={listing.isOpen}
            onCheckedChange={(v) => update({ isOpen: v })}
            disabled={!orgs.canEdit}
          />
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          <Choice
            label="How busy"
            icon={Users}
            value={listing.crowd}
            options={[
              ["quiet", "Quiet"],
              ["lively", "Lively"],
              ["packed", "Packed"],
            ]}
            onChange={(v) => update({ crowd: v as BusinessListing["crowd"] })}
            disabled={!orgs.canEdit}
          />
          <Choice
            label="Power"
            icon={Zap}
            value={listing.powerStatus}
            options={[
              ["on", "On"],
              ["off", "Off (outage)"],
              ["unknown", "Not sure"],
            ]}
            onChange={(v) => update({ powerStatus: v as BusinessListing["powerStatus"] })}
            disabled={!orgs.canEdit}
          />
          <Choice
            label="Wi-Fi"
            icon={Wifi}
            value={listing.wifiStatus}
            options={[
              ["on", "Working"],
              ["off", "Down"],
              ["unknown", "Not sure"],
            ]}
            onChange={(v) => update({ wifiStatus: v as BusinessListing["wifiStatus"] })}
            disabled={!orgs.canEdit}
          />
        </div>
      </div>
      {venue && (
        <Link
          to="/places/$id"
          params={{ id: venue.id }}
          className={`${card} block p-5 transition hover:border-primary/40`}
        >
          <p className="text-xs text-[var(--pc-text-3)]">Public listing</p>
          <p className="mt-1 font-semibold">{venue.name}</p>
          <p className="text-sm text-[var(--pc-text-3)]">
            {venue.neighborhood} · {venue.category}
          </p>
          <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary">
            View as a visitor <ArrowRight className="h-4 w-4" />
          </span>
        </Link>
      )}
    </div>
  );

  const sections: Record<(typeof SECTIONS)[number], React.ReactNode> = {
    "#overview": overview,
    "#live-status": liveStatus,
    "#venues": (
      <ManageListingsPanel
        mode="business"
        role="business"
        variant="web"
        onChanged={refreshVenues}
      />
    ),
    "#prices": (
      <div className={`${card} p-5`}>
        <PriceManager places={venues} readOnly={!orgs.canEdit} />
      </div>
    ),
    "#team": orgs.active ? (
      <div className={`${card} p-5`}>
        <TeamManager org={orgs.active} />
      </div>
    ) : (
      <Empty
        title="No organization"
        detail="Your account isn't part of a business organization yet. An admin sets this up when approving your application."
      />
    ),
    "#account": <AccountPanel onSignOut={handleSignOut} />,
  };

  return (
    <PortalDashboardShell
      brand="Business"
      title={activeSection === "#overview" ? `Hi, ${user.name.split(" ")[0]}` : current.label}
      subtitle={orgs.active?.name}
      userName={user.name}
      userEmail={user.email}
      icon={Store}
      navItems={navItems}
      activeHref={activeSection}
      onNavigate={(item) => setActiveSection(item.href)}
      onSignOut={handleSignOut}
      sidebarTheme="light"
      sidebarFooter={[{ label: "Back to site", to: "/", icon: Globe }]}
      actions={<OrgSwitcher orgs={orgs} />}
    >
      {sections[activeSection as (typeof SECTIONS)[number]]}
    </PortalDashboardShell>
  );
}

function Stat({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: number | string;
  icon: LucideIcon;
}) {
  return (
    <div className={`${card} flex items-center gap-3 p-4`}>
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
        <Icon className="h-5 w-5" />
      </span>
      <div>
        <p className="text-2xl font-semibold tabular-nums">
          {typeof value === "number" ? value.toLocaleString() : value}
        </p>
        <p className="text-xs text-[var(--pc-text-2)]">{label}</p>
      </div>
    </div>
  );
}

function TodoRow({
  done,
  title,
  detail,
  onClick,
}: {
  done: boolean;
  title: string;
  detail?: string;
  onClick: () => void;
}) {
  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        className="flex w-full items-center gap-3 py-3 text-left"
      >
        <span
          className={`grid h-6 w-6 shrink-0 place-items-center rounded-full ${done ? "bg-[#e9f5ef] text-[#2f7d62]" : "bg-[#fbf3e4] text-[#a97620]"}`}
        >
          {done ? (
            <CheckCircle2 className="h-4 w-4" />
          ) : (
            <span className="h-2 w-2 rounded-full bg-current" />
          )}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-medium">{title}</span>
          {detail && <span className="block text-xs text-[var(--pc-text-3)]">{detail}</span>}
        </span>
        <ArrowRight className="h-4 w-4 text-[var(--pc-text-3)]" />
      </button>
    </li>
  );
}

function Choice({
  label,
  icon: Icon,
  value,
  options,
  onChange,
  disabled,
}: {
  label: string;
  icon: LucideIcon;
  value: string;
  options: [string, string][];
  onChange: (v: string) => void;
  disabled?: boolean;
}) {
  return (
    <div className={`${card} p-4`}>
      <p className="mb-2 flex items-center gap-2 text-xs font-semibold text-[var(--pc-text-3)]">
        <Icon className="h-4 w-4" /> {label}
      </p>
      <div className="flex gap-1 rounded-lg bg-[var(--pc-hover)] p-1">
        {options.map(([v, text]) => (
          <button
            key={v}
            type="button"
            disabled={disabled}
            onClick={() => onChange(v)}
            aria-pressed={value === v}
            className={`flex-1 rounded-md px-2 py-1.5 text-xs font-semibold transition disabled:opacity-50 ${
              value === v ? "bg-white shadow-sm" : "text-[var(--pc-text-2)]"
            }`}
          >
            {text}
          </button>
        ))}
      </div>
    </div>
  );
}

function Empty({
  title,
  detail,
  action,
  actionLabel,
}: {
  title: string;
  detail: string;
  action?: () => void;
  actionLabel?: string;
}) {
  return (
    <div className={`${card} flex flex-col items-center gap-2 p-10 text-center`}>
      <p className="font-semibold">{title}</p>
      <p className="max-w-md text-sm text-[var(--pc-text-3)]">{detail}</p>
      {action && (
        <button type="button" onClick={action} className="mt-2 font-semibold text-primary">
          {actionLabel} →
        </button>
      )}
    </div>
  );
}
