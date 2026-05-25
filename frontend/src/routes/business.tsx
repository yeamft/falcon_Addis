import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  BarChart3,
  Eye,
  Gauge,
  ListChecks,
  MessageSquare,
  Navigation,
  RadioTower,
  Store,
  type LucideIcon,
  Users,
  Wifi,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { ManageListingsPanel } from "@/components/portal/ManageListingsPanel";
import { PortalAccessGate, PortalDashboardShell, type PortalNavItem } from "@/components/portal/PortalDashboardShell";
import { useAppStore } from "@/hooks/use-app-store";
import { usePlacesCatalog } from "@/lib/places-catalog";

const businessNavItems: PortalNavItem[] = [
  { label: "Overview", href: "#overview", icon: BarChart3 },
  { label: "Live status", href: "#live-status", icon: RadioTower },
  { label: "Listings", href: "#listings", icon: Store },
  { label: "Insights", href: "#insights", icon: Gauge },
  { label: "Owner tasks", href: "#tasks", icon: ListChecks },
];

const dashboardCard = "rounded-3xl border border-slate-200 bg-white shadow-sm";

export const Route = createFileRoute("/business")({
  component: BusinessPage,
  head: () => ({ meta: [{ title: "Business — TRIP" }] }),
});

function BusinessPage() {
  const { user, signOut, businessListings, updateBusinessListing, syncFromApi } = useAppStore();
  const [activeSection, setActiveSection] = useState(businessNavItems[0].href);
  const [completedTaskIds, setCompletedTaskIds] = useState<Set<string>>(() => new Set());
  const [ownerResponse, setOwnerResponse] = useState("");
  const [savedOwnerResponse, setSavedOwnerResponse] = useState("");
  const [lastStatusUpdate, setLastStatusUpdate] = useState<string | null>(null);
  const isBusiness = user?.role === "business";
  const { getById } = usePlacesCatalog();

  if (!isBusiness) {
    return (
      <PortalAccessGate
        brand="Business"
        title="Business dashboard"
        description="A separate owner workspace for managing listings, live status, customer signals, and venue performance."
        loginTo="/business-login"
        loginLabel="Business login"
        icon={Store}
      />
    );
  }

  const listing = businessListings[0];
  const place = listing ? getById(listing.placeId) : null;
  const conversion = listing && listing.views > 0 ? Math.round((listing.navigations / listing.views) * 100) : 0;

  const handleSignOut = () => {
    signOut();
    toast.success("Signed out");
  };

  const updateLiveStatus = (patch: Parameters<typeof updateBusinessListing>[1]) => {
    if (!listing) return;
    updateBusinessListing(listing.placeId, patch);
    setLastStatusUpdate(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
    toast.success("Live status updated");
  };

  const toggleTask = (taskId: string) => {
    setCompletedTaskIds((current) => {
      const next = new Set(current);
      if (next.has(taskId)) next.delete(taskId);
      else next.add(taskId);
      return next;
    });
  };

  const listings = (
    <div className={`${dashboardCard} p-5 md:p-6`} id="listings">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
            Listing management
          </p>
          <h2 className="mt-1 font-display text-xl font-bold">Your venues</h2>
        </div>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
          Owner scope
        </span>
      </div>
      <ManageListingsPanel mode="business" role="business" variant="web" />
    </div>
  );

  const controls = (
    <div className="grid gap-4 md:grid-cols-2">
      <ToggleRow
        label="Open now"
        description="Show customers whether they can visit right now."
        icon={RadioTower}
        on={listing?.isOpen ?? false}
        disabled={!listing}
        onToggle={() => {
          if (!listing) return;
          updateLiveStatus({ isOpen: !listing.isOpen });
        }}
      />
      <Field label="Crowd level" icon={Users}>
        <select
          value={listing?.crowd ?? "quiet"}
          disabled={!listing}
          onChange={(e) => {
            if (!listing) return;
            updateLiveStatus({
              crowd: e.target.value as typeof listing.crowd,
            });
          }}
          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm disabled:bg-slate-100"
        >
          <option value="quiet">Quiet</option>
          <option value="lively">Lively</option>
          <option value="packed">Packed</option>
        </select>
      </Field>
      <Field label="Power" icon={Zap}>
        <select
          value={listing?.powerStatus ?? "unknown"}
          disabled={!listing}
          onChange={(e) => {
            if (!listing) return;
            updateLiveStatus({
              powerStatus: e.target.value as typeof listing.powerStatus,
            });
          }}
          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm disabled:bg-slate-100"
        >
          <option value="on">On</option>
          <option value="off">Off</option>
          <option value="unknown">Unknown</option>
        </select>
      </Field>
      <Field label="WiFi" icon={Wifi}>
        <select
          value={listing?.wifiStatus ?? "unknown"}
          disabled={!listing}
          onChange={(e) => {
            if (!listing) return;
            updateLiveStatus({
              wifiStatus: e.target.value as typeof listing.wifiStatus,
            });
          }}
          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm disabled:bg-slate-100"
        >
          <option value="on">On</option>
          <option value="off">Off</option>
          <option value="unknown">Unknown</option>
        </select>
      </Field>
      <button
        type="button"
        onClick={() => setActiveSection("#tasks")}
        className="rounded-3xl border border-dashed border-slate-300 bg-white p-5 text-left text-sm text-slate-500"
      >
        <MessageSquare className="mb-3 h-5 w-5 text-slate-400" />
        <span className="block font-semibold text-slate-900">Respond to guidance & reviews</span>
        <span className="mt-1 block text-sm">Keep customer-facing answers and review replies organized.</span>
      </button>
    </div>
  );

  const dashboard = (
    <div className="space-y-8">
      {activeSection === "#overview" && (
        <>
          <section id="overview" className="grid gap-4 xl:grid-cols-[minmax(0,1.35fr)_minmax(20rem,0.65fr)]">
            <div className={`${dashboardCard} overflow-hidden bg-slate-950 p-6 text-white`}>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-white/50">
                Business overview
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight">
                Owner command center
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-white/60">
                Manage your public listing, update live customer signals, monitor performance, and handle owner
                tasks from a separate business dashboard.
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                <StatusPill label="Listing" value={place?.name ?? "No venue yet"} dark />
                <StatusPill label="Status" value={listing?.isOpen ? "Open now" : "Closed or unset"} dark />
                <StatusPill label="Last update" value={lastStatusUpdate ?? "Not yet"} dark />
              </div>
            </div>

            <div className={`${dashboardCard} p-6`}>
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100">
                  <Store className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold">{user.name}</p>
                  <p className="text-xs text-slate-500">{user.email}</p>
                </div>
              </div>
              <div className="mt-5 rounded-2xl bg-slate-100 p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Primary venue</p>
                <p className="mt-1 font-semibold">{place?.name ?? "Create a venue to start"}</p>
                {place && <p className="mt-1 text-sm text-slate-500">{place.neighborhood} · {place.tagline}</p>}
              </div>
            </div>
          </section>

          <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <DashboardMetric label="Views" value={listing?.views ?? 0} icon={Eye} />
            <DashboardMetric label="Navigations" value={listing?.navigations ?? 0} icon={Navigation} />
            <DashboardMetric label="Check-ins" value={listing?.checkIns ?? 0} icon={Users} />
            <DashboardMetric label="Nav conversion" value={`${conversion}%`} icon={Gauge} />
          </section>
        </>
      )}

      {activeSection === "#live-status" && (
      <section id="live-status" className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(18rem,24rem)]">
        <div className={`${dashboardCard} p-5 md:p-6`}>
          <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
            <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
              Live status
            </p>
            <h2 className="mt-1 font-display text-xl font-bold">Customer-facing signals</h2>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
              Last updated: {lastStatusUpdate ?? "not yet"}
            </span>
          </div>
          {controls}
        </div>

        <div className={`${dashboardCard} overflow-hidden`}>
          {place ? (
            <>
              <img src={place.image} alt="" className="aspect-video w-full object-cover" />
              <div className="p-5">
                <p className="font-display text-lg font-bold">{place.name}</p>
                <p className="mt-1 text-sm text-slate-500">{place.neighborhood} · {place.tagline}</p>
                <Link
                  to="/places/$id"
                  params={{ id: place.id }}
                  className="mt-4 inline-flex rounded-full bg-slate-950 px-4 py-2 text-xs font-semibold text-white"
                >
                  View public listing
                </Link>
              </div>
            </>
          ) : (
            <div className="p-6">
              <p className="font-semibold">No active venue yet</p>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                Create a business venue below to unlock live status controls and performance insights.
              </p>
            </div>
          )}
        </div>
      </section>
      )}

      {activeSection === "#listings" && listings}

      {activeSection === "#insights" && (
      <section id="insights" className="grid gap-4 md:grid-cols-3">
        <InsightCard title="Peak interest" value="Evenings" description="Best time to update live status and offers." />
        <InsightCard title="Customer intent" value={`${listing?.navigations ?? 0} routes`} description="Navigation taps show visit intent." />
        <InsightCard title="Listing health" value={place ? "Published" : "Needs setup"} description="Keep photos, hours, and status fresh." />
      </section>
      )}

      {activeSection === "#tasks" && (
      <section id="tasks" className={`${dashboardCard} p-5 md:p-6`}>
        <div className="mb-5">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
            Owner tasks
          </p>
          <h2 className="mt-1 font-display text-xl font-bold">Recommended next steps</h2>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {[
            ["status", "Update today status", "Keep open, crowd, power, and WiFi signals current."],
            ["feedback", "Reply to feedback", "Respond to guidance requests and customer reviews."],
            ["listing", "Improve listing", "Add venue details so customers know what to expect."],
          ].map(([id, title, description]) => (
            <button
              key={title}
              type="button"
              onClick={() => toggleTask(id)}
              className="rounded-2xl border border-slate-200 p-4 text-left hover:bg-slate-50"
            >
              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-600">
                {completedTaskIds.has(id) ? "Done" : "Open"}
              </span>
              <p className="mt-3 font-semibold">{title}</p>
              <p className="mt-2 text-sm leading-6 text-slate-500">{description}</p>
            </button>
          ))}
        </div>
        <div className="mt-5 rounded-2xl border border-slate-200 p-4">
          <p className="font-semibold">Owner response notes</p>
          <p className="mt-1 text-sm text-slate-500">
            Draft a reusable response for customer questions and review follow-ups.
          </p>
          <textarea
            value={ownerResponse}
            onChange={(event) => setOwnerResponse(event.target.value)}
            rows={4}
            placeholder="Thanks for visiting. We are open today and happy to help..."
            className="mt-4 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-slate-300"
          />
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setSavedOwnerResponse(ownerResponse.trim());
                toast.success("Owner response saved");
              }}
              className="rounded-full bg-slate-950 px-4 py-2 text-xs font-semibold text-white"
            >
              Save response
            </button>
            {savedOwnerResponse && (
              <span className="text-xs font-semibold text-emerald-700">Saved and ready to reuse</span>
            )}
          </div>
        </div>
      </section>
      )}
    </div>
  );

  return (
    <PortalDashboardShell
      brand="Business"
      title="Business dashboard"
      subtitle={place?.name ?? "Manage venues, live status, and customer signals"}
      userName={user.name}
      userEmail={user.email}
      icon={Store}
      navItems={businessNavItems}
      activeHref={activeSection}
      onNavigate={(item) => setActiveSection(item.href)}
      onSignOut={handleSignOut}
      actions={
        <>
          <button
            type="button"
            onClick={() => {
              void syncFromApi();
              toast.success("Business dashboard refreshed");
            }}
            className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Refresh
          </button>
          <Link
            to="/"
            className="rounded-2xl bg-slate-950 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Public site
          </Link>
        </>
      }
    >
      {dashboard}
    </PortalDashboardShell>
  );
}

