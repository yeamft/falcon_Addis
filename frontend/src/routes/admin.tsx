import { useState, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  Banknote,
  BarChart3,
  Building2,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  FileWarning,
  Landmark,
  Loader2,
  MapPin,
  MessageSquareText,
  RefreshCw,
  Shield,
  Target,
  UserRound,
  Users,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { AdminBounties } from "@/components/portal/AdminBounties";
import { AdminListings } from "@/components/portal/AdminListings";
import { AdminOrganizations } from "@/components/portal/AdminOrganizations";
import { AdminReviews } from "@/components/portal/AdminReviews";
import { AdminUsers } from "@/components/portal/AdminUsers";
import { ActionsTd, DataTable, PagedRows, Td, Th, THead, Tr } from "@/components/portal/DataTable";
import { SubmissionReviewDialog } from "@/components/portal/SubmissionReviewDialog";
import { PriceManager } from "@/components/portal/PriceManager";
import {
  PortalAccessGate,
  PortalDashboardShell,
  type PortalNavItem,
} from "@/components/portal/PortalDashboardShell";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useAdminDashboard } from "@/hooks/use-admin-dashboard";
import { useApiHealth } from "@/hooks/use-api-sync";
import { useHashSection } from "@/hooks/use-hash-section";
import { useAppStore } from "@/hooks/use-app-store";
import { apiClient, type ApiRoleApplication } from "@/lib/api-client";
import { usePlacesCatalog } from "@/lib/places-catalog";
import { timeAgo } from "@/lib/time-ago";
import { cn } from "@/lib/utils";
import {
  Card,
  ColumnChart,
  Donut,
  HBarChart,
  Meter,
  MiniColumns,
  Segmented,
  StatCard,
  VIZ,
  type Datum,
} from "@/components/portal/admin-charts";
import { TYPE_LABEL, TYPE_LABELS } from "@/lib/categories";
import { cheapestPerPerson } from "@/lib/home-shelves";
import {
  formatEtb,
  fromPriceLabel,
  priceTrust,
  PRICE_TRUST_LABEL,
  type PriceTrust,
} from "@/lib/pricing";
import type { PlacePrice } from "@/lib/api-client";
import { isRated } from "@/lib/rating";
import { BRAND } from "@/lib/brand";

export const Route = createFileRoute("/admin")({
  component: AdminPage,
  head: () => ({ meta: [{ title: `Admin — ${BRAND}` }] }),
});

type Section =
  | "#overview"
  | "#applications"
  | "#listings"
  | "#events"
  | "#bounties"
  | "#reviews"
  | "#prices"
  | "#organizations"
  | "#users"
  | "#submissions"
  | "#reports";

const ADMIN_SECTIONS: readonly Section[] = [
  "#overview",
  "#applications",
  "#listings",
  "#events",
  "#bounties",
  "#reviews",
  "#submissions",
  "#reports",
  "#prices",
  "#organizations",
  "#users",
];

const card = "rounded-[10px] border border-[var(--pc-border-soft)] bg-[var(--pc-surface)]";

const SECTION_META: Record<Section, { title: string; description: string }> = {
  "#overview": {
    title: "Analysis",
    description: `Catalog, pricing and moderation at a glance for ${BRAND}.`,
  },
  "#applications": {
    title: "Account applications",
    description: "Approve businesses and event organizers before they can publish listings.",
  },
  "#listings": {
    title: "Venues",
    description:
      "Every venue on the platform. Approve scouts' submissions, fix details, archive or delete.",
  },
  "#events": {
    title: "Events",
    description:
      "Every event, upcoming and past, with its tickets. Create, edit, archive or delete.",
  },
  "#bounties": {
    title: "Scout bounties",
    description:
      "Missions scouts can claim, and where each one is. Post new ones or cancel open ones.",
  },
  "#reviews": {
    title: "Reviews",
    description: "Every review, newest first. Remove spam or abuse; ratings update automatically.",
  },
  "#prices": {
    title: "Prices",
    description: "Fix any listing's prices. Prices you save are marked verified.",
  },
  "#organizations": {
    title: "Organizations",
    description: "Businesses and event organizers on the platform, their teams, and suspensions.",
  },
  "#users": {
    title: "Users",
    description: "Every account on the platform. Change roles or sign someone out of all devices.",
  },
  "#submissions": {
    title: "Scout submissions",
    description: "Check each scout's findings, then approve to credit their reward.",
  },
  "#reports": {
    title: "Reports",
    description: "Fix the listing yourself and resolve, or send a scout to check it in person.",
  },
};

/** Cheapest cost per adult, in ETB; the last band catches everything above. */
const PRICE_BANDS = [
  { label: "Free", max: 0 },
  { label: "Up to 100", max: 100 },
  { label: "101–300", max: 300 },
  { label: "301–1,000", max: 1000 },
  { label: "Over 1,000", max: Infinity },
];

