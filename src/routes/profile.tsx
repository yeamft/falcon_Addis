import { createFileRoute } from "@tanstack/react-router";
import { Bookmark, Settings, MapPin, Star, History, LogOut } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { allItems } from "@/lib/mock-data";
import { PlaceCard } from "@/components/PlaceCard";
import { useMvpStore } from "@/hooks/use-mvp-store";

export const Route = createFileRoute("/profile")({
  component: ProfilePage,
  head: () => ({ meta: [{ title: "Your profile — Addis Compass" }] }),
});

const menu = [
  { icon: Bookmark, label: "Saved places", count: 12 },
  { icon: History, label: "Recently visited", count: 24 },
  { icon: Star, label: "Your reviews", count: 6 },
  { icon: MapPin, label: "Your neighborhoods", count: 3 },
  { icon: Settings, label: "Settings" },
  { icon: LogOut, label: "Sign out" },
];

function ProfilePage() {
  const { user, signIn, signOut, savedPlaceIds, reviews, scoutSubmissions } = useMvpStore();
  const saved = allItems.filter((d) => savedPlaceIds.includes(d.id));

  return (
    <AppShell>
      <header className="px-5 pt-6">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary text-2xl font-bold text-primary-foreground">
              {(user?.name?.[0] ?? "G").toUpperCase()}
            </div>
            <div>
              <h1 className="font-display text-xl font-bold">{user?.name ?? "Guest"}</h1>
              <p className="text-sm text-muted-foreground">
                Local Guide · {user?.neighborhood ?? "Addis Ababa"}
              </p>
            </div>
          </div>
          {user ? (
            <button
              onClick={signOut}
              className="rounded-xl bg-secondary px-3 py-2 text-xs font-semibold"
            >
              Sign out
            </button>
          ) : (
            <button
              onClick={() => signIn({ name: "Abel T.", neighborhood: "Bole" })}
              className="rounded-xl bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground"
            >
              Sign in
            </button>
          )}
        </div>
      </header>

      <div className="mx-4 mt-5 grid grid-cols-3 gap-2 rounded-2xl bg-card p-4 shadow-sm ring-1 ring-border text-center">
        <div>
          <p className="font-display text-xl font-bold">47</p>
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
            Routes
          </p>
        </div>
        <div className="border-x border-border">
          <p className="font-display text-xl font-bold">{saved.length}</p>
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
            Saved
          </p>
        </div>
        <div>
          <p className="font-display text-xl font-bold">{340 + scoutSubmissions.length * 20}</p>
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
            Scout pts
          </p>
        </div>
      </div>

      <section className="mt-6 px-4">
        <h2 className="mb-3 font-display text-lg font-bold">Saved</h2>
        {saved.length === 0 ? (
          <p className="rounded-xl bg-card p-4 text-sm text-muted-foreground ring-1 ring-border">
            No saved places yet. Open any place and tap Save.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
            {saved.map((d) => (
              <PlaceCard key={d.id} d={d} />
            ))}
          </div>
        )}
      </section>

      <section className="mt-6 px-4">
        <h2 className="mb-3 font-display text-lg font-bold">Your reviews</h2>
        {reviews.length === 0 ? (
          <p className="rounded-xl bg-card p-4 text-sm text-muted-foreground ring-1 ring-border">
            No reviews yet. Add one from a place page.
          </p>
        ) : (
          <div className="space-y-2">
            {reviews.slice(0, 3).map((r) => (
              <div key={`${r.placeId}-${r.createdAt}`} className="rounded-xl bg-card p-3 ring-1 ring-border">
                <p className="text-xs text-muted-foreground">{r.placeId}</p>
                <p className="text-sm font-semibold">{r.rating}★</p>
                <p className="text-sm">{r.text}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="mt-6 px-4 pb-6">
        <div className="overflow-hidden rounded-2xl bg-card shadow-sm ring-1 ring-border">
          {menu.map((m, i) => (
            <button
              key={m.label}
              className={`flex w-full items-center gap-3 px-4 py-3.5 text-left text-sm transition hover:bg-secondary ${
                i !== menu.length - 1 ? "border-b border-border" : ""
              }`}
            >
              <m.icon className="h-4 w-4 text-muted-foreground" />
              <span className="flex-1 font-medium">{m.label}</span>
              {m.count !== undefined && (
                <span className="text-xs text-muted-foreground">{m.count}</span>
              )}
            </button>
          ))}
        </div>
      </section>
    </AppShell>
  );
}
