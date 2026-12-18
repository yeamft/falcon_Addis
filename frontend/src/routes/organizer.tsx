import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BarChart3,
  Calendar,
  CalendarClock,
  CheckCircle2,
  Clock,
  Globe,
  type LucideIcon,
  Plus,
  Settings,
  Ticket,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { AccountPanel } from "@/components/portal/AccountPanel";
import { ManageListingsPanel } from "@/components/portal/ManageListingsPanel";
import { OrgSwitcher } from "@/components/portal/OrgSwitcher";
import { PriceManager } from "@/components/portal/PriceManager";
import { TeamManager } from "@/components/portal/TeamManager";
import { useOrganizations } from "@/hooks/use-organizations";
import {
  PortalAccessGate,
  PortalDashboardShell,
  type PortalNavItem,
} from "@/components/portal/PortalDashboardShell";
import { useAppStore } from "@/hooks/use-app-store";
import { useHashSection } from "@/hooks/use-hash-section";
import { apiClient, type ApiPlace } from "@/lib/api-client";
import { BRAND } from "@/lib/brand";

export const Route = createFileRoute("/organizer")({
  component: OrganizerPage,
  head: () => ({ meta: [{ title: `Organizer dashboard — ${BRAND}` }] }),
});

const SECTIONS = ["#overview", "#events", "#tickets", "#team", "#account"] as const;
const card = "rounded-2xl border border-[var(--pc-border)] bg-white";

const isEvent = (p: ApiPlace) => p.kind === "event" || p.category.toLowerCase().includes("event");

function OrganizerPage() {
  const { user, signOut } = useAppStore();
  const queryClient = useQueryClient();
  const [activeSection, setActiveSection] = useHashSection(SECTIONS);
  const isOrganizer = user?.role === "organizer";
  const orgs = useOrganizations();

  // The organizer's own events, for the overview. ManageListingsPanel loads its own copy.
  const { data: events = [], isLoading } = useQuery({
    queryKey: ["my-events", user?.id],
    queryFn: async () => (await apiClient.getMyPlaces()).places.filter(isEvent),
    enabled: isOrganizer,
  });

  if (!isOrganizer) {
    return (
      <PortalAccessGate
        brand="Organizer"
        title="Organizer dashboard"
        description="Sign in to manage your events."
        loginTo="/login"
        loginLabel="Sign in"
        icon={Calendar}
      />
    );
  }

  const published = events.filter((e) => e.status !== "pending");
  const pending = events.filter((e) => e.status === "pending");

  const navItems: PortalNavItem[] = [
    { label: "Overview", href: "#overview", icon: BarChart3 },
    { label: "My events", href: "#events", icon: Calendar, badge: pending.length },
    { label: "Tickets & prices", href: "#tickets", icon: Ticket },
    { label: "Team", href: "#team", icon: Users },
    { label: "Account", href: "#account", icon: Settings },
  ];

  const handleSignOut = () => {
    signOut();
    toast.success("Signed out");
  };

  const overview = (
    <div className="space-y-6">
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Stat label="All events" value={events.length} icon={Calendar} />
        <Stat label="Live on the site" value={published.length} icon={CheckCircle2} />
        <Stat label="Waiting for review" value={pending.length} icon={Clock} />
      </section>

      <section className={`${card} p-5`}>
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base font-semibold">Your events</h2>
          {events.length > 0 && (
            <button
              type="button"
              onClick={() => setActiveSection("#events")}
              className="text-xs font-semibold text-primary"
            >
              Manage
            </button>
          )}
        </div>
        {isLoading ? (
          <p className="mt-4 text-[var(--pc-text-3)]">Loading…</p>
        ) : events.length === 0 ? (
          <div className="mt-4 flex flex-col items-center gap-2 rounded-xl border border-dashed border-[var(--pc-border)] p-8 text-center">
            <p className="text-[var(--pc-text-3)]">No events yet</p>
            <button
              type="button"
              onClick={() => setActiveSection("#events")}
              className="font-semibold text-primary"
            >
              Add your first event →
            </button>
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-[var(--pc-border-soft)]">
            {events.slice(0, 6).map((e) => (
              <li key={e.id} className="flex items-center gap-3 py-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                  <CalendarClock className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{e.name}</p>
                  <p className="truncate text-xs text-[var(--pc-text-3)]">
                    {[e.eventDate, e.neighborhood, e.eventPrice].filter(Boolean).join(" · ")}
                  </p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${
                    e.status === "pending"
                      ? "bg-[#fbf3e4] text-[#a97620]"
                      : "bg-[#e9f5ef] text-[#2f7d62]"
                  }`}
                >
                  {e.status === "pending" ? "In review" : "Live"}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Link
        to="/events"
        className={`${card} flex items-center gap-3 p-4 transition hover:border-primary/40`}
      >
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-[var(--pc-hover)]">
          <Globe className="h-5 w-5 text-[var(--pc-text-2)]" />
        </span>
        <span className="flex-1 font-semibold">See the public events page</span>
        <ArrowRight className="h-4 w-4 text-[var(--pc-text-3)]" />
      </Link>
    </div>
  );

  const sections: Record<(typeof SECTIONS)[number], React.ReactNode> = {
    "#overview": overview,
    "#events": (
      <ManageListingsPanel
        mode="organizer"
        role="organizer"
        variant="web"
        onChanged={() => void queryClient.invalidateQueries({ queryKey: ["my-events"] })}
      />
    ),
    "#tickets": (
      <div className={`${card} p-5`}>
        <PriceManager places={events} readOnly={!orgs.canEdit} />
      </div>
    ),
    "#team": orgs.active ? (
      <div className={`${card} p-5`}>
        <TeamManager org={orgs.active} />
      </div>
    ) : (
      <div className={`${card} p-10 text-center text-sm text-[var(--pc-text-3)]`}>
        Your account isn't part of an organizer team yet. An admin sets this up when approving your
        application.
      </div>
    ),
    "#account": <AccountPanel onSignOut={handleSignOut} />,
  };
  const current = navItems.find((n) => n.href === activeSection) ?? navItems[0];

  return (
    <PortalDashboardShell
      brand="Organizer"
      title={activeSection === "#overview" ? `Hi, ${user.name.split(" ")[0]}` : current.label}
      userName={user.name}
      userEmail={user.email}
      icon={Calendar}
      navItems={navItems}
      activeHref={activeSection}
      onNavigate={(item) => setActiveSection(item.href)}
      subtitle={orgs.active?.name}
      onSignOut={handleSignOut}
      sidebarTheme="light"
      sidebarFooter={[{ label: "Back to site", to: "/", icon: Globe }]}
      actions={
        <>
          <OrgSwitcher orgs={orgs} />
          {activeSection === "#overview" && (
            <button
              type="button"
              onClick={() => setActiveSection("#events")}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:brightness-110"
            >
              <Plus className="h-4 w-4" /> Add event
            </button>
          )}
        </>
      }
    >
      {sections[activeSection as (typeof SECTIONS)[number]]}
    </PortalDashboardShell>
  );
}

function Stat({ label, value, icon: Icon }: { label: string; value: number; icon: LucideIcon }) {
  return (
    <div className={`${card} flex items-center gap-3 p-4`}>
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
        <Icon className="h-5 w-5" />
      </span>
      <div>
        <p className="text-2xl font-semibold tabular-nums">{value}</p>
        <p className="text-xs text-[var(--pc-text-2)]">{label}</p>
      </div>
    </div>
  );
}
