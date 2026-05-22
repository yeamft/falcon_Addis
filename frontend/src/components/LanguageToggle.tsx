import { cn } from "@/lib/utils";
import { useI18n } from "@/i18n/context";
import type { Language } from "@/types/app";

export function LanguageToggle({ className }: { className?: string }) {
  const { lang, setLang, t } = useI18n();

  const segment = (code: Language, label: string) => (
    <button
      key={code}
      type="button"
      onClick={() => setLang(code)}
      aria-pressed={lang === code}
      aria-label={code === "en" ? "English" : "አማርኛ"}
      className={cn(
        "min-w-[2.5rem] rounded-full px-2.5 py-1.5 text-xs font-semibold transition",
        lang === code
          ? "bg-primary text-primary-foreground shadow-sm"
          : "text-muted-foreground hover:text-foreground",
      )}
    >
      {label}
    </button>
  );

  return (
    <div
      role="group"
      aria-label={t("language")}
      className={cn(
        "inline-flex shrink-0 items-center rounded-full border border-border bg-background/95 p-0.5 shadow-sm backdrop-blur",
        className,
      )}
    >
      {segment("en", t("langShortEn"))}
      {segment("am", t("langShortAm"))}
    </div>
  );
}
