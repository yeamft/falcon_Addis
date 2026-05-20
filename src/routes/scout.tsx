import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Sparkles, Camera, MapPin, ShieldCheck, TrendingUp } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useMvpStore } from "@/hooks/use-mvp-store";

export const Route = createFileRoute("/scout")({
  component: ScoutPage,
  head: () => ({ meta: [{ title: "Scout — Addis Compass" }] }),
});

const missions = [
  {
    title: "Photograph entrance of The Garden",
    reward: 50,
    neighborhood: "Kazanchis",
    urgency: "Needs photo",
  },
  {
    title: "Verify Sky Lounge route still works",
    reward: 30,
    neighborhood: "Hilton District",
    urgency: "Last verified 2w ago",
  },
  {
    title: "Add checkpoint photo near Edna Mall",
    reward: 40,
    neighborhood: "Bole",
    urgency: "Popular route",
  },
];

function ScoutPage() {
  const { submitScoutMission, scoutSubmissions } = useMvpStore();
  const [selectedMission, setSelectedMission] = useState(missions[0]?.title ?? "");
  const [note, setNote] = useState("");

  return (
    <AppShell>
      <header className="px-5 pb-3 pt-6">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" />
          <h1 className="font-display text-2xl font-bold">Scout</h1>
        </div>
        <p className="text-sm text-muted-foreground">
          Help fellow Addis explorers — earn local credit.
        </p>
      </header>

      {/* Stats card */}
      <div className="mx-4 mt-3 rounded-3xl bg-gradient-to-br from-primary to-primary/70 p-5 text-primary-foreground shadow-lg shadow-primary/20">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider opacity-80">
              Your scout level
            </p>
            <p className="mt-1 font-display text-3xl font-bold">Local Guide</p>
            <p className="text-xs opacity-80">340 / 500 to Trusted Scout</p>
          </div>
          <ShieldCheck className="h-10 w-10 opacity-90" />
        </div>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/20">
          <div className="h-full w-[68%] rounded-full bg-white/90" />
        </div>
        <div className="mt-4 grid grid-cols-3 gap-3 border-t border-white/20 pt-4 text-center">
          <Stat n={12} l="Places" />
          <Stat n={28} l="Photos" />
          <Stat n={47} l="Confirmed" />
        </div>
      </div>

      {/* Missions */}
      <section className="mt-6 px-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold">Nearby missions</h2>
          <TrendingUp className="h-4 w-4 text-primary" />
        </div>
        <div className="space-y-3">
          {missions.map((m) => (
            <div
              key={m.title}
              className="flex items-start gap-3 rounded-2xl bg-card p-4 shadow-sm ring-1 ring-border"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Camera className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold leading-tight">{m.title}</p>
                <div className="mt-1 flex items-center gap-2 text-[11px] text-muted-foreground">
                  <MapPin className="h-3 w-3" /> {m.neighborhood}
                  <span>·</span>
                  <span>{m.urgency}</span>
                </div>
              </div>
              <span className="shrink-0 rounded-full bg-success/15 px-2.5 py-1 text-[11px] font-bold text-success">
                +{m.reward}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-6 px-4 pb-6">
        <h2 className="mb-3 font-display text-lg font-bold">How scouting works</h2>
        <ol className="space-y-3">
          {[
            "Pick a mission near you.",
            "Visit the place and snap checkpoint photos.",
            "Submit — admin reviews within 24h.",
            "Earn points, badges, and local cred.",
          ].map((s, i) => (
            <li
              key={s}
              className="flex gap-3 rounded-xl border border-border bg-card p-3 text-sm"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                {i + 1}
              </span>
              <span className="leading-relaxed">{s}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-2 px-4 pb-6">
        <h2 className="mb-3 font-display text-lg font-bold">Submit mission update</h2>
        <div className="space-y-2 rounded-2xl bg-card p-4 ring-1 ring-border">
          <select
            value={selectedMission}
            onChange={(e) => setSelectedMission(e.target.value)}
            className="w-full rounded-lg border border-border bg-background px-2 py-2 text-sm"
          >
            {missions.map((m) => (
              <option key={m.title} value={m.title}>
                {m.title}
              </option>
            ))}
          </select>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="What did you verify or capture?"
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
          />
          <button
            onClick={() => {
              const mission = missions.find((m) => m.title === selectedMission);
              if (!mission || !note.trim()) return;
              submitScoutMission({
                missionTitle: mission.title,
                neighborhood: mission.neighborhood,
                note: note.trim(),
              });
              setNote("");
            }}
            className="w-full rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground"
          >
            Submit for review
          </button>
          <p className="text-xs text-muted-foreground">
            Submissions this session: {scoutSubmissions.length}
          </p>
        </div>
      </section>
    </AppShell>
  );
}

function Stat({ n, l }: { n: number; l: string }) {
  return (
    <div>
      <p className="font-display text-2xl font-bold">{n}</p>
      <p className="text-[10px] uppercase tracking-wider opacity-80">{l}</p>
    </div>
  );
}
