import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Sparkles, MapPin, ShieldCheck, TrendingUp, Trophy } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { ResponsiveLayout, WebPageShell, webCard } from "@/components/web/layout";
import { useAppStore } from "@/hooks/use-app-store";
import { useI18n } from "@/i18n/context";
import { ManageListingsPanel } from "@/components/portal/ManageListingsPanel";
import { ScoutPlacesBrowse } from "@/components/portal/ScoutPlacesBrowse";
import { scoutLeaderboard } from "@/lib/bounties";
import { DEMO_SCOUT } from "@/lib/api-client";

export const Route = createFileRoute("/scout")({
  component: ScoutPage,
});

function ScoutPage() {
  const { user, bounties, claimBounty, submitBounty, scoutSubmissions, signIn } = useAppStore();
  const { t, lang } = useI18n();
  const [selectedId, setSelectedId] = useState(bounties[0]?.id ?? "");
  const [note, setNote] = useState("");

  const openBounties = bounties.filter((b) => b.status === "open" || b.status === "claimed");
  const selected = bounties.find((b) => b.id === selectedId);
  const points = (user?.scoutPoints ?? 340) + scoutSubmissions.filter((s) => s.status === "approved").length * 20;

  const hero = (
    <div className="rounded-3xl bg-gradient-to-br from-[var(--web-olive)] to-[var(--web-brown)] p-6 text-white">
      <div className="flex justify-between">
        <div>
          <p className="text-xs uppercase opacity-80">Scout level</p>
          <p className="font-display text-3xl font-bold">{user?.scoutLevel ?? "Local Guide"}</p>
          <p className="text-sm opacity-90">
            {points} pts · {user?.scoutAccuracy ?? 94}% accuracy
          </p>
        </div>
        <ShieldCheck className="h-12 w-12 opacity-90" />
      </div>
      <div className="mt-4 h-2 rounded-full bg-white/20">
        <div className="h-full w-[68%] rounded-full bg-white/90" />
      </div>
      <p className="mt-3 text-xs opacity-90">
        {t("telebirr")}: {user?.telebirrPhone ?? "+251911234567"}
      </p>
    </div>
  );

  const web = (
    <WebPageShell title={t("scout")} subtitle="Earn TeleBirr rewards verifying places">
      {!user && (
        <button
          type="button"
          onClick={() => void signIn("scout")}
          className="mb-4 text-sm font-semibold text-[var(--web-tan)]"
        >
          {t("signIn")} as Scout →
        </button>
      )}
      {hero}
      {user?.role === "scout" && (
        <div className="mt-8 space-y-8">
          <ManageListingsPanel mode="scout" role="scout" variant="web" />
          <ScoutPlacesBrowse variant="web" />
        </div>
      )}
      {!user && (
        <p className="mt-4 text-sm text-[var(--web-muted)]">
          Demo scout: {DEMO_SCOUT.email} / {DEMO_SCOUT.password}
        </p>
      )}
      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <section>
          <h2 className="mb-4 flex items-center gap-2 font-display text-xl font-bold text-[var(--web-brown-dark)]">
            Bounty marketplace <TrendingUp className="h-4 w-4 text-[var(--web-tan)]" />
          </h2>
          <div className="space-y-3">
            {openBounties.map((b) => (
              <div key={b.id} className={`${webCard} p-4`}>
                <p className="font-semibold text-[var(--web-brown-dark)]">
                  {lang === "am" ? b.titleAm : b.title}
                </p>
                <p className="mt-1 flex items-center gap-2 text-xs text-[var(--web-muted)]">
                  <MapPin className="h-3 w-3" /> {b.neighborhood} · {b.status}
                </p>
                <div className="mt-3 flex items-center gap-2">
                  {b.status === "open" && (
                    <button
                      type="button"
                      onClick={() => {
                        if (!user || user.role !== "scout") {
                          toast.error("Sign in with a scout account to claim bounties");
                          return;
                        }
                        claimBounty(b.id);
                        setSelectedId(b.id);
                        toast.success("Bounty claimed!");
                      }}
                      className="rounded-full bg-[var(--web-olive)] px-4 py-1.5 text-xs font-semibold text-white"
                    >
                      {t("claimBounty")}
                    </button>
                  )}
                  <span className="rounded-full bg-[var(--web-tan)]/20 px-2 py-1 text-xs font-bold text-[var(--web-brown-dark)]">
                    +{b.reward} ETB
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
        <section>
          <h2 className="mb-4 flex items-center gap-2 font-display text-xl font-bold text-[var(--web-brown-dark)]">
            <Trophy className="h-4 w-4" /> {t("leaderboard")}
          </h2>
          {scoutLeaderboard.map((s, i) => (
            <div
              key={s.name}
              className={`${webCard} mb-2 flex justify-between px-4 py-3`}
            >
              <span className="text-sm font-medium text-[var(--web-brown-dark)]">
                {i + 1}. {s.name}
              </span>
              <span className="text-xs text-[var(--web-muted)]">
                {s.points} pts · {s.accuracy}%
              </span>
            </div>
          ))}
          <h2 className="mb-3 mt-6 font-display text-lg font-bold text-[var(--web-brown-dark)]">
            {t("submitBounty")}
          </h2>
          <div className={`${webCard} space-y-3 p-4`}>
            <select
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              className="w-full rounded-lg border border-[var(--web-border)] px-2 py-2 text-sm"
            >
              {bounties.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.title}
                </option>
              ))}
            </select>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Photo notes, route verification, menu updates…"
              className="w-full rounded-lg border border-[var(--web-border)] px-3 py-2 text-sm"
            />
            <button
              type="button"
              onClick={() => {
                if (!user || user.role !== "scout") {
                  toast.error("Sign in with a scout account to submit");
                  return;
                }
                if (!selected || !note.trim()) {
                  toast.error("Add evidence notes");
                  return;
                }
                submitBounty({
                  bountyId: selected.id,
                  missionTitle: selected.title,
                  neighborhood: selected.neighborhood,
                  note: note.trim(),
                  reward: selected.reward,
                });
                setNote("");
                toast.success("Submitted for review — TeleBirr on approval");
              }}
              className="w-full rounded-full bg-[var(--web-brown)] py-2 text-sm font-semibold text-white"
            >
              Submit for review
            </button>
          </div>
          {user?.role === "admin" && (
            <Link to="/admin" className="mt-4 block text-center text-sm font-semibold text-[var(--web-tan)]">
              Open admin moderation →
            </Link>
          )}
        </section>
      </div>
    </WebPageShell>
  );

  const mobile = (
    <AppShell>
      <header className="px-5 pb-3 pt-6">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" />
          <h1 className="font-display text-2xl font-bold">{t("scout")}</h1>
        </div>
        {!user && (
          <button type="button" onClick={() => void signIn("scout")} className="mt-2 text-sm font-semibold text-primary">
            {t("signIn")} as Scout
          </button>
        )}
      </header>
      <div className="mx-4 mt-3 rounded-3xl bg-gradient-to-br from-primary to-primary/70 p-5 text-primary-foreground">
        <div className="flex justify-between">
          <div>
            <p className="text-xs uppercase opacity-80">Scout level</p>
            <p className="font-display text-3xl font-bold">{user?.scoutLevel ?? "Local Guide"}</p>
            <p className="text-xs opacity-80">
              {points} pts · {user?.scoutAccuracy ?? 94}% accuracy
            </p>
          </div>
          <ShieldCheck className="h-10 w-10" />
        </div>
        <div className="mt-4 h-2 rounded-full bg-white/20">
          <div className="h-full w-[68%] rounded-full bg-white/90" />
        </div>
        <p className="mt-3 text-xs opacity-90">{t("telebirr")}: {user?.telebirrPhone ?? "+251911234567"}</p>
      </div>
      {user?.role === "scout" && (
        <section className="mt-6 px-4">
          <h2 className="mb-3 font-display text-lg font-bold">Register place data</h2>
          <ManageListingsPanel mode="scout" role="scout" variant="card" />
        </section>
      )}
      <section className="mt-6 px-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold">Bounty marketplace</h2>
          <TrendingUp className="h-4 w-4 text-primary" />
        </div>
        <div className="space-y-3">
          {openBounties.map((b) => (
            <div key={b.id} className="rounded-2xl bg-card p-4 ring-1 ring-border">
              <p className="text-sm font-semibold">{lang === "am" ? b.titleAm : b.title}</p>
              <p className="mt-1 flex items-center gap-2 text-[11px] text-muted-foreground">
                <MapPin className="h-3 w-3" /> {b.neighborhood} · {b.status}
              </p>
              <div className="mt-3 flex gap-2">
                {b.status === "open" && (
                  <button
                    type="button"
                    onClick={() => {
                      if (!user || user.role !== "scout") {
                        toast.error("Sign in with a scout account to claim bounties");
                        return;
                      }
                      claimBounty(b.id);
                      setSelectedId(b.id);
                      toast.success("Bounty claimed!");
                    }}
                    className="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground"
                  >
                    {t("claimBounty")}
                  </button>
                )}
                <span className="rounded-full bg-success/15 px-2 py-1 text-xs font-bold text-success">
                  +{b.reward} ETB
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
      <section className="mt-6 px-4 pb-6">
        <h2 className="mb-3 flex items-center gap-2 font-display text-lg font-bold">
          <Trophy className="h-4 w-4" /> {t("leaderboard")}
        </h2>
        {scoutLeaderboard.map((s, i) => (
          <div key={s.name} className="mb-2 flex justify-between rounded-xl bg-card px-4 py-3 ring-1 ring-border">
            <span className="text-sm font-medium">
              {i + 1}. {s.name}
            </span>
            <span className="text-xs text-muted-foreground">
              {s.points} pts · {s.accuracy}%
            </span>
          </div>
        ))}
        <h2 className="mb-3 mt-6 font-display text-lg font-bold">{t("submitBounty")}</h2>
        <div className="space-y-2 rounded-2xl bg-card p-4 ring-1 ring-border">
          <select
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            className="w-full rounded-lg border border-border bg-background px-2 py-2 text-sm"
          >
            {bounties.map((b) => (
              <option key={b.id} value={b.id}>
                {b.title}
              </option>
            ))}
          </select>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Photo notes…"
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
          />
          <button
            type="button"
            onClick={() => {
              if (!user || user.role !== "scout") {
                toast.error("Sign in with a scout account to submit");
                return;
              }
              if (!selected || !note.trim()) {
                toast.error("Add evidence notes");
                return;
              }
              submitBounty({
                bountyId: selected.id,
                missionTitle: selected.title,
                neighborhood: selected.neighborhood,
                note: note.trim(),
                reward: selected.reward,
              });
              setNote("");
              toast.success("Submitted for review");
            }}
            className="w-full rounded-lg bg-primary py-2 text-sm font-semibold text-primary-foreground"
          >
            Submit for review
          </button>
        </div>
      </section>
    </AppShell>
  );

  return <ResponsiveLayout web={web} mobile={mobile} />;
}
