import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Bookmark, Settings, MapPin, Star, History, LogOut } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { AuthForm } from "@/components/AuthForm";
import { ResponsiveLayout, WebPageShell, WebStatCard, webCard } from "@/components/web/layout";
import { WebPlaceRow } from "@/components/web/WebPlaceRow";
import { usePlacesCatalog } from "@/lib/places-catalog";
import { PlaceCard } from "@/components/PlaceCard";
import { useAppStore } from "@/hooks/use-app-store";
import { useI18n } from "@/i18n/context";

export const Route = createFileRoute("/profile")({
  component: ProfilePage,
  head: () => ({ meta: [{ title: "Your profile — Addis Compass" }] }),
});

function ProfilePage() {
  const {
    user,
    signIn,
    signOut,
    savedPlaceIds,
    recentPlaceIds,
    reviews,
    scoutSubmissions,
    navFeedback,
    checkIns,
    notifications,
  } = useAppStore();
  const { t } = useI18n();
  const navigate = useNavigate();
  const { allItems, getById } = usePlacesCatalog();

  const saved = allItems.filter((d) => savedPlaceIds.includes(d.id));
  const recent = recentPlaceIds
    .map((id) => getById(id))
    .filter((d): d is NonNullable<typeof d> => Boolean(d));

  const neighborhoods = user
    ? [user.neighborhood, ...new Set(recent.map((d) => d.neighborhood))].filter(
        (n, i, arr) => arr.indexOf(n) === i,
      )
    : [];

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const menu = [
    {
      icon: Bookmark,
      label: "Saved places",
      count: saved.length,
      action: () => scrollTo("saved"),
    },
    {
      icon: History,
      label: "Recently visited",
      count: recent.length,
      action: () => scrollTo("recent"),
    },
    {
      icon: Star,
      label: "Your reviews",
      count: reviews.length,
      action: () => scrollTo("reviews"),
    },
    {
      icon: MapPin,
      label: "Your neighborhoods",
      count: neighborhoods.length,
      action: () => toast.info(neighborhoods.join(", ") || "Sign in to track neighborhoods"),
    },
    {
      icon: Settings,
      label: t("settings"),
      action: () => navigate({ to: "/settings" }),
    },
    {
      icon: Settings,
      label: "Business dashboard",
      action: () => navigate({ to: "/business" }),
    },
    {
      icon: Settings,
      label: "Admin dashboard",
      action: () => navigate({ to: "/admin" }),
    },
    {
      icon: LogOut,
      label: user ? t("signOut") : t("signIn"),
      action: () => {
        if (user) {
          signOut();
          toast.success("Signed out");
        } else {
          void signIn("customer").then(() => toast.success("Welcome back!"));
        }
      },
    },
  ];

  const scoutPts = 340 + scoutSubmissions.length * 20;

  const web = (
    <WebPageShell
      title={user?.name ?? "Your profile"}
      subtitle={user ? `${user.role} · ${user.neighborhood}` : "Sign in to save places and track trips"}
      headerExtra={
        user ? (
          <button
            type="button"
            onClick={() => {
              signOut();
              toast.success("Signed out");
            }}
            className="rounded-full bg-white px-4 py-2 text-sm font-semibold ring-1 ring-[var(--web-border)]"
          >
            Sign out
          </button>
        ) : (
          <button
            type="button"
            onClick={() => void signIn("customer").then(() => toast.success("Welcome!"))}
            className="rounded-full bg-[var(--web-olive)] px-4 py-2 text-sm font-semibold text-white"
          >
            Quick sign in
          </button>
        )
      }
    >
      {!user && (
        <div className="mb-6 max-w-md">
          <AuthForm />
        </div>
      )}
      <div className="grid grid-cols-3 gap-3">
        <WebStatCard label="Routes" value={navFeedback.length} />
        <WebStatCard label="Saved" value={saved.length} />
        <WebStatCard label="Scout pts" value={scoutPts} />
      </div>
      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        <aside className={`${webCard} h-fit p-4 lg:col-span-1`}>
          <nav className="space-y-1">
            {menu.map((m) => (
              <button
                key={m.label}
                type="button"
                onClick={() => m.action?.()}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-[var(--web-brown-dark)] hover:bg-[var(--web-bg)]"
              >
                <m.icon className="h-4 w-4 text-[var(--web-muted)]" />
                <span className="flex-1">{m.label}</span>
                {m.count !== undefined && (
                  <span className="text-xs text-[var(--web-muted)]">{m.count}</span>
                )}
              </button>
            ))}
          </nav>
        </aside>
        <div className="space-y-8 lg:col-span-2">
          <section id="saved">
            <h2 className="mb-4 font-display text-xl font-bold text-[var(--web-brown-dark)]">Saved</h2>
            {saved.length === 0 ? (
              <p className={`${webCard} p-4 text-sm text-[var(--web-muted)]`}>No saved places yet.</p>
            ) : (
              <div className="grid gap-3">
                {saved.map((d) => (
                  <WebPlaceRow key={d.id} place={d} />
                ))}
              </div>
            )}
          </section>
          <section id="recent">
            <h2 className="mb-4 font-display text-xl font-bold text-[var(--web-brown-dark)]">
              Recently visited
            </h2>
            {recent.length === 0 ? (
              <p className={`${webCard} p-4 text-sm text-[var(--web-muted)]`}>No recent visits yet.</p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {recent.slice(0, 6).map((d) => (
                  <WebPlaceRow key={d.id} place={d} />
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </WebPageShell>
  );

  const mobile = (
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
              type="button"
              onClick={() => {
                signOut();
                toast.success("Signed out");
              }}
              className="rounded-xl bg-secondary px-3 py-2 text-xs font-semibold"
            >
              Sign out
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                void signIn("customer").then(() => toast.success("Welcome to Addis Compass!"));
              }}
              className="rounded-xl bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground"
            >
              Quick sign in
            </button>
          )}
        </div>
      </header>

      {!user && (
        <div className="mx-4 mt-4">
          <AuthForm />
        </div>
      )}

      <div className="mx-4 mt-5 grid grid-cols-3 gap-2 rounded-2xl bg-card p-4 text-center shadow-sm ring-1 ring-border">
        <div>
          <p className="font-display text-xl font-bold">{navFeedback.length}</p>
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Routes</p>
        </div>
        <div className="border-x border-border">
          <p className="font-display text-xl font-bold">{saved.length}</p>
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Saved</p>
        </div>
        <div>
          <p className="font-display text-xl font-bold">{340 + scoutSubmissions.length * 20}</p>
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Scout pts</p>
        </div>
      </div>

      <section id="saved" className="mt-6 scroll-mt-6 px-4">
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

      <section id="recent" className="mt-6 scroll-mt-6 px-4">
        <h2 className="mb-3 font-display text-lg font-bold">Recently visited</h2>
        {recent.length === 0 ? (
          <p className="rounded-xl bg-card p-4 text-sm text-muted-foreground ring-1 ring-border">
            Places you open will appear here.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
            {recent.slice(0, 6).map((d) => (
              <PlaceCard key={d.id} d={d} />
            ))}
          </div>
        )}
      </section>

      <section id="reviews" className="mt-6 scroll-mt-6 px-4">
        <h2 className="mb-3 font-display text-lg font-bold">Your reviews</h2>
        {reviews.length === 0 ? (
          <p className="rounded-xl bg-card p-4 text-sm text-muted-foreground ring-1 ring-border">
            No reviews yet. Add one from a place page.
          </p>
        ) : (
          <div className="space-y-2">
            {reviews.slice(0, 5).map((r) => {
              const place = getById(r.placeId);
              return (
                <Link
                  key={`${r.placeId}-${r.createdAt}`}
                  to="/places/$id"
                  params={{ id: r.placeId }}
                  className="block rounded-xl bg-card p-3 ring-1 ring-border transition hover:bg-secondary/50"
                >
                  <p className="text-xs text-muted-foreground">{place?.name ?? r.placeId}</p>
                  <p className="text-sm font-semibold">
                    {r.rating}★ · {r.author}
                  </p>
                  <p className="text-sm">{r.text}</p>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      <section className="mt-6 px-4">
        <h2 className="mb-3 font-display text-lg font-bold">Notifications</h2>
        <div className="space-y-2">
          {notifications.slice(0, 3).map((n) => (
            <div key={n.id} className={`rounded-xl p-3 text-sm ring-1 ring-border ${n.read ? "bg-card" : "bg-primary/5"}`}>
              <p className="font-semibold">{n.title}</p>
              <p className="text-muted-foreground">{n.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-6 px-4">
        <h2 className="mb-3 font-display text-lg font-bold">Check-ins ({checkIns.length})</h2>
        {checkIns.length === 0 ? (
          <p className="text-sm text-muted-foreground">No check-ins yet.</p>
        ) : (
          checkIns.slice(0, 3).map((c) => (
            <p key={c.createdAt} className="text-sm">
              {getById(c.placeId)?.name} · {new Date(c.createdAt).toLocaleDateString()}
            </p>
          ))
        )}
      </section>

      <section className="mt-6 px-4 pb-6">
        <div className="overflow-hidden rounded-2xl bg-card shadow-sm ring-1 ring-border">
          {menu.map((m, i) => (
            <button
              key={m.label}
              type="button"
              onClick={() => m.action?.()}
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

  return <ResponsiveLayout web={web} mobile={mobile} />;
}
