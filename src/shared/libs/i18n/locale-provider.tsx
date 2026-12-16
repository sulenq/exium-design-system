// src/shared/libs/i18n/locale-provider.tsx

import {
  createContext,
  useContext,
  useMemo,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import {
  setLocale as paraglideSetLocale,
  getLocale,
  type Locale,
} from "@/paraglide/runtime";
import type { LocaleContextValue } from "@/shared/types/locale.type";

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() => getLocale() || "id");

  const setLocale = useCallback((newLocale: Locale) => {
    paraglideSetLocale(newLocale, { reload: false });
    setLocaleState(newLocale);
  }, []);

  const value = useMemo(() => ({ locale, setLocale }), [locale, setLocale]);

  return (
    <LocaleContext.Provider value={value}>
      <div id={"locale-provider"} key={locale}>
        {children}
      </div>
    </LocaleContext.Provider>
  );
}

export function useLocale() {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error("useLocale must be used within LocaleProvider");
  return ctx;
}
