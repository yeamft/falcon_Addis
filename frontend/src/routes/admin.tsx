import { createFileRoute, Link } from "@tanstack/react-router";
import { LogOut, Shield } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { RoleLoginPanel } from "@/components/RoleLoginPanel";
import { ResponsiveLayout, WebPageShell, WebStatCard, webCard } from "@/components/web/layout";
import { ManageListingsPanel } from "@/components/portal/ManageListingsPanel";
import { useAdminDashboard } from "@/hooks/use-admin-dashboard";
import { useAppStore } from "@/hooks/use-app-store";
import { usePlacesCatalog } from "@/lib/places-catalog";

export const Route = createFileRoute("/admin")({
  component: AdminPage,
  head: () => ({ meta: [{ title: "Admin — TRIP" }] }),
});

function AdminPage() {
  const { user, signOut, bounties, reports, scoutSubmissions, approveSubmission, approveBounty, syncFromApi } =
    useAppStore();
  const isAdmin = user?.role === "admin";
  const { getById } = usePlacesCatalog();
  const { data: adminData, refresh, isLoading } = useAdminDashboard(isAdmin);

  if (!isAdmin) {
    const loginWeb = (
      <WebPageShell title="Admin portal" subtitle="Restricted to admin accounts">
        <RoleLoginPanel portal="admin" variant="web" />
      </WebPageShell>
    );
    const loginMobile = (
      <AppShell hideNav>
        <div className="px-4 py-8">
          <RoleLoginPanel portal="admin" />
        </div>
      </AppShell>
    );
    return <ResponsiveLayout web={loginWeb} mobile={loginMobile} />;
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
  const displayReports =
    apiReports.length > 0
      ? apiReports.map((r, i) => ({
          id: r.id ?? `api-r-${i}`,
          placeId: r.place_id ?? r.placeId ?? "",
          type: r.type ?? "report",
          message: r.message ?? "",
          bountyCreated: r.bounty_created ?? r.bountyCreated ?? false,
        }))
      : reports;

  const signOutBtn = (
    <button
      type="button"
      onClick={() => {
        signOut();
        toast.success("Signed out");
      }}
      className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold ring-1 ring-[var(--web-border)] hover:bg-[var(--web-bg)]"
    >
      <LogOut className="h-4 w-4" />
      Sign out
    </button>
  );

  const dashboard = (
    <>
      <div className={`${webCard} mb-6 flex flex-wrap items-center justify-between gap-3 p-4`}>
        <div className="flex items-center gap-3">
          <Shield className="h-5 w-5 text-[var(--web-olive)]" />
          <div>
            <p className="font-semibold text-[var(--web-brown-dark)]">{user.name}</p>
            <p className="text-xs text-[var(--web-muted)]">{user.email}</p>
          </div>
        </div>
        {isLoading && <span className="text-xs text-[var(--web-muted)]">Syncing…</span>}
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <WebStatCard
          label="Users"
          value={stats?.users ?? "—"}
        />
        <WebStatCard label="Places" value={stats?.places ?? "—"} />
        <WebStatCard label="Reports" value={stats?.reports ?? displayReports.length} />
        <WebStatCard label="Open bounties" value={bounties.filter((b) => b.status === "open").length} />
        <WebStatCard label="Pending review" value={stats?.pendingSubmissions ?? pending.length} />
        <WebStatCard
          label="Places pending"
          value={(stats as { pendingPlaces?: number })?.pendingPlaces ?? 0}
        />
      </div>

      <div className="mt-8">
        <ManageListingsPanel
          mode="admin"
          role="admin"
          variant="web"
          onChanged={() => void refresh()}
        />
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <section>
          <h2 className="mb-4 font-display text-xl font-bold text-[var(--web-brown-dark)]">
            Scout submissions
          </h2>
          {pending.length === 0 ? (
            <p className={`${webCard} p-4 text-sm text-[var(--web-muted)]`}>No pending submissions.</p>
          ) : (
            pending.map((s) => (
              <div key={s.id ?? s.bountyId + s.note} className={`${webCard} mb-3 p-4`}>
                <p className="font-semibold text-[var(--web-brown-dark)]">{s.missionTitle}</p>
                <p className="text-sm text-[var(--web-muted)]">{s.note}</p>
                <button
                  type="button"
                  onClick={() => {
                    if (s.id) approveSubmission(s.id);
                    else approveBounty(s.bountyId);
                    void refresh();
                    void syncFromApi();
                    toast.success(`Approved +${s.reward} ETB`);
                  }}
                  className="mt-3 rounded-full bg-[var(--web-olive)] px-4 py-1.5 text-xs font-semibold text-white"
                >
                  Approve & pay TeleBirr
                </button>
              </div>
            ))
          )}
        </section>
        <section>
          <h2 className="mb-4 font-display text-xl font-bold text-[var(--web-brown-dark)]">
            Content moderation
          </h2>
          {displayReports.length === 0 ? (
            <p className={`${webCard} p-4 text-sm text-[var(--web-muted)]`}>No reports yet.</p>
          ) : (
            displayReports.map((r) => (
              <div key={r.id} className={`${webCard} mb-3 p-4 text-sm`}>
                <p className="font-semibold text-[var(--web-brown-dark)]">
                  {getById(r.placeId)?.name ?? r.placeId}
                </p>
                <p className="text-[var(--web-muted)]">
                  {r.type}: {r.message}
                </p>
                {r.bountyCreated && (
                  <p className="mt-1 text-xs text-[var(--web-tan)]">Auto-bounty created</p>
                )}
              </div>
            ))
          )}
        </section>
      </div>

      <p className="mt-8 text-center text-xs text-[var(--web-muted)]">
        <Link to="/" className="font-semibold text-[var(--web-tan)]">
          Return to public site
        </Link>
      </p>
    </>
  );

  const web = (
    <WebPageShell
      title="Admin dashboard"
      subtitle="Moderation, scout payouts, and platform health"
      headerExtra={signOutBtn}
    >
      {dashboard}
    </WebPageShell>
  );

  const mobile = (
    <AppShell hideNav>
      <header className="flex items-center justify-between px-5 pt-6">
        <div className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-primary" />
          <h1 className="font-display text-2xl font-bold">Admin</h1>
        </div>
        <button type="button" onClick={() => signOut()} className="text-xs font-semibold text-primary">
          Sign out
        </button>
      </header>
      <p className="px-5 text-xs text-muted-foreground">{user.email}</p>
      <div className="mx-4 mt-4 grid grid-cols-2 gap-2">
        <Stat label="Users" value={stats?.users ?? "—"} />
        <Stat label="Reports" value={stats?.reports ?? displayReports.length} />
        <Stat label="Pending" value={stats?.pendingSubmissions ?? pending.length} />
        <Stat label="Places" value={stats?.places ?? "—"} />
      </div>
      <section className="mt-6 px-4">
        <h2 className="mb-2 font-bold">Scout submissions</h2>
        {pending.map((s) => (
          <div key={s.id ?? `${s.bountyId}-${s.note}`} className="mb-2 rounded-xl bg-card p-3 ring-1 ring-border">
            <p className="text-sm font-semibold">{s.missionTitle}</p>
            <p className="text-xs text-muted-foreground">{s.note}</p>
            <button
              type="button"
              onClick={() => {
                if (s.id) approveSubmission(s.id);
                else approveBounty(s.bountyId);
                void refresh();
                void syncFromApi();
                toast.success(`Approved +${s.reward} ETB`);
              }}
              className="mt-2 rounded-lg bg-success px-3 py-1 text-xs font-semibold text-success-foreground"
            >
              Approve
            </button>
          </div>
        ))}
      </section>
      <section className="mt-6 px-4 pb-8">
        <h2 className="mb-2 font-bold">Reports</h2>
        {displayReports.map((r) => (
          <div key={r.id} className="mb-2 rounded-xl bg-card p-3 text-sm ring-1 ring-border">
            <p className="font-semibold">{getById(r.placeId)?.name ?? r.placeId}</p>
            <p className="text-muted-foreground">
              {r.type}: {r.message}
            </p>
          </div>
        ))}
      </section>
    </AppShell>
  );

  return <ResponsiveLayout web={web} mobile={mobile} />;
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-xl bg-card p-3 text-center ring-1 ring-border">
      <p className="font-display text-xl font-bold">{value}</p>
      <p className="text-[10px] uppercase text-muted-foreground">{label}</p>
    </div>
  );
}
