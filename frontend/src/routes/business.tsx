import { createFileRoute, Link } from "@tanstack/react-router";
import { LogOut, Store } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { ManageListingsPanel } from "@/components/portal/ManageListingsPanel";
import { RoleLoginPanel } from "@/components/RoleLoginPanel";
import { ResponsiveLayout, WebPageShell, WebStatCard, webCard } from "@/components/web/layout";
import { useAppStore } from "@/hooks/use-app-store";
import { usePlacesCatalog } from "@/lib/places-catalog";

export const Route = createFileRoute("/business")({
  component: BusinessPage,
  head: () => ({ meta: [{ title: "Business — TRIP" }] }),
});

function BusinessPage() {
  const { user, signOut, businessListings, updateBusinessListing } = useAppStore();
  const isBusiness = user?.role === "business";

  if (!isBusiness) {
    const loginWeb = (
      <WebPageShell title="Business portal" subtitle="For verified business owners only">
        <RoleLoginPanel portal="business" variant="web" />
      </WebPageShell>
    );
    const loginMobile = (
      <AppShell hideNav>
        <div className="px-4 py-8">
          <RoleLoginPanel portal="business" />
        </div>
      </AppShell>
    );
    return <ResponsiveLayout web={loginWeb} mobile={loginMobile} />;
  }

  const { getById } = usePlacesCatalog();
  const listing = businessListings[0];
  const place = listing ? getById(listing.placeId) : null;

  const signOutBtn = (
    <button
      type="button"
      onClick={() => {
        signOut();
        toast.success("Signed out");
      }}
      className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold ring-1 ring-[var(--web-border)]"
    >
      <LogOut className="h-4 w-4" />
      Sign out
    </button>
  );

  if (!listing || !place) {
    return (
      <ResponsiveLayout
        web={
          <WebPageShell title="Business dashboard" subtitle={user.email} headerExtra={signOutBtn}>
            <ManageListingsPanel mode="business" role="business" variant="web" />
          </WebPageShell>
        }
        mobile={
          <AppShell hideNav>
            <header className="px-5 pt-6">
              <h1 className="font-display text-2xl font-bold">Business</h1>
              <button type="button" onClick={() => signOut()} className="text-xs text-primary">
                Sign out
              </button>
            </header>
            <div className="px-4 pb-8">
              <ManageListingsPanel mode="business" role="business" variant="card" />
            </div>
          </AppShell>
        }
      />
    );
  }

  const listings = (
    <div className="mb-8">
      <ManageListingsPanel mode="business" role="business" variant="web" />
    </div>
  );

  const controls = (
    <div className="mx-auto max-w-lg space-y-4">
      <ToggleRow
        label="Open now"
        on={listing.isOpen}
        onToggle={() => {
          updateBusinessListing(listing.placeId, { isOpen: !listing.isOpen });
          toast.success("Status updated");
        }}
        variant="web"
      />
      <Field label="Crowd level" variant="web">
        <select
          value={listing.crowd}
          onChange={(e) =>
            updateBusinessListing(listing.placeId, {
              crowd: e.target.value as typeof listing.crowd,
            })
          }
          className="w-full rounded-xl border border-[var(--web-border)] bg-white px-3 py-2 text-sm"
        >
          <option value="quiet">Quiet</option>
          <option value="lively">Lively</option>
          <option value="packed">Packed</option>
        </select>
      </Field>
      <Field label="Power" variant="web">
        <select
          value={listing.powerStatus}
          onChange={(e) =>
            updateBusinessListing(listing.placeId, {
              powerStatus: e.target.value as typeof listing.powerStatus,
            })
          }
          className="w-full rounded-xl border border-[var(--web-border)] bg-white px-3 py-2 text-sm"
        >
          <option value="on">On</option>
          <option value="off">Off</option>
          <option value="unknown">Unknown</option>
        </select>
      </Field>
      <Field label="WiFi" variant="web">
        <select
          value={listing.wifiStatus}
          onChange={(e) =>
            updateBusinessListing(listing.placeId, {
              wifiStatus: e.target.value as typeof listing.wifiStatus,
            })
          }
          className="w-full rounded-xl border border-[var(--web-border)] bg-white px-3 py-2 text-sm"
        >
          <option value="on">On</option>
          <option value="off">Off</option>
          <option value="unknown">Unknown</option>
        </select>
      </Field>
      <button
        type="button"
        onClick={() => toast.info("Response saved to guidance queue")}
        className="w-full rounded-xl border border-dashed border-[var(--web-border)] py-3 text-sm text-[var(--web-muted)]"
      >
        Respond to guidance & reviews
      </button>
    </div>
  );

  const mobileControls = (
    <div className="space-y-3">
      <ToggleRow
        label="Open now"
        on={listing.isOpen}
        onToggle={() => {
          updateBusinessListing(listing.placeId, { isOpen: !listing.isOpen });
          toast.success("Updated");
        }}
      />
      <Field label="Crowd level">
        <select
          value={listing.crowd}
          onChange={(e) =>
            updateBusinessListing(listing.placeId, {
              crowd: e.target.value as typeof listing.crowd,
            })
          }
          className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
        >
          <option value="quiet">Quiet</option>
          <option value="lively">Lively</option>
          <option value="packed">Packed</option>
        </select>
      </Field>
      <Field label="Power">
        <select
          value={listing.powerStatus}
          onChange={(e) =>
            updateBusinessListing(listing.placeId, {
              powerStatus: e.target.value as typeof listing.powerStatus,
            })
          }
          className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
        >
          <option value="on">On</option>
          <option value="off">Off</option>
          <option value="unknown">Unknown</option>
        </select>
      </Field>
      <Field label="WiFi">
        <select
          value={listing.wifiStatus}
          onChange={(e) =>
            updateBusinessListing(listing.placeId, {
              wifiStatus: e.target.value as typeof listing.wifiStatus,
            })
          }
          className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
        >
          <option value="on">On</option>
          <option value="off">Off</option>
          <option value="unknown">Unknown</option>
        </select>
      </Field>
    </div>
  );

  const web = (
    <WebPageShell title="Business dashboard" subtitle={place.name} headerExtra={signOutBtn}>
      <div className={`${webCard} mb-6 flex items-center gap-3 p-4`}>
        <Store className="h-5 w-5 text-[var(--web-tan)]" />
        <div>
          <p className="font-semibold text-[var(--web-brown-dark)]">{user.name}</p>
          <p className="text-xs text-[var(--web-muted)]">{user.email}</p>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <WebStatCard label="Views" value={listing.views} />
        <WebStatCard label="Navigations" value={listing.navigations} />
        <WebStatCard label="Check-ins" value={listing.checkIns} />
      </div>
      {listings}
      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <div>{controls}</div>
        <div className={`${webCard} overflow-hidden`}>
          <img src={place.image} alt="" className="aspect-video w-full object-cover" />
          <div className="p-4">
            <h2 className="font-display text-lg font-bold text-[var(--web-brown-dark)]">{place.name}</h2>
            <p className="text-sm text-[var(--web-muted)]">{place.neighborhood} · {place.tagline}</p>
            <Link
              to="/places/$id"
              params={{ id: place.id }}
              className="mt-3 inline-block text-sm font-semibold text-[var(--web-tan)]"
            >
              View public listing →
            </Link>
          </div>
        </div>
      </div>
    </WebPageShell>
  );

  const mobile = (
    <AppShell hideNav>
      <header className="flex items-center justify-between px-5 pt-6">
        <div>
          <h1 className="font-display text-2xl font-bold">Business</h1>
          <p className="text-sm text-muted-foreground">{place.name}</p>
        </div>
        <button type="button" onClick={() => signOut()} className="text-xs font-semibold text-primary">
          Sign out
        </button>
      </header>
      <div className="mx-4 mt-4 grid grid-cols-3 gap-2">
        <Stat label="Views" value={listing.views} />
        <Stat label="Navigations" value={listing.navigations} />
        <Stat label="Check-ins" value={listing.checkIns} />
      </div>
      <section className="mt-6 px-4 pb-8">{mobileControls}</section>
    </AppShell>
  );

  return <ResponsiveLayout web={web} mobile={mobile} />;
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl bg-card p-3 ring-1 ring-border text-center">
      <p className="font-display text-xl font-bold">{value}</p>
      <p className="text-[10px] uppercase text-muted-foreground">{label}</p>
    </div>
  );
}

function ToggleRow({
  label,
  on,
  onToggle,
  variant,
}: {
  label: string;
  on: boolean;
  onToggle: () => void;
  variant?: "web";
}) {
  const cls = variant === "web" ? webCard : "rounded-xl bg-card ring-1 ring-border";
  return (
    <label className={`${cls} flex items-center justify-between p-4`}>
      <span className="text-sm font-medium">{label}</span>
      <input type="checkbox" checked={on} onChange={onToggle} />
    </label>
  );
}

function Field({
  label,
  children,
  variant,
}: {
  label: string;
  children: React.ReactNode;
  variant?: "web";
}) {
  const cls = variant === "web" ? webCard : "rounded-xl bg-card ring-1 ring-border";
  return (
    <div className={`${cls} p-4`}>
      <p className="mb-2 text-xs font-semibold text-muted-foreground">{label}</p>
      {children}
    </div>
  );
}