const TRUST_RANK: PriceTrust[] = ["verified", "owner_reported", "unverified", "stale"];
const TRUST_TONE: Record<PriceTrust, TagTone> = {
  verified: "success",
  owner_reported: "info",
  unverified: "default",
  stale: "warning",
};

/** The most trustworthy status among a listing's prices. */
function bestTrust(prices: PlacePrice[] | undefined): PriceTrust | null {
  const found = new Set((prices ?? []).map(priceTrust));
  return TRUST_RANK.find((t) => found.has(t)) ?? null;
}

const REPORT_TYPE_LABEL: Record<string, string> = {
  hours: "Opening hours",
  price: "Price",
  navigation: "Directions",
  closed: "Closed",
  location: "Location",
  photo: "Photos",
};

interface QueueSubmission {
  id?: string;
  bountyId: string;
  title: string;
  note: string;
  reward: number;
  placeId?: string;
}

interface QueueReport {
  id: string;
  placeId: string;
  type: string;
  message: string;
  createdAt?: string;
  bountyCreated: boolean;
}

function AdminPage() {
  const {
    user,
    signOut,
    bounties: localBounties,
    reports: localReports,
    scoutSubmissions: localSubmissions,
    approveSubmission: approveLocalSubmission,
    approveBounty: approveLocalBounty,
    resolveReport: resolveLocalReport,
    createBountyFromReport: createLocalBounty,
    syncFromApi,
  } = useAppStore();
  const [rawSection, setSection] = useHashSection(ADMIN_SECTIONS);
  const section = rawSection as Section;
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [reviewing, setReviewing] = useState<QueueSubmission | null>(null);
  const isAdmin = user?.role === "admin";
  const catalog = usePlacesCatalog();
  const { getById } = catalog;
  const [catalogTab, setCatalogTab] = useState<"category" | "neighborhood">("category");
  const admin = useAdminDashboard(isAdmin);
  const { data: apiOnline } = useApiHealth();

  if (!isAdmin) {
    return (
      <PortalAccessGate
        brand="Admin"
        title="Admin dashboard"
        description={`Moderation, account approvals, listings and scout operations for ${BRAND}.`}
        loginTo="/admin-login"
        loginLabel="Admin login"
        icon={Shield}
      />
    );
  }

  const data = admin.data;
  // With live data, the API is the source of truth; otherwise fall back to this device's demo state.
  const live = Boolean(data);
  const bountyById = new Map((data?.bounties ?? localBounties).map((b) => [b.id, b]));

  const submissions: QueueSubmission[] = live
    ? data!.submissions
        .filter((s) => s.status === "pending")
        .map((s) => {
          const bounty = bountyById.get(s.bountyId);
          return {
            id: s.id,
            bountyId: s.bountyId,
            note: s.note,
            title: bounty?.title ?? "Scout mission",
            reward: bounty?.reward ?? 0,
            placeId: bounty?.placeId,
          };
        })
    : localSubmissions
        .filter((s) => s.status === "pending")
        .map((s) => ({
          id: s.id,
          bountyId: s.bountyId,
          note: s.note,
          title: s.missionTitle,
          reward: s.reward,
          placeId: bountyById.get(s.bountyId)?.placeId,
        }));

  const reports: QueueReport[] = live
    ? data!.reports
    : localReports.map((r) => ({ ...r, bountyCreated: r.bountyCreated ?? false }));
  const applications: ApiRoleApplication[] = data?.roleApplications ?? [];
  const pendingPlaces = data?.stats.pendingPlaces ?? data?.pendingPlaces?.length ?? 0;
  const pendingEvents = (data?.pendingPlaces ?? []).filter((p) => p.kind === "event").length;
  const pendingVenues = Math.max(0, pendingPlaces - pendingEvents);
  const openBounties =
    data?.stats.openBounties ?? localBounties.filter((b) => b.status === "open").length;

  const queue = [
    {
      section: "#applications" as const,
      label: "Account applications",
      detail: "Businesses and organizers waiting for access",
      count: applications.length,
      icon: Users,
    },
    {
      section: "#listings" as const,
      label: "Listings to review",
      detail: "Places added by scouts, not yet public",
      count: pendingPlaces,
      icon: Landmark,
    },
    {
      section: "#submissions" as const,
      label: "Scout submissions",
      detail: "Completed missions waiting for approval",
      count: submissions.length,
      icon: ClipboardCheck,
    },
    {
      section: "#reports" as const,
      label: "Open reports",
      detail: "Problems reported by visitors",
      count: reports.length,
      icon: FileWarning,
    },
  ];
  const waiting = queue.reduce((sum, q) => sum + q.count, 0);

  const navItems: PortalNavItem[] = [
    { label: "Analysis", href: "#overview", icon: BarChart3, group: "Dashboard" },
    {
      label: "Applications",
      href: "#applications",
      icon: Users,
      badge: applications.length,
      group: "Moderation",
    },
    {
      label: "Submissions",
      href: "#submissions",
      icon: ClipboardCheck,
      badge: submissions.length,
      group: "Moderation",
    },
    {
      label: "Reports",
      href: "#reports",
      icon: FileWarning,
      badge: reports.length,
      group: "Moderation",
    },
    { label: "Reviews", href: "#reviews", icon: MessageSquareText, group: "Moderation" },
    { label: "Venues", href: "#listings", icon: Landmark, badge: pendingVenues, group: "Catalog" },
    {
      label: "Events",
      href: "#events",
      icon: CalendarDays,
      badge: pendingEvents,
      group: "Catalog",
    },
    { label: "Prices", href: "#prices", icon: Banknote, group: "Catalog" },
    { label: "Bounties", href: "#bounties", icon: Target, group: "Scouting" },
    { label: "Organizations", href: "#organizations", icon: Building2, group: "Directory" },
    { label: "Users", href: "#users", icon: UserRound, group: "Directory" },
  ];

  /** Runs an admin action with a busy state, error toast and data refresh. */
  const run = async (key: string, action: () => Promise<unknown>, success: string) => {
    setBusyKey(key);
    try {
      await action();
      toast.success(success);
      await admin.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusyKey(null);
    }
  };

  const approveApplication = (a: ApiRoleApplication) =>
    run(
      `app-${a.id}`,
      () => apiClient.approveRoleApplication(a.id),
      `${a.organizationName} approved — they can now sign in`,
    );
  const rejectApplication = (a: ApiRoleApplication) =>
    run(
      `app-${a.id}`,
      () => apiClient.rejectRoleApplication(a.id),
      `${a.organizationName} rejected`,
    );

  const approveSubmission = (s: QueueSubmission) =>
    run(
      `sub-${s.id ?? s.bountyId}`,
      async () => {
        if (live && s.id) {
          await apiClient.approveSubmission(s.id);
          await syncFromApi();
        } else if (s.id) approveLocalSubmission(s.id);
        else approveLocalBounty(s.bountyId);
      },
      `Submission approved · ${s.reward} ETB reward`,
    );

  const rejectSubmission = (s: QueueSubmission, note: string) =>
    run(
      `sub-${s.id ?? s.bountyId}`,
      async () => {
        if (!s.id) throw new Error("Rejecting needs the API. Refresh once it is online.");
        await apiClient.rejectSubmission(s.id, note);
        await syncFromApi();
      },
      "Submission sent back to the scout",
    );

  const resolveReport = (r: QueueReport) =>
    run(
      `rep-${r.id}`,
      async () => {
        if (live) await apiClient.resolveReport(r.id);
        else resolveLocalReport(r.id);
      },
      "Report resolved",
    );
  const sendScout = (r: QueueReport) =>
    run(
      `rep-${r.id}`,
      async () => {
        if (live) await apiClient.createReportBounty(r.id);
        else createLocalBounty(r.id, { placeId: r.placeId, type: r.type });
      },
      "Scout bounty created to re-check this place",
    );

  const placeName = (id?: string) => (id ? (getById(id)?.name ?? id) : undefined);

  /* ------------------------------ sections ------------------------------ */

  /* ------------------------------ analytics ------------------------------ */

  const allItems = catalog.allItems;
  const countBy = (keyOf: (d: (typeof allItems)[number]) => string): Datum[] => {
    const counts = new Map<string, number>();
    for (const d of allItems) counts.set(keyOf(d), (counts.get(keyOf(d)) ?? 0) + 1);
    return [...counts]
      .map(([label, value]) => ({ label, value }))
      .sort((x, y) => y.value - x.value);
  };
  const byCategory = countBy((d) => TYPE_LABELS[d.type]);
  const byNeighborhoodAll = countBy((d) => d.neighborhood || "Unknown");
  const byNeighborhood =
    byNeighborhoodAll.length > 10
      ? [
          ...byNeighborhoodAll.slice(0, 9),
          { label: "Other", value: byNeighborhoodAll.slice(9).reduce((t, d) => t + d.value, 0) },
        ]
      : byNeighborhoodAll;

  const trustCounts: Record<PriceTrust, number> = {
    verified: 0,
    owner_reported: 0,
    unverified: 0,
    stale: 0,
  };
  for (const d of allItems) for (const pr of d.prices ?? []) trustCounts[priceTrust(pr)] += 1;
  const trustData: Datum[] = (Object.keys(trustCounts) as PriceTrust[]).map((k) => ({
    label: PRICE_TRUST_LABEL[k],
    value: trustCounts[k],
  }));
  const pricedItems = allItems.filter((d) => (d.prices?.length ?? 0) > 0);
  const coverage = allItems.length ? (pricedItems.length / allItems.length) * 100 : 0;

  // Cheapest cost for one adult, only for listings that have real prices.
  const bandCounts = PRICE_BANDS.map((band) => ({ label: band.label, value: 0 }));
  for (const d of pricedItems) {
    const cost = cheapestPerPerson(d);
    const idx = PRICE_BANDS.findIndex((band) => cost <= band.max);
    bandCounts[idx === -1 ? PRICE_BANDS.length - 1 : idx].value += 1;
  }
  const costBands: Datum[] = [
    ...bandCounts,
    { label: "No price yet", value: allItems.length - pricedItems.length },
  ];

  const bounties = data?.bounties ?? localBounties;
  const pipeline: Datum[] = (["open", "claimed", "submitted", "approved"] as const).map((st) => ({
    label: st.charAt(0).toUpperCase() + st.slice(1),
    value: bounties.filter((bo) => bo.status === st).length,
  }));
  const rewardsOnOffer = bounties
    .filter((bo) => bo.status === "open")
    .reduce((t, bo) => t + (bo.reward ?? 0), 0);

  const topRated = catalog.destinations
    .filter(isRated)
    .sort((x, y) => y.rating - x.rating || y.reviewCount - x.reviewCount)
    .slice(0, 6);

  const overview = (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-24">
      <div className="xl:col-span-6">
        <StatCard
          label="Listings in the app"
          help="Places and events people can see, including the sample listings. Hover a column to see its category."
          value={allItems.length.toLocaleString("en-US")}
          note={`${pendingPlaces} awaiting review`}
        >
          <MiniColumns data={byCategory} unit="listings" />
        </StatCard>
      </div>
      <div className="xl:col-span-6">
        <StatCard
          label="Waiting for review"
          help="Applications, listings, scout submissions and reports that need an admin."
          value={waiting}
          note={waiting === 0 ? "All caught up" : "Across 4 queues"}
        >
          <MiniColumns
            data={queue.map((q) => ({ label: q.label, value: q.count }))}
            unit="waiting"
          />
        </StatCard>
      </div>
      <div className="xl:col-span-6">
        <StatCard
          label="Open scout bounties"
          help="Missions scouts can pick up, and where the rest are in the pipeline."
          value={openBounties}
          note={`${formatEtb(rewardsOnOffer)} on offer`}
        >
          <MiniColumns data={pipeline} unit="bounties" />
        </StatCard>
      </div>
      <div className="xl:col-span-6">
        <StatCard
          label="Price coverage"
          help="Share of listings with at least one price. Visitors need prices to plan a trip within budget."
          value={`${Math.round(coverage)}%`}
          note={`${trustCounts.verified} verified prices`}
        >
          <Meter percent={coverage} label="Listings with a price" />
        </StatCard>
      </div>

      <Card
        className="sm:col-span-2 xl:col-span-16"
        title={catalogTab === "category" ? "Listings by category" : "Listings by neighborhood"}
        extra={<span className="text-[var(--pc-text-3)]">{allItems.length} listings</span>}
      >
        <ColumnChart
          data={catalogTab === "category" ? byCategory : byNeighborhood}
          unit="listings"
        />
      </Card>

      <Card className="sm:col-span-2 xl:col-span-8" title="Price trust">
        <Donut data={trustData} colors={VIZ.series} centerLabel="Prices" unit="prices" />
      </Card>

      <Card className="sm:col-span-2 xl:col-span-10" title="Cost to visit, per person">
        <HBarChart data={costBands} unit="listings" />
      </Card>

      <Card className="sm:col-span-2 xl:col-span-14" title="Top rated places" bodyClassName="p-0">
        {topRated.length === 0 ? (
          <Empty icon={MapPin} text="No reviewed places yet." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[var(--pc-hover)] text-left text-[var(--pc-text)]">
                  <th className="px-4 py-2.5 font-medium">Place</th>
                  <th className="hidden px-4 py-2.5 font-medium md:table-cell">Category</th>
                  <th className="px-4 py-2.5 text-right font-medium">From</th>
                  <th className="px-4 py-2.5 text-right font-medium">Rating</th>
                  <th className="px-4 py-2.5 font-medium">Price status</th>
                </tr>
              </thead>
              <tbody>
                {topRated.map((d) => {
                  const from = fromPriceLabel(d.prices);
                  const trust = bestTrust(d.prices);
                  return (
                    <tr key={d.id} className="border-t border-[var(--pc-border-soft)]">
                      <td className="px-4 py-2.5">
                        <Link
                          to="/places/$id"
                          params={{ id: d.id }}
                          className="font-medium hover:text-[#1677ff]"
                        >
                          {d.name}
                        </Link>
                        <div className="text-xs text-[var(--pc-text-3)]">{d.neighborhood}</div>
                      </td>
                      <td className="hidden px-4 py-2.5 md:table-cell">{TYPE_LABEL[d.type]}</td>
                      <td className="px-4 py-2.5 text-right whitespace-nowrap tabular-nums">
                        {from ?? "—"}
                      </td>
                      <td className="px-4 py-2.5 text-right tabular-nums">
                        {d.rating.toFixed(1)}
                        <span className="ml-1 text-xs text-[var(--pc-text-3)]">
                          ({d.reviewCount})
                        </span>
                      </td>
                      <td className="px-4 py-2.5">
                        <Tag tone={trust ? TRUST_TONE[trust] : "default"}>
                          {trust ? PRICE_TRUST_LABEL[trust] : "No price"}
                        </Tag>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Card
        className="sm:col-span-2 xl:col-span-8"
        title="Needs your attention"
        bodyClassName="p-0"
        extra={
          <span className="text-[var(--pc-text-3)]">
            {waiting === 0 ? "All caught up" : `${waiting} waiting`}
          </span>
        }
      >
        <DataTable>
          <THead>
            <Th>Queue</Th>
            <Th className="text-right">Waiting</Th>
            <Th className="text-right">
              <span className="sr-only">Action</span>
            </Th>
          </THead>
          <tbody>
            {queue.map((q) => (
              <Tr key={q.section}>
                <Td>
                  <span className="flex items-center gap-2">
                    <q.icon
                      className={cn(
                        "h-4 w-4 shrink-0",
                        q.count > 0 ? "text-[#a97620]" : "text-[var(--pc-text-3)]",
                      )}
                    />
                    {q.label}
                  </span>
                </Td>
                <Td
                  className={cn(
                    "text-right font-semibold tabular-nums",
                    q.count === 0 && "text-[var(--pc-text-3)]",
                  )}
                >
                  {q.count}
                </Td>
                <Td className="text-right">
                  <button
                    type="button"
                    onClick={() => setSection(q.section)}
                    disabled={q.count === 0}
                    className="text-[#1677ff] hover:text-[#4096ff] disabled:cursor-default disabled:text-[var(--pc-border-strong)]"
                  >
                    Review
                  </button>
                </Td>
              </Tr>
            ))}
          </tbody>
        </DataTable>
      </Card>

      <Card
        className="sm:col-span-2 xl:col-span-10"
        title="Latest reports"
        bodyClassName="p-0"
        extra={
          reports.length > 0 && (
            <button
              type="button"
              onClick={() => setSection("#reports")}
              className="text-[#1677ff] hover:text-[#4096ff]"
            >
              View all
            </button>
          )
        }
      >
        {reports.length === 0 ? (
          <Empty icon={CheckCircle2} text="No open reports." />
        ) : (
          <DataTable>
            <THead>
              <Th>Type</Th>
              <Th>Place</Th>
              <Th>Message</Th>
              <Th className="text-right">When</Th>
            </THead>
            <tbody>
              {reports.slice(0, 4).map((r) => (
                <Tr key={r.id}>
                  <Td>
                    <TypeTag type={r.type} />
                  </Td>
                  <Td className="font-medium whitespace-nowrap">{placeName(r.placeId)}</Td>
                  <Td className="max-w-64 truncate text-[var(--pc-text-2)]">{r.message}</Td>
                  <Td className="text-right text-xs whitespace-nowrap text-[var(--pc-text-3)]">
                    {timeAgo(r.createdAt)}
                  </Td>
                </Tr>
              ))}
            </tbody>
          </DataTable>
        )}
      </Card>

      <Card className="sm:col-span-2 xl:col-span-6" title="System status" bodyClassName="p-0">
        <DataTable>
          <tbody>
            <StatusRow
              label="API"
              ok={Boolean(apiOnline)}
              value={apiOnline ? "Online" : "Unreachable"}
            />
            <StatusRow
              label="Admin data"
              ok={live}
              value={live ? "Live" : admin.isLoading ? "Loading…" : "Demo data"}
            />
            <Tr>
              <Td className="text-[var(--pc-text-2)]">Registered users</Td>
              <Td className="text-right font-medium tabular-nums">{data?.stats.users ?? "—"}</Td>
            </Tr>
            <Tr>
              <Td className="text-[var(--pc-text-2)]">Last updated</Td>
              <Td className="text-right font-medium">
                {admin.dataUpdatedAt ? timeAgo(new Date(admin.dataUpdatedAt).toISOString()) : "—"}
              </Td>
            </Tr>
          </tbody>
        </DataTable>
      </Card>
    </div>
  );

  const applicationsSection = (
    <SectionCard title="Account applications" count={applications.length}>
      {!live ? (
        <Empty icon={AlertTriangle} text="Applications need the API. Refresh once it is online." />
      ) : applications.length === 0 ? (
        <Empty icon={CheckCircle2} text="No applications waiting." />
      ) : (
        <PagedRows
          items={applications}
          label="applications"
          searchPlaceholder="Search applications"
          matches={(a, q) =>
            [a.organizationName, a.name, a.email, a.neighborhood ?? ""].some((v) =>
              v.toLowerCase().includes(q),
            )
          }
        >
          {(rows) => (
            <DataTable>
              <THead>
                <Th>Organization</Th>
                <Th>Type</Th>
                <Th>Applicant</Th>
                <Th className="hidden lg:table-cell">Neighborhood</Th>
                <Th className="hidden xl:table-cell">Notes</Th>
                <Th>Applied</Th>
                <Th className="text-right">Actions</Th>
              </THead>
              <tbody>
                {rows.map((a) => {
                  const busy = busyKey === `app-${a.id}`;
                  return (
                    <Tr key={a.id}>
                      <Td className="font-semibold">{a.organizationName}</Td>
                      <Td>
                        <Tag>
                          {a.requestedRole === "organizer" ? "Event organizer" : "Business"}
                        </Tag>
                      </Td>
                      <Td>
                        <div>{a.name}</div>
                        <div className="text-xs text-[var(--pc-text-3)]">
                          {a.email}
                          {a.phone ? ` · ${a.phone}` : ""}
                        </div>
                      </Td>
                      <Td className="hidden lg:table-cell">{a.neighborhood ?? "—"}</Td>
                      <Td className="hidden max-w-64 text-[var(--pc-text-2)] xl:table-cell">
                        {a.notes ? `“${a.notes}”` : "—"}
                      </Td>
                      <Td className="whitespace-nowrap text-[var(--pc-text-3)]">
                        {timeAgo(a.createdAt)}
                      </Td>
                      <ActionsTd>
                        <ConfirmButton
                          label="Reject"
                          title={`Reject ${a.organizationName}?`}
                          description="They won't get access, and will need to apply again."
                          confirmLabel="Reject application"
                          disabled={busy}
                          onConfirm={() => void rejectApplication(a)}
                        />
                        <PrimaryButton busy={busy} onClick={() => void approveApplication(a)}>
                          Approve
                        </PrimaryButton>
                      </ActionsTd>
                    </Tr>
                  );
                })}
              </tbody>
            </DataTable>
          )}
        </PagedRows>
      )}
    </SectionCard>
  );

  const listingsSection = (
    <section className={card}>
      <AdminListings kind="place" onChanged={() => void admin.refresh()} />
    </section>
  );

  const submissionsSection = (
    <SectionCard title="Scout submissions" count={submissions.length}>
      {submissions.length === 0 ? (
        <Empty icon={CheckCircle2} text="No submissions waiting." />
      ) : (
        <>
          <PagedRows
            items={submissions}
            label="submissions"
            searchPlaceholder="Search submissions"
            matches={(s, q) =>
              [s.title, s.note, placeName(s.placeId) ?? ""].some((v) => v.toLowerCase().includes(q))
            }
          >
            {(rows) => (
              <DataTable>
                <THead>
                  <Th>Mission</Th>
                  <Th>Place</Th>
                  <Th>Scout note</Th>
                  <Th className="text-right">Reward</Th>
                  <Th className="text-right">Actions</Th>
                </THead>
                <tbody>
                  {rows.map((s) => {
                    const key = `sub-${s.id ?? s.bountyId}`;
                    return (
                      <Tr key={key}>
                        <Td className="font-semibold">{s.title}</Td>
                        <Td className="whitespace-nowrap">
                          {s.placeId ? placeName(s.placeId) : "—"}
                        </Td>
                        <Td className="max-w-80 text-[var(--pc-text-2)]">
                          <span className="line-clamp-2">{s.note}</span>
                        </Td>
                        <Td className="text-right whitespace-nowrap tabular-nums">
                          {s.reward} ETB
                        </Td>
                        <ActionsTd>
                          <button
                            type="button"
                            onClick={() => setReviewing(s)}
                            className={DEFAULT_BTN}
                          >
                            Review
                          </button>
                          <PrimaryButton
                            busy={busyKey === key}
                            onClick={() => void approveSubmission(s)}
                          >
                            Approve
                          </PrimaryButton>
                        </ActionsTd>
                      </Tr>
                    );
                  })}
                </tbody>
              </DataTable>
            )}
          </PagedRows>
          <p className="px-6 py-3 text-xs text-[var(--pc-text-3)]">
            Approving records the reward for the scout. TeleBirr transfers are not sent
            automatically yet.
          </p>
        </>
      )}
    </SectionCard>
  );

  const reportsSection = (
    <SectionCard title="Reports" count={reports.length}>
      {reports.length === 0 ? (
        <Empty icon={CheckCircle2} text="No open reports." />
      ) : (
        <PagedRows
          items={reports}
          label="reports"
          searchPlaceholder="Search reports"
          matches={(r, q) =>
            [r.type, r.message, placeName(r.placeId) ?? ""].some((v) => v.toLowerCase().includes(q))
          }
        >
          {(rows) => (
            <DataTable>
              <THead>
                <Th>Type</Th>
                <Th>Place</Th>
                <Th>Message</Th>
                <Th>Reported</Th>
                <Th className="text-right">Actions</Th>
              </THead>
              <tbody>
                {rows.map((r) => {
                  const busy = busyKey === `rep-${r.id}`;
                  return (
                    <Tr key={r.id}>
                      <Td>
                        <TypeTag type={r.type} />
                      </Td>
                      <Td className="whitespace-nowrap">
                        <Link
                          to="/places/$id"
                          params={{ id: r.placeId }}
                          className="font-semibold hover:underline"
                        >
                          {placeName(r.placeId)}
                        </Link>
                      </Td>
                      <Td className="max-w-80 text-[var(--pc-text-2)]">{r.message}</Td>
                      <Td className="whitespace-nowrap text-[var(--pc-text-3)]">
                        {timeAgo(r.createdAt)}
                      </Td>
                      <ActionsTd>
                        <button
                          type="button"
                          disabled={busy || r.bountyCreated}
                          onClick={() => void sendScout(r)}
                          className={DEFAULT_BTN}
                        >
                          {r.bountyCreated ? "Scout sent" : "Send a scout"}
                        </button>
                        <PrimaryButton busy={busy} onClick={() => void resolveReport(r)}>
                          Resolve
                        </PrimaryButton>
                      </ActionsTd>
                    </Tr>
                  );
                })}
              </tbody>
            </DataTable>
          )}
        </PagedRows>
      )}
    </SectionCard>
  );

  const sections: Record<Section, ReactNode> = {
    "#overview": overview,
    "#applications": applicationsSection,
    "#listings": listingsSection,
    "#events": (
      <section className={card}>
        <AdminListings kind="event" onChanged={() => void admin.refresh()} />
      </section>
    ),
    "#bounties": (
      <section className={card}>
        <AdminBounties onChanged={() => void admin.refresh()} />
      </section>
    ),
    "#reviews": (
      <section className={card}>
        <AdminReviews />
      </section>
    ),
    "#prices": (
      <section className={`${card} p-6`}>
        <AdminPrices />
      </section>
    ),
    "#organizations": (
      <section className={card}>
        <AdminOrganizations />
      </section>
    ),
    "#users": (
      <section className={card}>
        <AdminUsers />
      </section>
    ),
    "#submissions": submissionsSection,
    "#reports": reportsSection,
  };

  return (
    <PortalDashboardShell
      brand="Admin"
      title={SECTION_META[section].title}
      subtitle={SECTION_META[section].description}
      userName={user.name}
      userEmail={user.email}
      icon={Shield}
      navItems={navItems}
      activeHref={section}
      onNavigate={(item) => setSection(item.href as Section)}
      onSignOut={() => {
        signOut();
        toast.success("Signed out");
      }}
      actions={
        <>
          {section === "#overview" && (
            <Segmented
              label="Chart breakdown"
              value={catalogTab}
              onChange={setCatalogTab}
              options={[
                { value: "category", label: "Category" },
                { value: "neighborhood", label: "Neighborhood" },
              ]}
            />
          )}
          <button
            type="button"
            onClick={() => void admin.refresh()}
            disabled={admin.isFetching}
            className={DEFAULT_BTN}
          >
            <RefreshCw className={cn("h-4 w-4", admin.isFetching && "animate-spin")} />
            {admin.isFetching ? "Refreshing…" : "Refresh"}
          </button>
        </>
      }
    >
      {admin.isError && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#f0dcb0] bg-[#f8f0de] px-4 py-2.5 text-sm text-[#7a5418]">
          <span>
            Couldn't load live admin data
            {admin.error instanceof Error ? ` (${admin.error.message})` : ""}. Showing this device's
            demo data.
          </span>
          <button type="button" onClick={() => void admin.refresh()} className="font-semibold">
            Try again
          </button>
        </div>
      )}
      {sections[section]}
      <SubmissionReviewDialog
        submission={reviewing && { ...reviewing, placeName: placeName(reviewing.placeId) }}
        canReject={live && Boolean(reviewing?.id)}
        busy={reviewing ? busyKey === `sub-${reviewing.id ?? reviewing.bountyId}` : false}
        onClose={() => setReviewing(null)}
        onApprove={async () => {
          if (reviewing) await approveSubmission(reviewing);
          setReviewing(null);
        }}
        onReject={async (note) => {
          if (reviewing) await rejectSubmission(reviewing, note);
          setReviewing(null);
        }}
      />
    </PortalDashboardShell>
  );
}

/* ------------------------------ building blocks ------------------------------ */

function SectionCard({
  title,
  count,
  countLabel = "waiting",
  children,
}: {
  title: string;
  count: number;
  countLabel?: string;
  children: ReactNode;
}) {
  return (
    <section className={card}>
      <div className="flex min-h-14 flex-wrap items-center justify-between gap-3 border-b border-[var(--pc-border-soft)] px-6">
        <h2 className="text-base font-semibold">{title}</h2>
        <Tag tone={count > 0 ? "warning" : "default"}>
          {count} {countLabel}
        </Tag>
      </div>
      <div>{children}</div>
    </section>
  );
}

type TagTone = "default" | "success" | "info" | "warning";
const TAG_TONE: Record<TagTone, string> = {
  default: "border-[var(--pc-border)] bg-[var(--pc-bg)] text-[var(--pc-text-2)]",
  success: "border-[#cfe5dc] bg-[#e7f2ee] text-[#2f7d62]",
  info: "border-[#cfe1ff] bg-[#e9f2ff] text-[#1677ff]",
  warning: "border-[#f0dcb0] bg-[#f8f0de] text-[#a97620]",
};

/** Ant-style tag. */
function Tag({ tone = "default", children }: { tone?: TagTone; children: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-block shrink-0 rounded border px-[7px] text-xs leading-5 whitespace-nowrap",
        TAG_TONE[tone],
      )}
    >
      {children}
    </span>
  );
}

const DEFAULT_BTN =
  "inline-flex h-8 items-center justify-center gap-2 rounded-md border border-[var(--pc-border)] bg-[var(--pc-surface)] px-[15px] text-sm text-[var(--pc-text)] transition-colors hover:border-[#1677ff] hover:text-[#1677ff] disabled:cursor-not-allowed disabled:opacity-50";

function StatusRow({ label, ok, value }: { label: string; ok: boolean; value: string }) {
  return (
    <Tr>
      <Td className="text-[var(--pc-text-2)]">{label}</Td>
      <Td className="text-right font-medium">
        <span className="inline-flex items-center gap-2">
          <span
            className={cn("h-2 w-2 rounded-full", ok ? "bg-[#2f7d62]" : "bg-[#a97620]")}
            aria-hidden
          />
          {value}
        </span>
      </Td>
    </Tr>
  );
}

function TypeTag({ type }: { type: string }) {
  return (
    <span>
      <Tag tone="warning">
        {REPORT_TYPE_LABEL[type] ?? type.charAt(0).toUpperCase() + type.slice(1)}
      </Tag>
    </span>
  );
}

function Empty({ icon: Icon, text }: { icon: LucideIcon; text: string }) {
  return (
    <div className="flex flex-col items-center gap-2 py-10 text-center text-sm text-[var(--pc-text-3)]">
      <Icon className="h-8 w-8 text-[var(--pc-border-strong)]" />
      {text}
    </div>
  );
}

function PrimaryButton({
  busy,
  onClick,
  children,
}: {
  busy: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={busy}
      className="inline-flex h-8 min-w-20 items-center justify-center gap-2 rounded-md bg-[#1677ff] px-[15px] text-sm text-white shadow-[0_2px_0_rgb(5_145_255/10%)] transition-colors hover:bg-[#4096ff] disabled:opacity-60"
    >
      {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
      {children}
    </button>
  );
}

/** Secondary button that asks for confirmation before a destructive action. */
function ConfirmButton({
  label,
  title,
  description,
  confirmLabel,
  disabled,
  onConfirm,
}: {
  label: string;
  title: string;
  description: string;
  confirmLabel: string;
  disabled?: boolean;
  onConfirm: () => void;
}) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <button type="button" disabled={disabled} className={DEFAULT_BTN}>
          {label}
        </button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            className="bg-[#c63a28] text-white hover:bg-[#d9533f]"
          >
            {confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

/** Every listing's prices, editable by an admin (saved as verified). */
function AdminPrices() {
  const places = useQuery({
    queryKey: ["admin-all-places"],
    queryFn: async () => (await apiClient.getMyPlaces()).places,
  });
  if (places.isLoading) return <p className="text-sm text-[var(--pc-text-3)]">Loading listings…</p>;
  if (places.isError)
    return <p className="text-sm text-destructive">Couldn't load listings. Is the API running?</p>;
  const sorted = [...(places.data ?? [])].sort((a, b) => a.name.localeCompare(b.name));
  return <PriceManager places={sorted} />;
}
