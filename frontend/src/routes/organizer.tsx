import { createFileRoute, Link } from "@tanstack/react-router";
import { Calendar, LogOut } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { ManageListingsPanel } from "@/components/portal/ManageListingsPanel";
import { RoleLoginPanel } from "@/components/RoleLoginPanel";
import { ResponsiveLayout, WebPageShell } from "@/components/web/layout";
import { useAppStore } from "@/hooks/use-app-store";

export const Route = createFileRoute("/organizer")({
  component: OrganizerPage,
  head: () => ({ meta: [{ title: "Event organizer — TRIP" }] }),
});

function OrganizerPage() {
  const { user, signOut } = useAppStore();
  const isOrganizer = user?.role === "organizer";

  if (!isOrganizer) {
    return (
      <ResponsiveLayout
        web={
          <WebPageShell title="Event organizer portal" subtitle="Create and manage public events">
            <RoleLoginPanel portal="organizer" variant="web" />
          </WebPageShell>
        }
        mobile={
          <AppShell hideNav>
            <div className="px-4 py-8">
              <RoleLoginPanel portal="organizer" />
            </div>
          </AppShell>
        }
      />
    );
  }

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

  const content = (
    <>
      <div className="mb-6 flex items-center gap-3 rounded-2xl bg-gradient-to-br from-[var(--web-brown)] to-[var(--web-olive)] p-5 text-white">
        <Calendar className="h-10 w-10 opacity-90" />
        <div>
          <p className="text-xs uppercase opacity-80">Organizer</p>
          <p className="font-display text-xl font-bold">{user.name}</p>
          <p className="text-sm opacity-90">{user.email}</p>
        </div>
      </div>
      <ManageListingsPanel mode="organizer" role="organizer" variant="web" />
      <Link to="/events" className="mt-6 inline-block text-sm font-semibold text-[var(--web-tan)]">
        View public events calendar →
      </Link>
    </>
  );

  return (
    <ResponsiveLayout
      web={
        <WebPageShell title="Event organizer" subtitle="Publish events to TRIP Discover" headerExtra={signOutBtn}>
          {content}
        </WebPageShell>
      }
      mobile={
        <AppShell hideNav>
          <header className="flex items-center justify-between px-5 pt-6">
            <h1 className="font-display text-2xl font-bold">Organizer</h1>
            <button type="button" onClick={() => signOut()} className="text-xs text-primary">
              Sign out
            </button>
          </header>
          <div className="px-4 pb-8">
            <ManageListingsPanel mode="organizer" role="organizer" variant="card" />
          </div>
        </AppShell>
      }
    />
  );
}