function DashboardMetric({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string | number;
  icon: LucideIcon;
}) {
  return (
    <div className={`${dashboardCard} p-5`}>
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">{label}</p>
        <Icon className="h-4 w-4 text-slate-400" />
      </div>
      <p className="mt-4 font-display text-3xl font-bold tracking-tight">{value}</p>
    </div>
  );
}

function ToggleRow({
  label,
  description,
  icon: Icon,
  on,
  onToggle,
  disabled,
}: {
  label: string;
  description: string;
  icon: LucideIcon;
  on: boolean;
  onToggle: () => void;
  disabled?: boolean;
}) {
  return (
    <label className={`${dashboardCard} flex items-center justify-between gap-4 p-5`}>
      <span className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-100">
          <Icon className="h-5 w-5 text-slate-500" />
        </span>
        <span>
          <span className="block text-sm font-semibold">{label}</span>
          <span className="mt-1 block text-xs text-slate-500">{description}</span>
        </span>
      </span>
      <input type="checkbox" checked={on} onChange={onToggle} disabled={disabled} />
    </label>
  );
}

function Field({
  label,
  icon: Icon,
  children,
}: {
  label: string;
  icon: LucideIcon;
  children: React.ReactNode;
}) {
  return (
    <div className={`${dashboardCard} p-5`}>
      <div className="mb-3 flex items-center gap-2">
        <Icon className="h-4 w-4 text-slate-400" />
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</p>
      </div>
      {children}
    </div>
  );
}

function StatusPill({ label, value, dark }: { label: string; value: string; dark?: boolean }) {
  return (
    <div className={dark ? "rounded-2xl bg-white/10 px-4 py-3" : "rounded-2xl bg-slate-100 px-4 py-3"}>
      <p className={dark ? "text-[10px] font-semibold uppercase tracking-wider text-white/50" : "text-[10px] font-semibold uppercase tracking-wider text-slate-500"}>
        {label}
      </p>
      <p className={dark ? "mt-1 text-sm font-semibold text-white" : "mt-1 text-sm font-semibold"}>
        {value}
      </p>
    </div>
  );
}

function InsightCard({ title, value, description }: { title: string; value: string; description: string }) {
  return (
    <div className={`${dashboardCard} p-5`}>
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">{title}</p>
      <p className="mt-3 font-display text-2xl font-bold">{value}</p>
      <p className="mt-2 text-sm leading-6 text-slate-500">{description}</p>
    </div>
  );
}
