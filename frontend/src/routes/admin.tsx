import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  ClipboardCheck,
  FileWarning,
  Landmark,
  ListChecks,
  Shield,
  type LucideIcon,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { ManageListingsPanel } from "@/components/portal/ManageListingsPanel";
import { PortalAccessGate, PortalDashboardShell, type PortalNavItem } from "@/components/portal/PortalDashboardShell";
import { useAdminDashboard } from "@/hooks/use-admin-dashboard";
import { useAppStore } from "@/hooks/use-app-store";
import { apiClient } from "@/lib/api-client";
import { usePlacesCatalog } from "@/lib/places-catalog";

const adminNavItems: PortalNavItem[] = [
  { label: "Overview", href: "#overview", icon: BarChart3 },
  { label: "Applications", href: "#applications", icon: Users },
  { label: "Listings", href: "#listings", icon: Landmark },
  { label: "Scout payouts", href: "#payouts", icon: ClipboardCheck },
  { label: "Moderation", href: "#moderation", icon: FileWarning },
  { label: "Controls", href: "#controls", icon: ListChecks },
];

const dashboardCard = "rounded-3xl border border-slate-200 bg-white shadow-sm";

export const Route = createFileRoute("/admin")({
  component: AdminPage,
  head: () => ({ meta: [{ title: "Admin — TRIP" }] }),
});

