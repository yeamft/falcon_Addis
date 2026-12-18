import { useEffect, useState, type ReactNode } from "react";
import {
  ArrowDown,
  ArrowUp,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Layers,
  Loader2,
  Plus,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { ImagesField } from "@/components/portal/ImagesField";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { apiClient, type ApiPlace, type ApiPlaceStatus } from "@/lib/api-client";
import { EVENT_CATEGORIES } from "@/lib/categories";
import {
  addisToIso,
  draftsToInput,
  isoToAddis,
  newTicket,
  newWave,
  ticketListProblem,
  ticketProblems,
  ticketsToDrafts,
  ticketSummary,
  type TicketDraft,
  type WaveDraft,
} from "@/lib/event-form";
import { cn } from "@/lib/utils";

interface Details {
  name: string;
  description: string;
  category: string;
  visibility: "public" | "unlisted";
  capacity: string;
  tags: string;
  ageLimited: boolean;
  minAge: string;
  maxAge: string;
  startDate: string;
  startTime: string;
  endDate: string;
  endTime: string;
  venue: string;
  neighborhood: string;
  city: string;
  country: string;
  mapUrl: string;
  status: ApiPlaceStatus;
  organizationId: string;
}

function detailsFrom(e: ApiPlace | null): Details {
  const start = isoToAddis(e?.startsAt);
  const end = isoToAddis(e?.endsAt);
  return {
    name: e?.name ?? "",
    description: e?.description ?? "",
    category: e?.category ?? "Event",
    visibility: e?.visibility ?? "public",
    capacity: e?.capacity ? String(e.capacity) : "",
    tags: (e?.tags ?? []).join(", "),
    ageLimited: e?.minAge != null || e?.maxAge != null,
    minAge: String(e?.minAge ?? 18),
    maxAge: String(e?.maxAge ?? 60),
    startDate: start.date,
    startTime: start.time,
    endDate: end.date,
    endTime: end.time,
    venue: e?.venueName ?? e?.address ?? "",
    neighborhood: e?.neighborhood ?? "",
    city: e?.city ?? "Addis Ababa",
    country: e?.country ?? "Ethiopia",
    mapUrl: e?.mapUrl ?? "",
    status: e?.status ?? "active",
    organizationId: e?.organizationId ?? "",
  };
}

/**
 * Create or edit an event on its own page: details, date and location, ticket types with price
 * waves, and images. Saves the event, then its tickets.
 */
export function EventForm({
  event,
  admin = false,
  organizations,
  onCancel,
  onSaved,
}: {
  /** The event to edit; null to create one. */
  event: ApiPlace | null;
  admin?: boolean;
  organizations?: { id: string; name: string }[];
  onCancel: () => void;
  /** Called after a save; `done` is false when the event saved but its tickets didn't. */
  onSaved: (event: ApiPlace, done: boolean) => void;
}) {
  const [d, setD] = useState<Details>(() => detailsFrom(event));
  const [tickets, setTickets] = useState<TicketDraft[]>([]);
  const [images, setImages] = useState<string[]>([]);
  const [loadingTickets, setLoadingTickets] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingBusy, setUploadingBusy] = useState(false);
  const [wavesFor, setWavesFor] = useState<string | null>(null);
  const [showErrors, setShowErrors] = useState(false);
  const [step, setStep] = useState(0);
  /** The furthest step reached; an existing event can jump to any step. */
  const [reached, setReached] = useState(0);

  // Load the event into the form; an existing event's tickets are loaded fresh.
  useEffect(() => {
    setD(detailsFrom(event));
    setImages(event?.images ?? []);
    setShowErrors(false);
    setWavesFor(null);
    setStep(0);
    setReached(event ? LAST : 0);
    if (!event) {
      setTickets([newTicket()]);
      return;
    }
    setTickets([]);
    setLoadingTickets(true);
    apiClient
      .getTickets(event.id)
      .then(({ ticketTypes }) => setTickets(ticketsToDrafts(ticketTypes)))
      .catch(() => toast.error("Couldn't load this event's tickets"))
      .finally(() => setLoadingTickets(false));
  }, [event]);

  const set = <K extends keyof Details>(key: K, value: Details[K]) =>
    setD((prev) => ({ ...prev, [key]: value }));
  const updateTicket = (key: string, patch: Partial<TicketDraft>) =>
    setTickets((list) => list.map((t) => (t.key === key ? { ...t, ...patch } : t)));
  const updateWave = (ticketKey: string, waveKey: string, patch: Partial<WaveDraft>) =>
    setTickets((list) =>
      list.map((t) =>
        t.key === ticketKey
          ? { ...t, waves: t.waves.map((w) => (w.key === waveKey ? { ...w, ...patch } : w)) }
          : t,
      ),
    );

  const startIso = addisToIso(d.startDate, d.startTime);
  const endIso = addisToIso(d.endDate, d.endTime);

  /** What's wrong on each step, in reading order. Images and review have no checks. */
  const stepProblems: string[][] = (() => {
    const details: string[] = [];
    if (d.name.trim().length < 2) details.push("Add the event name");
    if (d.capacity.trim() && !(Number.isInteger(Number(d.capacity)) && Number(d.capacity) > 0)) {
      details.push("Capacity must be a whole number");
    }
    if (d.ageLimited) {
      const min = Number(d.minAge);
      const max = Number(d.maxAge);
      if (!(min >= 0 && max <= 120 && max >= min)) details.push("Check the age range");
    }
    const where: string[] = [];
    if (!d.startDate) where.push("Pick the start date");
    if (endIso && startIso && new Date(endIso) <= new Date(startIso)) {
      where.push("The end must be after the start");
    }
    if (d.neighborhood.trim().length < 2) where.push("Add the neighborhood");
    if (d.mapUrl.trim() && !/^https?:\/\/\S+$/i.test(d.mapUrl.trim())) {
      where.push("The map link must start with https://");
    }
    const ticketList: string[] = [];
    const listProblem = ticketListProblem(tickets);
    if (listProblem) ticketList.push(listProblem);
    tickets.forEach((t) => {
      const p = ticketProblems(t);
      if (p.length) ticketList.push(`${t.name.trim() || "A ticket"}: ${p[0]}`);
    });
    return [details, where, ticketList, [], []];
  })();
  const problems = stepProblems.flat();

  const goTo = (next: number) => {
    setShowErrors(false);
    setStep(next);
    setReached((r) => Math.max(r, next));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  /** Enter or the main button: check this step and move on, or save on the last one. */
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (step < LAST) {
      const here = stepProblems[step];
      if (here.length) {
        setShowErrors(true);
        toast.error(here[0]);
        return;
      }
      goTo(step + 1);
      return;
    }
    const firstBad = stepProblems.findIndex((p) => p.length > 0);
    if (firstBad !== -1) {
      goTo(firstBad);
      setShowErrors(true);
      toast.error(stepProblems[firstBad][0]);
      return;
    }
    void save();
  };

  const save = async () => {
    const venue = d.venue.trim();
    const body = {
      name: d.name.trim(),
      neighborhood: d.neighborhood.trim(),
      category: d.category,
      kind: "event" as const,
      description: d.description.trim() || undefined,
      visibility: d.visibility,
      capacity: d.capacity.trim() ? Number(d.capacity) : null,
      tags: [
        ...new Set(
          d.tags
            .split(",")
            .map((t) => t.trim().toLowerCase())
            .filter(Boolean),
        ),
      ].slice(0, 10),
      minAge: d.ageLimited ? Number(d.minAge) : null,
      maxAge: d.ageLimited ? Number(d.maxAge) : null,
      startsAt: startIso,
      endsAt: endIso,
      venueName: venue || null,
      city: d.city.trim() || null,
      country: d.country.trim() || null,
      mapUrl: d.mapUrl.trim() || null,
      images,
    };
    setSaving(true);
    try {
      let saved: ApiPlace;
      if (event) {
        saved = (
          await apiClient.updatePlace(event.id, {
            ...body,
            // Re-derive the display date from startsAt.
            eventDate: undefined,
            ...(admin ? { status: d.status, organizationId: d.organizationId || null } : {}),
          })
        ).place;
      } else {
        saved = (await apiClient.createPlace(body)).place;
        if (admin && d.organizationId) {
          saved = (await apiClient.updatePlace(saved.id, { organizationId: d.organizationId }))
            .place;
        }
      }
      try {
        await apiClient.saveTickets(saved.id, draftsToInput(tickets));
      } catch (err) {
        // The event itself is saved; stay on the page so the tickets can be fixed.
        toast.error(
          `Event saved, but tickets weren't: ${err instanceof Error ? err.message : "try again"}`,
        );
        onSaved(saved, false);
        return;
      }
      toast.success(event ? `${saved.name} saved` : `${saved.name} is live`);
      onSaved(saved, true);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Couldn't save the event");
    } finally {
      setSaving(false);
    }
  };

  const ticketCount = tickets.reduce((n, t) => n + (Number(t.waves[0]?.quantity) || 0), 0);
  const checklist: { label: string; ok: boolean; detail?: string; step: number }[] = [
    { label: "Name", ok: d.name.trim().length >= 2, detail: d.name.trim() || undefined, step: 0 },
    {
      label: "Date & time",
      step: 1,
      ok: Boolean(d.startDate),
      detail: d.startDate ? `${d.startDate}${d.startTime ? ` · ${d.startTime}` : ""}` : undefined,
    },
    {
      label: "Location",
      step: 1,
      ok: d.neighborhood.trim().length >= 2,
      detail: [d.venue.trim(), d.neighborhood.trim()].filter(Boolean).join(", ") || undefined,
    },
    {
      label: "Tickets",
      step: 2,
      ok: !ticketListProblem(tickets) && tickets.every((t) => ticketProblems(t).length === 0),
      detail:
        tickets.length === 0
          ? "Free entry"
          : `${tickets.length} type${tickets.length === 1 ? "" : "s"}${ticketCount ? ` · ${ticketCount} tickets` : ""}`,
    },
    {
      label: "Cover image",
      step: 3,
      ok: images.length > 0,
      detail: images.length ? `${images.length} image${images.length === 1 ? "" : "s"}` : undefined,
    },
  ];

  const wavesTicket = tickets.find((t) => t.key === wavesFor) ?? null;
  const busy = saving || uploadingBusy;

  return (
    <>
      <form onSubmit={submit} noValidate className="space-y-6">
        {/* ── Steps ── */}
        <ol
          className="grid grid-cols-5 rounded-[10px] border border-[var(--pc-border-soft)] bg-[var(--pc-surface)] px-2 py-4 sm:px-6"
          aria-label="Steps"
        >
          {STEPS.map((label, i) => {
            const reachable = i <= reached;
            const current = i === step;
            const done = !current && i <= reached && (i < step || stepProblems[i].length === 0);
            return (
              <li key={label} className="relative flex justify-center">
                {/* Line to the next step */}
                {i < LAST && (
                  <span
                    aria-hidden
                    className={cn(
                      "absolute top-4 left-[calc(50%+22px)] h-px w-[calc(100%-44px)]",
                      i < reached ? "bg-primary/50" : "bg-[var(--pc-border)]",
                    )}
                  />
                )}
                <button
                  type="button"
                  disabled={!reachable || busy}
                  onClick={() => goTo(i)}
                  aria-current={current ? "step" : undefined}
                  className="group flex flex-col items-center gap-1.5 text-center disabled:cursor-default"
                >
                  <span
                    className={cn(
                      "flex h-8 w-8 items-center justify-center rounded-full border text-sm font-semibold transition-colors",
                      current
                        ? "border-primary bg-primary text-primary-foreground"
                        : done
                          ? "border-[#cfe5dc] bg-[#e7f2ee] text-[#2f7d62]"
                          : reachable
                            ? "border-[var(--pc-border)] bg-[var(--pc-surface)] text-[var(--pc-text)] group-hover:bg-[var(--pc-hover)]"
                            : "border-[var(--pc-border-soft)] bg-[var(--pc-surface)] text-[var(--pc-text-3)]",
                    )}
                  >
                    {done ? <Check className="h-4 w-4" /> : i + 1}
                  </span>
                  <span
                    className={cn(
                      "text-xs sm:text-sm",
                      current
                        ? "font-semibold text-[var(--pc-text)]"
                        : reachable
                          ? "text-[var(--pc-text-2)]"
                          : "text-[var(--pc-text-3)]",
                    )}
                  >
                    {label}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>

        {step === 0 && (
          <Section>
            <Field label="Event name" htmlFor="ev-name">
              <Input
                id="ev-name"
                value={d.name}
                onChange={(e) => set("name", e.target.value)}
                placeholder="e.g. Addis Jazz Night"
                maxLength={120}
                autoFocus={!event}
              />
            </Field>
            <Field label="Description" htmlFor="ev-description" optional>
              <Textarea
                id="ev-description"
                value={d.description}
                onChange={(e) => set("description", e.target.value)}
                placeholder="Who's playing, what to expect, dress code…"
                rows={4}
                maxLength={4000}
              />
            </Field>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Category" htmlFor="ev-category">
                <select
                  id="ev-category"
                  value={d.category}
                  onChange={(e) => set("category", e.target.value)}
                  className={SELECT}
                >
                  {EVENT_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Visibility" htmlFor="ev-visibility">
                <select
                  id="ev-visibility"
                  value={d.visibility}
                  onChange={(e) => set("visibility", e.target.value as Details["visibility"])}
                  className={SELECT}
                >
                  <option value="public">Public: listed on the site</option>
                  <option value="unlisted">Unlisted: only with the link</option>
                </select>
              </Field>
              <Field label="Capacity" htmlFor="ev-capacity" optional>
                <Input
                  id="ev-capacity"
                  inputMode="numeric"
                  value={d.capacity}
                  onChange={(e) => set("capacity", e.target.value.replace(/\D/g, ""))}
                  placeholder="e.g. 500"
                />
              </Field>
            </div>
            <Field label="Tags" htmlFor="ev-tags" optional>
              <Input
                id="ev-tags"
                value={d.tags}
                onChange={(e) => set("tags", e.target.value)}
                placeholder="music, festival, after party"
              />
            </Field>
            <div className="rounded-lg border p-4">
              <label className="flex items-center justify-between gap-4">
                <span className="text-sm font-medium">Age restriction</span>
                <Switch
                  checked={d.ageLimited}
                  onCheckedChange={(v) => set("ageLimited", v)}
                  aria-label="Age restriction"
                />
              </label>
              {d.ageLimited && (
                <div className="mt-4 grid grid-cols-2 gap-4">
                  <Field label="Minimum age" htmlFor="ev-min-age">
                    <Input
                      id="ev-min-age"
                      inputMode="numeric"
                      value={d.minAge}
                      onChange={(e) => set("minAge", e.target.value.replace(/\D/g, ""))}
                    />
                  </Field>
                  <Field label="Maximum age" htmlFor="ev-max-age">
                    <Input
                      id="ev-max-age"
                      inputMode="numeric"
                      value={d.maxAge}
                      onChange={(e) => set("maxAge", e.target.value.replace(/\D/g, ""))}
                    />
                  </Field>
                </div>
              )}
            </div>
          </Section>
        )}

        {step === 1 && (
          <Section hint="Addis Ababa time">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Starts" htmlFor="ev-start-date">
                <div className="flex gap-2">
                  <Input
                    id="ev-start-date"
                    type="date"
                    value={d.startDate}
                    onChange={(e) => set("startDate", e.target.value)}
                  />
                  <Input
                    type="time"
                    aria-label="Start time"
                    value={d.startTime}
                    onChange={(e) => set("startTime", e.target.value)}
                    className="w-32"
                  />
                </div>
              </Field>
              <Field label="Ends" htmlFor="ev-end-date" optional>
                <div className="flex gap-2">
                  <Input
                    id="ev-end-date"
                    type="date"
                    value={d.endDate}
                    min={d.startDate || undefined}
                    onChange={(e) => set("endDate", e.target.value)}
                  />
                  <Input
                    type="time"
                    aria-label="End time"
                    value={d.endTime}
                    onChange={(e) => set("endTime", e.target.value)}
                    className="w-32"
                  />
                </div>
              </Field>
            </div>
            <Field label="Venue" htmlFor="ev-venue" optional>
              <Input
                id="ev-venue"
                value={d.venue}
                onChange={(e) => set("venue", e.target.value)}
                placeholder="Venue name or full address"
                maxLength={120}
              />
            </Field>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Neighborhood" htmlFor="ev-neighborhood">
                <Input
                  id="ev-neighborhood"
                  value={d.neighborhood}
                  onChange={(e) => set("neighborhood", e.target.value)}
                  placeholder="e.g. Bole"
                  maxLength={60}
                />
              </Field>
              <Field label="City" htmlFor="ev-city">
                <Input
                  id="ev-city"
                  value={d.city}
                  onChange={(e) => set("city", e.target.value)}
                  maxLength={60}
                />
              </Field>
              <Field label="Country" htmlFor="ev-country">
                <Input
                  id="ev-country"
                  value={d.country}
                  onChange={(e) => set("country", e.target.value)}
                  maxLength={60}
                />
              </Field>
            </div>
            <Field label="Google Maps link" htmlFor="ev-map" optional>
              <Input
                id="ev-map"
                type="url"
                value={d.mapUrl}
                onChange={(e) => set("mapUrl", e.target.value)}
                placeholder="Paste a Google Maps link"
              />
            </Field>
          </Section>
        )}

        {step === 2 && (
          <Section
            title="Ticket types"
            action={
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setTickets((list) => [
                    ...list,
                    newTicket(list.length === 0 ? "Regular" : list.length === 1 ? "VIP" : ""),
                  ])
                }
              >
                <Plus className="h-4 w-4" /> Add ticket type
              </Button>
            }
          >
            {loadingTickets ? (
              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" /> Loading tickets…
              </p>
            ) : tickets.length === 0 ? (
              <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
                No tickets: free entry.
              </p>
            ) : (
              <div className="space-y-3">
                {ticketListProblem(tickets) && (
                  <p className="text-sm text-destructive">{ticketListProblem(tickets)}</p>
                )}
                {tickets.map((t) => (
                  <TicketCard
                    key={t.key}
                    ticket={t}
                    showErrors={showErrors}
                    onChange={(patch) => updateTicket(t.key, patch)}
                    onWaveChange={(waveKey, patch) => updateWave(t.key, waveKey, patch)}
                    onOpenWaves={() => setWavesFor(t.key)}
                    onRemove={
                      t.waves.some((w) => w.sold > 0)
                        ? undefined
                        : () => setTickets((list) => list.filter((x) => x.key !== t.key))
                    }
                  />
                ))}
              </div>
            )}
          </Section>
        )}

        {step === 3 && (
          <Section hint="The first image is the cover.">
            <ImagesField images={images} onChange={setImages} onBusyChange={setUploadingBusy} />
          </Section>
        )}

        {step === LAST && (
          <>
            <Section title="Summary">
              <ul className="divide-y divide-[var(--pc-border-soft)]">
                {checklist.map((c) => (
                  <li key={c.label} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                    {c.ok ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#2f7d62]" />
                    ) : (
                      <Circle className="h-4 w-4 shrink-0 text-[var(--pc-text-3)]" />
                    )}
                    <span className="w-28 shrink-0 text-sm text-[var(--pc-text-2)]">{c.label}</span>
                    <span className="min-w-0 flex-1 truncate text-sm text-[var(--pc-text)]">
                      {c.detail ?? "—"}
                    </span>
                    <button
                      type="button"
                      onClick={() => goTo(c.step)}
                      className="text-xs font-semibold text-primary"
                    >
                      Edit
                    </button>
                  </li>
                ))}
              </ul>
            </Section>

            {admin && (
              <Section title="Admin settings">
                <div className="grid gap-4 sm:grid-cols-2">
                  {event && (
                    <Field label="Status" htmlFor="ev-status">
                      <select
                        id="ev-status"
                        value={d.status}
                        onChange={(e) => set("status", e.target.value as ApiPlaceStatus)}
                        className={SELECT}
                      >
                        <option value="active">Live</option>
                        <option value="pending">Pending review</option>
                        <option value="archived">Archived (hidden)</option>
                      </select>
                    </Field>
                  )}
                  <Field label="Organizer" htmlFor="ev-org">
                    <select
                      id="ev-org"
                      value={d.organizationId}
                      onChange={(e) => set("organizationId", e.target.value)}
                      className={SELECT}
                    >
                      <option value="">None (managed by the platform)</option>
                      {(organizations ?? []).map((o) => (
                        <option key={o.id} value={o.id}>
                          {o.name}
                        </option>
                      ))}
                    </select>
                  </Field>
                </div>
              </Section>
            )}

            {problems.length > 0 && (
              <div
                role="alert"
                className="rounded-[10px] border border-destructive/40 bg-destructive/5 p-4 text-sm"
              >
                <p className="font-medium text-destructive">Before you publish:</p>
                <ul className="mt-1 list-disc space-y-0.5 pl-5 text-destructive">
                  {problems.slice(0, 6).map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}

        {/* ── Navigation ── */}
        <div className="flex items-center gap-2 rounded-[10px] border border-[var(--pc-border-soft)] bg-[var(--pc-surface)] p-3">
          <Button
            type="button"
            variant="outline"
            onClick={step === 0 ? onCancel : () => goTo(step - 1)}
            disabled={busy}
          >
            {step === 0 ? (
              "Cancel"
            ) : (
              <>
                <ChevronLeft className="h-4 w-4" /> Back
              </>
            )}
          </Button>
          <span className="flex-1 text-center text-xs text-[var(--pc-text-3)]">
            Step {step + 1} of {STEPS.length}
          </span>
          {step < LAST ? (
            <Button type="submit" disabled={busy || (step === 2 && loadingTickets)}>
              Next <ChevronRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button type="submit" disabled={busy || loadingTickets}>
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {event ? "Save changes" : "Publish event"}
            </Button>
          )}
        </div>
      </form>

      <WavesDialog
        ticket={wavesTicket}
        onClose={() => setWavesFor(null)}
        onSave={(waves) => {
          if (wavesTicket) updateTicket(wavesTicket.key, { waves });
          setWavesFor(null);
        }}
      />
    </>
  );
}

/* ───────────────────────────── ticket card ───────────────────────────── */

function TicketCard({
  ticket,
  showErrors,
  onChange,
  onWaveChange,
  onOpenWaves,
  onRemove,
}: {
  ticket: TicketDraft;
  showErrors: boolean;
  onChange: (patch: Partial<TicketDraft>) => void;
  onWaveChange: (waveKey: string, patch: Partial<WaveDraft>) => void;
  onOpenWaves: () => void;
  onRemove?: () => void;
}) {
  const first = ticket.waves[0];
  const problems = ticketProblems(ticket);
  const id = ticket.key;
  return (
    <div
      className={cn(
        "rounded-lg border p-4",
        showErrors && problems.length && "border-destructive/50",
      )}
    >
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate font-medium">{ticket.name.trim() || "New ticket"}</p>
          <p className="text-xs text-muted-foreground">
            {problems.length ? (
              <span className="mr-2 rounded bg-amber-100 px-1.5 py-0.5 font-medium text-amber-800 dark:bg-amber-950/60 dark:text-amber-200">
                Needs details
              </span>
            ) : null}
            {ticketSummary(ticket)}
          </p>
        </div>
        {onRemove && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onRemove}
            aria-label={`Remove ${ticket.name || "ticket"}`}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        )}
      </div>
      <div className="grid gap-3 sm:grid-cols-4">
        <Field label="Name" htmlFor={`${id}-name`}>
          <Input
            id={`${id}-name`}
            value={ticket.name}
            onChange={(e) => {
              onChange({ name: e.target.value });
              onWaveChange(first.key, { name: e.target.value });
            }}
            placeholder="Regular"
            maxLength={60}
          />
        </Field>
        <Field label="Price (ETB)" htmlFor={`${id}-price`}>
          <Input
            id={`${id}-price`}
            inputMode="decimal"
            value={first.price}
            onChange={(e) =>
              onWaveChange(first.key, { price: e.target.value.replace(/[^\d.]/g, "") })
            }
            placeholder="750"
          />
        </Field>
        <Field label="Quantity" htmlFor={`${id}-qty`}>
          <Input
            id={`${id}-qty`}
            inputMode="numeric"
            value={first.quantity}
            onChange={(e) =>
              onWaveChange(first.key, { quantity: e.target.value.replace(/\D/g, "") })
            }
            placeholder="250"
          />
        </Field>
        <Field label="Max per order" htmlFor={`${id}-max`} optional>
          <Input
            id={`${id}-max`}
            inputMode="numeric"
            value={first.maxPerOrder}
            onChange={(e) =>
              onWaveChange(first.key, { maxPerOrder: e.target.value.replace(/\D/g, "") })
            }
            placeholder="20"
          />
        </Field>
      </div>
      <div className="mt-3">
        <Input
          aria-label="What does this ticket include?"
          value={ticket.description}
          onChange={(e) => onChange({ description: e.target.value })}
          placeholder="What does this ticket include?"
          maxLength={500}
        />
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-md bg-muted/50 px-3 py-2">
        <span className="text-xs font-medium">Price waves</span>
        <Button type="button" variant="outline" size="sm" onClick={onOpenWaves}>
          <Layers className="h-4 w-4" />
          {ticket.waves.length > 1 ? `Edit waves (${ticket.waves.length})` : "Add waves"}
        </Button>
      </div>
      {showErrors && problems.length > 0 && (
        <p className="mt-2 text-xs text-destructive">{problems.join(" · ")}</p>
      )}
    </div>
  );
}

/* ───────────────────────────── waves dialog ───────────────────────────── */

function WavesDialog({
  ticket,
  onClose,
  onSave,
}: {
  ticket: TicketDraft | null;
  onClose: () => void;
  onSave: (waves: WaveDraft[]) => void;
}) {
  const [waves, setWaves] = useState<WaveDraft[]>([]);
  const [showErrors, setShowErrors] = useState(false);
  useEffect(() => {
    if (ticket) {
      setWaves(ticket.waves.map((w) => ({ ...w })));
      setShowErrors(false);
    }
  }, [ticket]);

  const patch = (key: string, p: Partial<WaveDraft>) =>
    setWaves((list) => list.map((w) => (w.key === key ? { ...w, ...p } : w)));
  const move = (index: number, by: -1 | 1) =>
    setWaves((list) => {
      const next = [...list];
      const [item] = next.splice(index, 1);
      next.splice(index + by, 0, item);
      return next;
    });
  const draft: TicketDraft | null = ticket ? { ...ticket, waves } : null;
  const problems = draft ? ticketProblems(draft) : [];

  return (
    <Dialog open={ticket !== null} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Wave tickets · {ticket?.name || "Ticket"}</DialogTitle>
          <DialogDescription>
            Each wave replaces the one before it on a date or when it sells out.
          </DialogDescription>
        </DialogHeader>

        <ol className="flex flex-wrap gap-2 text-xs" aria-label="Wave sequence">
          {waves.map((w, i) => (
            <li key={w.key} className="rounded-full border px-2.5 py-1">
              {i + 1}. {i === 0 ? ticket?.name || "Regular" : w.name || `Wave ${i + 1}`}
            </li>
          ))}
        </ol>

        <div className="space-y-3">
          {waves.map((w, i) => {
            const first = i === 0;
            const last = i === waves.length - 1;
            return (
              <div key={w.key} className="rounded-lg border p-4">
                <div className="mb-3 flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium">Wave {i + 1}</p>
                  </div>
                  {!first && (
                    <div className="flex gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        disabled={i === 1}
                        onClick={() => move(i, -1)}
                        aria-label="Move wave up"
                      >
                        <ArrowUp className="h-4 w-4" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        disabled={last}
                        onClick={() => move(i, 1)}
                        aria-label="Move wave down"
                      >
                        <ArrowDown className="h-4 w-4" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        disabled={w.sold > 0}
                        onClick={() => setWaves((list) => list.filter((x) => x.key !== w.key))}
                        aria-label="Remove wave"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Name" htmlFor={`${w.key}-name`}>
                    <Input
                      id={`${w.key}-name`}
                      value={first ? (ticket?.name ?? "") : w.name}
                      disabled={first}
                      onChange={(e) => patch(w.key, { name: e.target.value })}
                      maxLength={60}
                    />
                  </Field>
                  <Field label="Starts" htmlFor={`${w.key}-trigger`}>
                    {first ? (
                      <p className="flex h-9 items-center rounded-md border bg-muted/40 px-3 text-sm text-muted-foreground">
                        Live from the start
                      </p>
                    ) : (
                      <select
                        id={`${w.key}-trigger`}
                        value={w.trigger}
                        onChange={(e) =>
                          patch(w.key, { trigger: e.target.value as WaveDraft["trigger"] })
                        }
                        className={SELECT}
                      >
                        <option value="date">On a specific date</option>
                        <option value="sell_out">When the previous wave sells out</option>
                      </select>
                    )}
                  </Field>
                </div>

                {!first && w.trigger === "date" && (
                  <div className="mt-3">
                    <Label htmlFor={`${w.key}-date`}>Replacement date</Label>
                    <div className="mt-1.5 flex gap-2">
                      <Input
                        id={`${w.key}-date`}
                        type="date"
                        value={w.startDate}
                        onChange={(e) => patch(w.key, { startDate: e.target.value })}
                      />
                      <Input
                        type="time"
                        aria-label="Replacement time"
                        value={w.startTime}
                        onChange={(e) => patch(w.key, { startTime: e.target.value })}
                        className="w-32"
                      />
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">Addis Ababa time</p>
                  </div>
                )}

                <div className="mt-3 grid gap-3 sm:grid-cols-3">
                  <Field label="Price (ETB)" htmlFor={`${w.key}-price`}>
                    <Input
                      id={`${w.key}-price`}
                      inputMode="decimal"
                      value={w.price}
                      onChange={(e) =>
                        patch(w.key, { price: e.target.value.replace(/[^\d.]/g, "") })
                      }
                    />
                  </Field>
                  <Field label="Quantity" htmlFor={`${w.key}-qty`}>
                    <Input
                      id={`${w.key}-qty`}
                      inputMode="numeric"
                      value={w.quantity}
                      onChange={(e) =>
                        patch(w.key, { quantity: e.target.value.replace(/\D/g, "") })
                      }
                    />
                  </Field>
                  <Field label="Max per order" htmlFor={`${w.key}-max`} optional>
                    <Input
                      id={`${w.key}-max`}
                      inputMode="numeric"
                      value={w.maxPerOrder}
                      onChange={(e) =>
                        patch(w.key, { maxPerOrder: e.target.value.replace(/\D/g, "") })
                      }
                    />
                  </Field>
                </div>
                {!first && (
                  <Input
                    aria-label="Description for this wave"
                    value={w.description}
                    onChange={(e) => patch(w.key, { description: e.target.value })}
                    placeholder="Optional description for this wave"
                    maxLength={500}
                    className="mt-3"
                  />
                )}
                {w.sold > 0 && (
                  <p className="mt-2 text-xs text-muted-foreground">{w.sold} sold so far.</p>
                )}
              </div>
            );
          })}
        </div>

        <Button
          type="button"
          variant="outline"
          disabled={waves.length >= 10}
          onClick={() =>
            setWaves((list) => {
              const prev = list[list.length - 1];
              return [
                ...list,
                newWave(list.length + 1, {
                  price: prev?.price ?? "",
                  quantity: prev?.quantity ?? "",
                }),
              ];
            })
          }
        >
          <Plus className="h-4 w-4" /> Add wave
        </Button>

        {showErrors && problems.length > 0 && (
          <p role="alert" className="text-sm text-destructive">
            {problems.join(" · ")}
          </p>
        )}

        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="button"
            onClick={() => {
              if (problems.length) {
                setShowErrors(true);
                return;
              }
              onSave(waves);
            }}
          >
            Save waves
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ───────────────────────────── building blocks ───────────────────────────── */

const STEPS = ["Details", "When & where", "Tickets", "Images", "Review"] as const;
const LAST = STEPS.length - 1;

const CARD = "rounded-[10px] border border-[var(--pc-border-soft)] bg-[var(--pc-surface)] p-5";

const SELECT =
  "h-9 w-full rounded-md border border-input bg-background px-3 text-sm shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-ring";

function Section({
  title,
  hint,
  action,
  children,
}: {
  title?: string;
  hint?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className={cn(CARD, "space-y-4 sm:p-6")}>
      {(title || hint || action) && (
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            {title && <h3 className="text-base font-semibold text-[var(--pc-text)]">{title}</h3>}
            {hint && <p className="text-sm text-[var(--pc-text-3)]">{hint}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

function Field({
  label,
  htmlFor,
  optional,
  hint,
  children,
}: {
  label: string;
  htmlFor: string;
  optional?: boolean;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={htmlFor}>
        {label}
        {optional && <span className="ml-1 font-normal text-muted-foreground">(optional)</span>}
      </Label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}
