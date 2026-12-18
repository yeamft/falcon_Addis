import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ExternalLink, Loader2 } from "lucide-react";
import { EventForm } from "@/components/portal/EventForm";
import { apiClient, type ApiPlace } from "@/lib/api-client";

/**
 * Create (target "new") or edit an event as a full view inside a dashboard, in place of the
 * events list. The dashboard's sidebar and header stay around it.
 */
export function EventEditorView({
  target,
  admin = false,
  organizations,
  onBack,
  onSaved,
}: {
  target: ApiPlace | "new";
  admin?: boolean;
  organizations?: { id: string; name: string }[];
  /** Leave the editor and show the events list again. */
  onBack: () => void;
  /** Refresh lists after a save. */
  onSaved: (event: ApiPlace) => void;
}) {
  const eventId = target === "new" ? null : target.id;
  // After a new event saves but its tickets don't, keep editing that saved event.
  const [savedId, setSavedId] = useState<string | null>(null);
  const id = eventId ?? savedId;

  // Start the view at the top, like a new page.
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  // Load the saved event fresh so the form starts from what's stored, not the list's copy.
  const event = useQuery({
    queryKey: ["event-editor", id],
    queryFn: async () => (await apiClient.getPlace(id!)).place,
    enabled: Boolean(id),
    staleTime: 0,
    gcTime: 0,
  });
  const loaded: ApiPlace | null = id ? (event.data ?? null) : null;

  const handleSaved = (saved: ApiPlace, done: boolean) => {
    onSaved(saved);
    if (done) onBack();
    else if (!id) setSavedId(saved.id);
  };

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6">
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 justify-self-start text-sm text-[var(--pc-text-2)] hover:text-[var(--pc-text)]"
        >
          <ArrowLeft className="h-4 w-4" /> Back to events
        </button>
        <h2 className="text-center text-xl font-semibold text-[var(--pc-text)]">
          {id ? (loaded ? `Edit ${loaded.name}` : "Edit event") : "Create event"}
        </h2>
        {loaded?.status === "active" ? (
          <Link
            to="/places/$id"
            params={{ id: loaded.id }}
            className="inline-flex items-center gap-1.5 justify-self-end text-sm text-[var(--pc-text-2)] hover:text-[var(--pc-text)]"
          >
            <ExternalLink className="h-4 w-4" /> View event page
          </Link>
        ) : (
          <span />
        )}
      </div>

      {id && event.isLoading ? (
        <p className="flex items-center justify-center gap-2 py-12 text-sm text-[var(--pc-text-3)]">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading event…
        </p>
      ) : id && !loaded ? (
        <div className="rounded-xl border bg-card p-8 text-center text-sm">
          <p className="text-destructive">Couldn't load this event.</p>
          <button type="button" onClick={onBack} className="mt-3 font-semibold text-primary">
            Back to events
          </button>
        </div>
      ) : (
        <EventForm
          key={loaded?.id ?? "new"}
          event={loaded}
          admin={admin}
          organizations={organizations}
          onCancel={onBack}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}