function AdminPage() {
  const {
    user,
    signOut,
    bounties,
    reports,
    scoutSubmissions,
    approveSubmission,
    approveBounty,
    resolveReport,
    createBountyFromReport,
    syncFromApi,
  } = useAppStore();
  const [activeSection, setActiveSection] = useState(adminNavItems[0].href);
  const [resolvedReportIds, setResolvedReportIds] = useState<Set<string>>(() => new Set());
  const [escalatedReportIds, setEscalatedReportIds] = useState<Set<string>>(() => new Set());
  const [processedApplicationIds, setProcessedApplicationIds] = useState<Set<string>>(() => new Set());
  const isAdmin = user?.role === "admin";
  const { getById } = usePlacesCatalog();
  const { data: adminData, refresh, isLoading } = useAdminDashboard(isAdmin);

  if (!isAdmin) {
    return (
      <PortalAccessGate
        brand="Admin"
        title="Admin dashboard"
        description="A separate operations workspace for moderation, platform listings, reports, scout payouts, and system health."
        loginTo="/admin-login"
        loginLabel="Admin login"
        icon={Shield}
      />
    );
  }

  const stats = adminData?.stats;
  const apiSubmissions = (adminData?.submissions ?? []).filter((s) => s.status === "pending");
  const localPending = scoutSubmissions.filter((s) => s.status === "pending");
  const pending =
    apiSubmissions.length > 0
      ? apiSubmissions.map((s) => ({
          id: s.id,
          bountyId: s.bountyId,
          note: s.note,
          missionTitle: `Submission ${s.bountyId.slice(0, 8)}`,
          reward: bounties.find((b) => b.id === s.bountyId)?.reward ?? 0,
        }))
      : localPending.map((s) => ({
          id: s.id,
          bountyId: s.bountyId,
          note: s.note,
          missionTitle: s.missionTitle,
          reward: s.reward,
        }));

  const apiReports = (adminData?.reports ?? []) as {
    id?: string;
    place_id?: string;
    placeId?: string;
    type?: string;
    message?: string;
    bounty_created?: boolean;
    bountyCreated?: boolean;
  }[];
  const allDisplayReports =
    apiReports.length > 0
      ? apiReports.map((r, i) => ({
          id: r.id ?? `api-r-${i}`,
          placeId: r.place_id ?? r.placeId ?? "",
          type: r.type ?? "report",
          message: r.message ?? "",
          bountyCreated: r.bounty_created ?? r.bountyCreated ?? false,
        }))
      : reports;
  const displayReports = allDisplayReports.filter((report) => !resolvedReportIds.has(report.id));
  const roleApplications = (adminData?.roleApplications ?? []).filter(
    (application) => !processedApplicationIds.has(application.id),
  );

  const handleSignOut = () => {
    signOut();
    toast.success("Signed out");
  };

  const handleResolveReport = (reportId: string) => {
    resolveReport(reportId);
    setResolvedReportIds((current) => new Set(current).add(reportId));
    toast.success("Report marked resolved");
  };

  const handleEscalateReport = (report: (typeof displayReports)[number]) => {
    createBountyFromReport(report.id, { placeId: report.placeId, type: report.type });
    setEscalatedReportIds((current) => new Set(current).add(report.id));
    toast.success("Scout re-verification bounty created");
  };

  const handleApproveApplication = async (applicationId: string) => {
    await apiClient.approveRoleApplication(applicationId);
    setProcessedApplicationIds((current) => new Set(current).add(applicationId));
    void refresh();
    toast.success("Account approved. User can now log in.");
  };

  const handleRejectApplication = async (applicationId: string) => {
    await apiClient.rejectRoleApplication(applicationId);
    setProcessedApplicationIds((current) => new Set(current).add(applicationId));
    void refresh();
    toast.success("Application rejected");
  };

  const dashboard = (
    <div className="space-y-8">
      {activeSection === "#overview" && (
        <>
          <section id="overview" className="grid gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(20rem,0.6fr)]">
            <div className={`${dashboardCard} overflow-hidden bg-slate-950 p-6 text-white`}>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-white/50">
                    Operations overview
                  </p>
                  <h2 className="mt-3 font-display text-3xl font-bold tracking-tight">
                    Platform control center
                  </h2>
                  <p className="mt-2 max-w-2xl text-sm leading-6 text-white/60">
                    Review incoming listings, resolve community reports, approve scout payouts, and keep the
                    Addis catalog healthy from one separate admin workspace.
                  </p>
                </div>
                <div className="rounded-2xl bg-white/10 px-4 py-3 text-sm">
                  {isLoading ? "Syncing live data..." : "Live data ready"}
                </div>
              </div>
            </div>

            <div className={`${dashboardCard} p-6`}>
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100">
                  <Shield className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold">{user.name}</p>
                  <p className="text-xs text-slate-500">{user.email}</p>
                </div>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
                <StatusPill label="Role" value="Admin" />
                <StatusPill label="Access" value="Full" />
              </div>
            </div>
          </section>

          <section className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
            <DashboardMetric label="Users" value={stats?.users ?? "—"} icon={Users} />
            <DashboardMetric label="Places" value={stats?.places ?? "—"} icon={Landmark} />
            <DashboardMetric label="Reports" value={stats?.reports ?? displayReports.length} icon={FileWarning} />
            <DashboardMetric label="Applications" value={roleApplications.length} icon={Users} />
            <DashboardMetric
              label="Open bounties"
              value={bounties.filter((b) => b.status === "open").length}
              icon={Activity}
            />
            <DashboardMetric label="Pending review" value={stats?.pendingSubmissions ?? pending.length} icon={ClipboardCheck} />
            <DashboardMetric label="Places pending" value={(stats as { pendingPlaces?: number })?.pendingPlaces ?? 0} icon={AlertTriangle} />
          </section>
        </>
      )}

      {activeSection === "#applications" && (
        <section id="applications" className={`${dashboardCard} p-5 md:p-6`}>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                Account approvals
              </p>
              <h2 className="mt-1 font-display text-xl font-bold">
                Business and event organizer applications
              </h2>
            </div>
            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              {roleApplications.length} pending
            </span>
          </div>
          {roleApplications.length === 0 ? (
            <EmptyState>No pending business or organizer applications.</EmptyState>
          ) : (
            <div className="grid gap-3 xl:grid-cols-2">
              {roleApplications.map((application) => (
                <div key={application.id} className="rounded-2xl border border-slate-200 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold">{application.organizationName}</p>
                      <p className="mt-1 text-sm text-slate-500">
                        {application.name} · {application.email}
                      </p>
                    </div>
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold capitalize text-slate-600">
                      {application.requestedRole}
                    </span>
                  </div>
                  <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                    <InfoItem label="Neighborhood" value={application.neighborhood ?? "Not provided"} />
                    <InfoItem label="Phone" value={application.phone ?? "Not provided"} />
                  </dl>
                  {application.notes && (
                    <p className="mt-4 rounded-2xl bg-slate-50 p-3 text-sm leading-6 text-slate-600">
                      {application.notes}
                    </p>
                  )}
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => void handleApproveApplication(application.id)}
                      className="rounded-full bg-slate-950 px-4 py-2 text-xs font-semibold text-white"
                    >
                      Approve account
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleRejectApplication(application.id)}
                      className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {activeSection === "#listings" && (
        <section id="listings" className={`${dashboardCard} p-5 md:p-6`}>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
              Listing operations
            </p>
            <h2 className="mt-1 font-display text-xl font-bold">Manage every place and event</h2>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
            Admin scope
          </span>
        </div>
        <ManageListingsPanel
          mode="admin"
          role="admin"
          variant="web"
          onChanged={() => void refresh()}
        />
      </section>
      )}

      {activeSection === "#payouts" && (
        <section id="payouts" className={`${dashboardCard} p-5 md:p-6`}>
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                Scout payouts
              </p>
              <h2 className="mt-1 font-display text-xl font-bold">Pending submissions</h2>
            </div>
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
              {pending.length} pending
            </span>
          </div>
          {pending.length === 0 ? (
            <EmptyState>No pending scout submissions.</EmptyState>
          ) : (
            <div className="space-y-3">
              {pending.map((s) => (
                <div key={s.id ?? s.bountyId + s.note} className="rounded-2xl border border-slate-200 p-4">
                  <p className="font-semibold">{s.missionTitle}</p>
                  <p className="mt-1 text-sm text-slate-500">{s.note}</p>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <span className="text-sm font-semibold text-slate-700">{s.reward} ETB payout</span>
                    <button
                      type="button"
                      onClick={() => {
                        if (s.id) approveSubmission(s.id);
                        else approveBounty(s.bountyId);
                        void refresh();
                        void syncFromApi();
                        toast.success(`Approved +${s.reward} ETB`);
                      }}
                      className="rounded-full bg-slate-950 px-4 py-2 text-xs font-semibold text-white"
                    >
                      Approve & pay TeleBirr
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {activeSection === "#moderation" && (
        <section id="moderation" className={`${dashboardCard} p-5 md:p-6`}>
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                Moderation
              </p>
              <h2 className="mt-1 font-display text-xl font-bold">Content reports</h2>
            </div>
            <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
              {displayReports.length} reports
            </span>
          </div>
          {displayReports.length === 0 ? (
            <EmptyState>No reports yet.</EmptyState>
          ) : (
            <div className="space-y-3">
              {displayReports.map((r) => (
                <div key={r.id} className="rounded-2xl border border-slate-200 p-4 text-sm">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold">{getById(r.placeId)?.name ?? r.placeId}</p>
                      <p className="mt-1 text-slate-500">
                        {r.type}: {r.message}
                      </p>
                    </div>
                    {r.bountyCreated && (
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                        Auto-bounty
                      </span>
                    )}
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleResolveReport(r.id)}
                      className="rounded-full bg-slate-950 px-4 py-2 text-xs font-semibold text-white"
                    >
                      Mark resolved
                    </button>
                    <button
                      type="button"
                      disabled={r.bountyCreated || escalatedReportIds.has(r.id)}
                      onClick={() => handleEscalateReport(r)}
                      className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {r.bountyCreated || escalatedReportIds.has(r.id) ? "Bounty created" : "Create scout bounty"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {activeSection === "#controls" && (
      <section id="controls" className={`${dashboardCard} p-5 md:p-6`}>
        <div className="mb-5">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
            Controls
          </p>
          <h2 className="mt-1 font-display text-xl font-bold">Admin workspace tools</h2>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {[
            ["Role permissions", "Admin-only approval and moderation actions are enforced by the API."],
            ["Catalog quality", "Review pending listings and keep public discovery data clean."],
            ["Scout operations", "Approve valid submissions and trigger payout workflows."],
          ].map(([title, description]) => (
            <div key={title} className="rounded-2xl border border-slate-200 p-4">
              <p className="font-semibold">{title}</p>
              <p className="mt-2 text-sm leading-6 text-slate-500">{description}</p>
            </div>
          ))}
        </div>
      </section>
      )}
    </div>
  );

  return (
    <PortalDashboardShell
      brand="Admin"
      title="Admin dashboard"
      subtitle="Moderation, approvals, scout payouts, and platform health"
      userName={user.name}
      userEmail={user.email}
      icon={Shield}
      navItems={adminNavItems}
      activeHref={activeSection}
      onNavigate={(item) => setActiveSection(item.href)}
      onSignOut={handleSignOut}
      actions={
        <>
          <button
            type="button"
            onClick={() => void refresh()}
            className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            {isLoading ? "Syncing..." : "Refresh data"}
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

function StatusPill({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-slate-100 px-3 py-2">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">{label}</p>
      <p className="mt-1 text-sm font-semibold">{value}</p>
    </div>
  );
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-slate-50 px-3 py-2">
      <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">{label}</dt>
      <dd className="mt-1 font-semibold text-slate-800">{value}</dd>
    </div>
  );
}

function EmptyState({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
      {children}
    </div>
  );
}
