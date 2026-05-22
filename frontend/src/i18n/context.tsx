import { createContext, useContext, useMemo } from "react";
import { useAppStore } from "@/hooks/use-app-store";
import { am } from "./am";
import { en } from "./en";

function get(obj: Record<string, unknown>, path: string): string {
  const parts = path.split(".");
  let cur: unknown = obj;
  for (const p of parts) {
    if (cur && typeof cur === "object" && p in (cur as object)) {
      cur = (cur as Record<string, unknown>)[p];
    } else return path;
  }
  return typeof cur === "string" ? cur : path;
}

interface I18nContextValue {
  t: (key: string) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const { language } = useAppStore();
  const dict = language === "am" ? am : en;

  const value = useMemo(
    () => ({
      t: (key: string) => get(dict as unknown as Record<string, unknown>, key),
      lang: language,
    }),
    [dict, language],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  const store = useAppStore();
  return { ...ctx, lang: store.language, setLang: store.setLanguage };
}
