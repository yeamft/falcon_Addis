import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LanguageToggle } from "@/components/LanguageToggle";
import { ResponsiveLayout, WebPageShell, webCard } from "@/components/web/layout";
import { useAppStore } from "@/hooks/use-app-store";
import { useI18n } from "@/i18n/context";
import { ACCENT_PALETTES } from "@/lib/accent-palette";
import type { AccentPalette, UserRole } from "@/types/app";

export const Route = createFileRoute("/settings")({
  component: SettingsPage,
});

const roles: UserRole[] = ["customer", "scout", "business", "organizer", "admin"];

const portalLinks = [
  { to: "/admin", label: "Admin dashboard" },
  { to: "/business", label: "Business portal" },
  { to: "/organizer", label: "Event organizer portal" },
  { to: "/scout", label: "Scout hub" },
] as const;

function SettingsPage() {
  const { theme, setTheme, accentPalette, setAccentPalette, user, updatePreferences, setRole } =
    useAppStore();
  const { t } = useI18n();

  const sections = (
    <>
      <section className={`${webCard} p-5`}>
        <p className="text-xs font-semibold uppercase text-[var(--web-muted)]">{t("language")}</p>
        <div className="mt-3 flex flex-wrap items-center gap-4">
          <LanguageToggle />
        </div>
      </section>
      <section className={`${webCard} p-5`}>
        <p className="text-xs font-semibold uppercase text-[var(--web-muted)]">{t("accentColor")}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {ACCENT_PALETTES.map((a: AccentPalette) => (
            <button
              key={a}
              type="button"
              onClick={() => setAccentPalette(a)}
              className={`rounded-full px-4 py-2 text-xs font-semibold ${
                accentPalette === a
                  ? "bg-[var(--web-tan)] text-white"
                  : "bg-[var(--web-bg)] text-[var(--web-brown-dark)] ring-1 ring-[var(--web-border)]"
              }`}
            >
              {t(`accents.${a}`)}
            </button>
          ))}
        </div>
      </section>
      <section className={`${webCard} p-5`}>
        <p className="text-xs font-semibold uppercase text-[var(--web-muted)]">{t("theme")}</p>
        <div className="mt-3 flex flex-wrap items-center gap-4">
          <ThemeToggle className="h-11 w-11" />
          {(["light", "dark", "system"] as const).map((th) => (
            <button
              key={th}
              type="button"
              onClick={() => setTheme(th)}
              className={`rounded-full px-4 py-2 text-sm font-semibold capitalize ${
                theme === th
                  ? "bg-[var(--web-tan)] text-white"
                  : "bg-[var(--web-bg)] ring-1 ring-[var(--web-border)]"
              }`}
            >
              {th}
            </button>
          ))}
        </div>
      </section>
      <section className={`${webCard} p-5`}>
        <p className="text-xs font-semibold uppercase text-[var(--web-muted)]">Partner portals</p>
        <ul className="mt-3 space-y-2">
          {portalLinks.map(({ to, label }) => (
            <li key={to}>
              <Link to={to} className="text-sm font-semibold text-[var(--web-tan)] hover:underline">
                {label} →
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <section className={`${webCard} p-5`}>
        <p className="text-xs font-semibold uppercase text-[var(--web-muted)]">Demo role</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {roles.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRole(r)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold ${
                user?.role === r
                  ? "bg-[var(--web-olive)] text-white"
                  : "bg-[var(--web-bg)] ring-1 ring-[var(--web-border)]"
              }`}
            >
              {t(`roles.${r}`)}
            </button>
          ))}
        </div>
      </section>
      {user && (
        <section className={`${webCard} p-5`}>
          <p className="text-xs font-semibold uppercase text-[var(--web-muted)]">Preferences</p>
          <label className="mt-3 flex items-center gap-2 text-sm text-[var(--web-brown-dark)]">
            <input
              type="checkbox"
              checked={user.preferences.fastingAware}
              onChange={(e) => updatePreferences({ fastingAware: e.target.checked })}
            />
            Fasting-aware suggestions
          </label>
          <label className="mt-2 flex items-center gap-2 text-sm text-[var(--web-brown-dark)]">
            <input
              type="checkbox"
              checked={user.preferences.notifications}
              onChange={(e) => updatePreferences({ notifications: e.target.checked })}
            />
            Push notifications (demo)
          </label>
        </section>
      )}
    </>
  );

  const web = (
    <WebPageShell title={t("settings")} subtitle="Language, theme, and account preferences">
      <div className="mx-auto max-w-xl space-y-4">{sections}</div>
    </WebPageShell>
  );

  const mobile = (
    <AppShell>
      <header className="px-5 pt-6">
        <h1 className="font-display text-2xl font-bold">{t("settings")}</h1>
      </header>
      <div className="space-y-4 px-4 py-4">
        <section className="rounded-2xl bg-card p-4 ring-1 ring-border">
          <p className="text-xs font-semibold uppercase text-muted-foreground">{t("language")}</p>
          <div className="mt-3">
            <LanguageToggle />
          </div>
        </section>
        <section className="rounded-2xl bg-card p-4 ring-1 ring-border">
          <p className="text-xs font-semibold uppercase text-muted-foreground">{t("accentColor")}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {ACCENT_PALETTES.map((a: AccentPalette) => (
              <button
                key={a}
                type="button"
                onClick={() => setAccentPalette(a)}
                className={`rounded-full px-3 py-2 text-xs font-semibold ${
                  accentPalette === a ? "bg-primary text-primary-foreground" : "bg-secondary"
                }`}
              >
                {t(`accents.${a}`)}
              </button>
            ))}
          </div>
        </section>
        <section className="rounded-2xl bg-card p-4 ring-1 ring-border">
          <p className="text-xs font-semibold uppercase text-muted-foreground">{t("theme")}</p>
          <div className="mt-3 flex flex-wrap items-center gap-4">
            <ThemeToggle className="h-11 w-11" />
            {(["light", "dark", "system"] as const).map((th) => (
              <button
                key={th}
                type="button"
                onClick={() => setTheme(th)}
                className={`rounded-full px-4 py-2 text-sm font-semibold capitalize ${
                  theme === th ? "bg-primary text-primary-foreground" : "bg-secondary"
                }`}
              >
                {th}
              </button>
            ))}
          </div>
        </section>
        <section className="rounded-2xl bg-card p-4 ring-1 ring-border">
          <p className="text-xs font-semibold uppercase text-muted-foreground">Demo role</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {roles.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRole(r)}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                  user?.role === r ? "bg-primary text-primary-foreground" : "bg-secondary"
                }`}
              >
                {t(`roles.${r}`)}
              </button>
            ))}
          </div>
        </section>
        {user && (
          <section className="rounded-2xl bg-card p-4 ring-1 ring-border">
            <p className="text-xs font-semibold uppercase text-muted-foreground">Preferences</p>
            <label className="mt-3 flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={user.preferences.fastingAware}
                onChange={(e) => updatePreferences({ fastingAware: e.target.checked })}
              />
              Fasting-aware suggestions
            </label>
            <label className="mt-2 flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={user.preferences.notifications}
                onChange={(e) => updatePreferences({ notifications: e.target.checked })}
              />
              Push notifications (demo)
            </label>
          </section>
        )}
      </div>
    </AppShell>
  );

  return <ResponsiveLayout web={web} mobile={mobile} />;
}
