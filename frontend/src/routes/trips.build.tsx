import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { ResponsiveLayout, WebPageShell, webCard } from "@/components/web/layout";
import { useAppStore } from "@/hooks/use-app-store";
import { useI18n } from "@/i18n/context";
import { usePlacesCatalog } from "@/lib/places-catalog";

export const Route = createFileRoute("/trips/build")({
  component: BuildTripPage,
});

function BuildTripPage() {
  const { createTrip } = useAppStore();
  const { t } = useI18n();
  const navigate = useNavigate();
  const [purpose, setPurpose] = useState("explore");
  const [budget, setBudget] = useState(1500);
  const [hours, setHours] = useState(4);
  const [group, setGroup] = useState(2);
  const [fasting, setFasting] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);

  const suggestions = destinations.filter((d) => {
    if (fasting && d.type === "restaurant" && !d.tags.includes("fasting-friendly")) return false;
    if (purpose === "coffee" && d.type !== "cafe") return false;
    if (purpose === "culture" && d.type !== "restaurant") return false;
    return d.priceLevel <= (budget > 2000 ? 4 : 2);
  });

  const toggle = (id: string) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const submit = async () => {
    if (!user) {
      toast.error("Sign in to save trips to your account");
      return;
    }
    if (selected.length === 0) {
      toast.error("Select at least one stop");
      return;
    }
    const id = await createTrip({
      title: `${purpose} day · ${hours}h`,
      stops: selected.map((placeId, order) => ({ placeId, order })),
      budget,
    });
    toast.success("Trip created with optimized route");
    navigate({ to: "/trips/$id", params: { id } });
  };

  const form = (
    <div className="space-y-4">
      <Field label="Purpose">
        <select
          value={purpose}
          onChange={(e) => setPurpose(e.target.value)}
          className="w-full rounded-xl border border-[var(--web-border)] bg-white px-3 py-2 text-sm"
        >
          <option value="explore">Explore</option>
          <option value="coffee">Coffee crawl</option>
          <option value="culture">Culture & food</option>
          <option value="nightlife">Nightlife</option>
        </select>
      </Field>
      <Field label={`Budget (ETB): ${budget}`}>
        <input
          type="range"
          min={500}
          max={5000}
          step={100}
          value={budget}
          onChange={(e) => setBudget(Number(e.target.value))}
          className="w-full"
        />
      </Field>
      <Field label={`Duration: ${hours}h`}>
        <input
          type="range"
          min={2}
          max={10}
          value={hours}
          onChange={(e) => setHours(Number(e.target.value))}
          className="w-full"
        />
      </Field>
      <Field label={`Group size: ${group}`}>
        <input
          type="range"
          min={1}
          max={8}
          value={group}
          onChange={(e) => setGroup(Number(e.target.value))}
          className="w-full"
        />
      </Field>
      <label className="flex items-center gap-2 text-sm text-[var(--web-brown-dark)]">
        <input type="checkbox" checked={fasting} onChange={(e) => setFasting(e.target.checked)} />
        Fasting-aware recommendations
      </label>
      <h2 className="font-display font-bold text-[var(--web-brown-dark)]">Suggested stops</h2>
      <div className="grid gap-2 sm:grid-cols-2">
        {suggestions.map((d) => (
          <label
            key={d.id}
            className={`${webCard} flex cursor-pointer items-center gap-3 p-3 ${
              selected.includes(d.id) ? "ring-2 ring-[var(--web-tan)]" : ""
            }`}
          >
            <input type="checkbox" checked={selected.includes(d.id)} onChange={() => toggle(d.id)} />
            <span className="text-sm font-medium text-[var(--web-brown-dark)]">{d.name}</span>
          </label>
        ))}
      </div>
      <button
        type="button"
        onClick={submit}
        className="w-full rounded-full bg-[var(--web-olive)] py-3 font-semibold text-white"
      >
        Create optimized trip
      </button>
    </div>
  );

  const web = (
    <WebPageShell title={t("buildTrip")} subtitle="Intelligent day wizard">
      <div className="mx-auto max-w-2xl">{form}</div>
    </WebPageShell>
  );

  const mobile = (
    <AppShell>
      <header className="px-5 pt-6">
        <h1 className="font-display text-2xl font-bold">{t("buildTrip")}</h1>
        <p className="text-sm text-muted-foreground">Intelligent day wizard</p>
      </header>
      <div className="space-y-4 px-4 pt-4">{form}</div>
    </AppShell>
  );

  return <ResponsiveLayout web={web} mobile={mobile} />;
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-1 text-xs font-semibold text-muted-foreground">{label}</p>
      {children}
    </div>
  );
}
