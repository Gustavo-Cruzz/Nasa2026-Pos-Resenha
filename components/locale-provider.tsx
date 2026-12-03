'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useSyncExternalStore, type ReactNode } from 'react';
import { defaultLocale, dictionaries, type Locale } from '@/lib/i18n';

type LocaleContextValue = { locale: Locale; setLocale: (locale: Locale) => void; copy: typeof dictionaries[Locale] };
const LocaleContext = createContext<LocaleContextValue | undefined>(undefined);
const KEY = 'field-shift:locale';
const listeners = new Set<() => void>();
/** Last choice made in this tab, used when localStorage is unavailable. */
let chosen: Locale | null = null;

function readLocale(): Locale {
  try { const saved = window.localStorage.getItem(KEY); if (saved === 'pt-BR' || saved === 'en') return saved; } catch { /* storage unavailable */ }
  return chosen ?? defaultLocale;
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener('storage', listener);
  return () => { listeners.delete(listener); window.removeEventListener('storage', listener); };
}

/**
 * The saved language lives in localStorage. The server always renders the default (pt-BR); during hydration React uses
 * that same server value and switches to the saved language right after, so a saved English choice never causes a
 * hydration mismatch. The boot script already set <html lang> before paint.
 */
export function LocaleProvider({ children }: { children: ReactNode }) {
  const locale = useSyncExternalStore(subscribe, readLocale, () => defaultLocale);
  const setLocale = useCallback((next: Locale) => {
    chosen = next;
    try { window.localStorage.setItem(KEY, next); } catch { /* storage unavailable: the in-memory choice is used */ }
    listeners.forEach((listener) => listener());
  }, []);
  useEffect(() => { document.documentElement.lang = locale; }, [locale]);
  const value = useMemo(() => ({ locale, setLocale, copy: dictionaries[locale] }), [locale, setLocale]);
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale() { const context = useContext(LocaleContext); if (!context) throw new Error('useLocale must be inside LocaleProvider'); return context; }
