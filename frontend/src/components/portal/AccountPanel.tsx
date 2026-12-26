import { LogOut, MapPin } from "lucide-react";
import { useAppStore } from "@/hooks/use-app-store";
import { useDashboardTheme } from "@/hooks/use-dashboard-theme";
import { usePushNotifications } from "@/hooks/use-push-notifications";
import type { UserRole } from "@/types/app";
import { LazyImage } from "@/components/ui/lazy-image";

const ROLE_LABEL: Record<UserRole, string> = {
  customer: "Traveler",
  scout: "Scout",
  business: "Business owner",
  organizer: "Event organizer",
  admin: "Admin",
};

const card = "rounded-2xl border border-[var(--pc-border)] bg-white p-5";

/** Profile and preferences, shown as the "Account" section inside a dashboard. */
export function AccountPanel({ onSignOut }: { onSignOut: () => void }) {
  const { user, updatePreferences } = useAppStore();
  // The dashboard's own theme; the public site keeps its separate setting.
  const [theme, setTheme] = useDashboardTheme();
  const push = usePushNotifications(user?.id);
  if (!user) return null;
  const initial = (user.name[0] ?? "?").toUpperCase();

  return (
    <div className="grid max-w-3xl gap-4">
      <section className={`${card} flex flex-wrap items-center gap-4`}>
        {user.avatar ? (
          <LazyImage src={user.avatar} alt="" className="h-16 w-16 rounded-full object-cover" />
        ) : (
          <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-primary text-2xl font-semibold text-primary-foreground">
            {initial}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate text-lg font-semibold">{user.name}</p>
          <p className="truncate text-[var(--pc-text-2)]">{user.email}</p>
          <p className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-[var(--pc-text-2)]">
            <span className="rounded-full bg-primary/10 px-2 py-0.5 font-semibold text-primary">
              {ROLE_LABEL[user.role]}
            </span>
            {user.neighborhood && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" /> {user.neighborhood}
              </span>
            )}
          </p>
        </div>
      </section>

      <section className={card}>
        <h2 className="text-base font-semibold">Preferences</h2>
        <div className="mt-4 divide-y divide-[var(--pc-border-soft)]">
          <Row label="Appearance">
            <div className="inline-flex rounded-lg bg-[var(--pc-hover)] p-1">
              {(["light", "dark"] as const).map((th) => (
                <button
                  key={th}
                  type="button"
                  onClick={() => setTheme(th)}
                  aria-pressed={theme === th}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold capitalize transition ${
                    theme === th
                      ? "bg-[var(--pc-surface)] shadow-sm"
                      : "text-[var(--pc-text-2)] hover:text-[var(--pc-text)]"
                  }`}
                >
                  {th}
                </button>
              ))}
            </div>
          </Row>
          {user.role === "customer" && (
            <Row label="Suggest fasting food (ጾም)">
              <Switch
                label="Suggest fasting food"
                checked={user.preferences.fastingAware}
                onChange={(v) => updatePreferences({ fastingAware: v })}
              />
            </Row>
          )}
          <Row label="Push notifications" hint={push.hint ?? "On this device"}>
            <Switch
              label="Push notifications"
              checked={push.on}
              disabled={push.disabled}
              onChange={(v) => void push.toggle(v)}
            />
          </Row>
        </div>
      </section>

      <button
        type="button"
        onClick={onSignOut}
        className="inline-flex w-fit items-center gap-2 rounded-xl border border-[var(--pc-border)] bg-white px-4 py-2.5 font-semibold text-[#c63a28] transition hover:bg-[#c63a28]/10"
      >
        <LogOut className="h-4 w-4" /> Sign out
      </button>
    </div>
  );
}

function Row({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <span>
        {label}
        {hint && <span className="block text-xs text-[var(--pc-text-3)]">{hint}</span>}
      </span>
      {children}
    </div>
  );
}

function Switch({
  label,
  checked,
  disabled,
  onChange,
}: {
  label: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 shrink-0 rounded-full transition disabled:opacity-50 ${checked ? "bg-primary" : "bg-[var(--pc-border-strong)]"}`}
    >
      <span
        className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-[#fff] shadow transition ${checked ? "translate-x-5" : ""}`}
      />
    </button>
  );
}
