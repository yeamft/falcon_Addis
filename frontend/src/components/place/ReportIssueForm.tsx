import { useState } from "react";
import { AlertTriangle, X } from "lucide-react";
import { toast } from "sonner";
import { useAppStore } from "@/hooks/use-app-store";

const ISSUE_TYPES = [
  { value: "price", label: "Price is wrong" },
  { value: "hours", label: "Opening hours are wrong" },
  { value: "navigation", label: "Hard to find / wrong location" },
  { value: "closed", label: "Closed for good" },
  { value: "other", label: "Something else" },
] as const;

/** "Report a problem" that says what's wrong, so a scout knows what to check. */
export function ReportIssueForm({
  placeId,
  variant,
}: {
  placeId: string;
  variant: "web" | "mobile";
}) {
  const { user, reportIssue } = useAppStore();
  const [open, setOpen] = useState(false);
  const [type, setType] = useState<(typeof ISSUE_TYPES)[number]["value"]>("price");
  const [message, setMessage] = useState("");
  const web = variant === "web";
  const muted = web ? "text-[var(--web-muted)]" : "text-muted-foreground";
  const field = web
    ? "w-full rounded-lg border border-[var(--web-border)] bg-[var(--web-bg)] px-3 py-2 text-sm outline-none focus:border-[var(--web-tan)]"
    : "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm";

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`flex w-full items-center justify-center gap-2 rounded-xl border border-dashed py-3.5 text-sm transition ${muted} ${
          web
            ? "border-[var(--web-border)] hover:border-[var(--web-tan)] hover:bg-[var(--web-surface)]"
            : "border-border"
        }`}
      >
        <AlertTriangle className="h-4 w-4" />
        Report a problem with this listing
      </button>
    );
  }

  const send = () => {
    if (message.trim().length < 3) return;
    reportIssue(placeId, type, message.trim());
    toast.success("Thanks! A scout will check it.");
    setMessage("");
    setOpen(false);
  };

  return (
    <div
      className={
        web ? "web-card space-y-3 p-5" : "space-y-3 rounded-2xl bg-card p-4 ring-1 ring-border"
      }
    >
      <div className="flex items-center justify-between">
        <p className="font-semibold">Report a problem</p>
        <button type="button" onClick={() => setOpen(false)} aria-label="Close" className={muted}>
          <X className="h-4 w-4" />
        </button>
      </div>
      <label className="block text-sm">
        <span className={`mb-1 block text-xs font-medium ${muted}`}>What's wrong?</span>
        <select
          value={type}
          onChange={(e) => setType(e.target.value as typeof type)}
          className={field}
        >
          {ISSUE_TYPES.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-sm">
        <span className={`mb-1 block text-xs font-medium ${muted}`}>Details</span>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={3}
          maxLength={1000}
          placeholder={
            type === "price" ? "e.g. Entrance is 150 ETB now, not 100" : "What did you notice?"
          }
          className={`${field} resize-none`}
        />
      </label>
      <button
        type="button"
        disabled={message.trim().length < 3}
        onClick={send}
        className={
          web
            ? "web-btn-primary w-full disabled:opacity-50"
            : "w-full rounded-lg bg-primary py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-50"
        }
      >
        Send report
      </button>
      {!user && <p className={`text-xs ${muted}`}>Sign in to send reports.</p>}
    </div>
  );
}
