import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { UI_COPY } from '../i18n/translations';
import type { CookiePreferences, CurrencyCode, Locale, PropertyRecord, ThemeMode } from '../types/awzan';

interface PlatformContextValue {
  locale: Locale;
  setLocale: (loc: Locale) => void;
  toggleLocale: () => void;
  dir: 'ltr' | 'rtl';
  t: (typeof UI_COPY)['en'] | (typeof UI_COPY)['ar'];
  theme: ThemeMode;
  resolvedTheme: 'light' | 'dark';
  setTheme: (mode: ThemeMode) => void;
  toggleTheme: () => void;
  currency: CurrencyCode;
  setCurrency: (currency: CurrencyCode) => void;
  favorites: string[];
  toggleFavorite: (id: string) => void;
  isFavorite: (id: string) => boolean;
  compareIds: string[];
  toggleCompare: (id: string) => void;
  isCompared: (id: string) => boolean;
  clearCompare: () => void;
  savedDrawerOpen: boolean;
  setSavedDrawerOpen: (open: boolean) => void;
  compareDrawerOpen: boolean;
  setCompareDrawerOpen: (open: boolean) => void;
  allSampleProperties: PropertyRecord[];
  setAllSampleProperties: (props: PropertyRecord[]) => void;
  cookieConsent: CookiePreferences | null;
  cookieModalOpen: boolean;
  setCookieModalOpen: (open: boolean) => void;
  saveCookieConsent: (prefs: Omit<CookiePreferences, 'essential' | 'updatedAt' | 'consentVersion'>) => void;
}

const PlatformContext = createContext<PlatformContextValue | null>(null);

const STORAGE_KEYS = {
  locale: 'awzan_locale',
  theme: 'awzan_theme',
  currency: 'awzan_currency',
  favorites: 'awzan_favorites',
  compare: 'awzan_compare',
  cookieConsent: 'awzan_cookie_consent',
};

export function PlatformProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() => {
    if (typeof window === 'undefined') return 'en';
    const urlLang = new URLSearchParams(window.location.search).get('lang');
    if (urlLang === 'ar' || urlLang === 'en') return urlLang;
    const saved = localStorage.getItem(STORAGE_KEYS.locale);
    return saved === 'ar' ? 'ar' : 'en';
  });

  const [theme, setThemeState] = useState<ThemeMode>(() => {
    if (typeof window === 'undefined') return 'light';
    const saved = localStorage.getItem(STORAGE_KEYS.theme);
    if (saved === 'dark' || saved === 'light' || saved === 'system') return saved;
    return 'light';
  });

  const [currency, setCurrencyState] = useState<CurrencyCode>(() => {
    if (typeof window === 'undefined') return 'AED';
    const saved = localStorage.getItem(STORAGE_KEYS.currency);
    if (saved === 'AED' || saved === 'USD' || saved === 'EUR' || saved === 'GBP') return saved;
    return 'AED';
  });

  const [systemDark, setSystemDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  const [favorites, setFavorites] = useState<string[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEYS.favorites) || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [compareIds, setCompareIds] = useState<string[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEYS.compare) || '[]');
      return Array.isArray(parsed) ? parsed.slice(0, 3) : [];
    } catch {
      return [];
    }
  });

  const [savedDrawerOpen, setSavedDrawerOpen] = useState(false);
  const [compareDrawerOpen, setCompareDrawerOpen] = useState(false);
  const [cookieModalOpen, setCookieModalOpen] = useState(false);
  const [allSampleProperties, setAllSampleProperties] = useState<PropertyRecord[]>([]);

  const [cookieConsent, setCookieConsent] = useState<CookiePreferences | null>(() => {
    if (typeof window === 'undefined') return null;
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.cookieConsent);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as CookiePreferences;
      return parsed && typeof parsed.functional === 'boolean' ? parsed : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const listener = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener('change', listener);
    return () => mq.removeEventListener('change', listener);
  }, []);

  const resolvedTheme: 'light' | 'dark' =
    theme === 'system' ? (systemDark ? 'dark' : 'light') : theme;

  useEffect(() => {
    const root = document.documentElement;
    if (resolvedTheme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [resolvedTheme]);

  useEffect(() => {
    const root = document.documentElement;
    const dir = locale === 'ar' ? 'rtl' : 'ltr';
    root.lang = locale;
    root.dir = dir;
    localStorage.setItem(STORAGE_KEYS.locale, locale);
  }, [locale]);

  const setLocale = useCallback((loc: Locale) => {
    setLocaleState(loc);
  }, []);

  const toggleLocale = useCallback(() => {
    setLocaleState((prev) => (prev === 'en' ? 'ar' : 'en'));
  }, []);

  const setTheme = useCallback((mode: ThemeMode) => {
    setThemeState(mode);
    localStorage.setItem(STORAGE_KEYS.theme, mode);
  }, []);

  const setCurrency = useCallback((nextCurrency: CurrencyCode) => {
    setCurrencyState(nextCurrency);
    localStorage.setItem(STORAGE_KEYS.currency, nextCurrency);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const currentResolved = prev === 'system' ? (systemDark ? 'dark' : 'light') : prev;
      const next: ThemeMode = currentResolved === 'dark' ? 'light' : 'dark';
      localStorage.setItem(STORAGE_KEYS.theme, next);
      return next;
    });
  }, [systemDark]);

  const toggleFavorite = useCallback((id: string) => {
    setFavorites((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(next));
      return next;
    });
  }, []);

  const isFavorite = useCallback((id: string) => favorites.includes(id), [favorites]);

  const toggleCompare = useCallback((id: string) => {
    setCompareIds((prev) => {
      let next: string[];
      if (prev.includes(id)) {
        next = prev.filter((item) => item !== id);
      } else if (prev.length >= 3) {
        next = [...prev.slice(1), id];
      } else {
        next = [...prev, id];
      }
      localStorage.setItem(STORAGE_KEYS.compare, JSON.stringify(next));
      return next;
    });
  }, []);

  const isCompared = useCallback((id: string) => compareIds.includes(id), [compareIds]);

  const clearCompare = useCallback(() => {
    setCompareIds([]);
    localStorage.setItem(STORAGE_KEYS.compare, '[]');
  }, []);

  const saveCookieConsent = useCallback(
    (prefs: Omit<CookiePreferences, 'essential' | 'updatedAt' | 'consentVersion'>) => {
      const next: CookiePreferences = {
        essential: true,
        functional: prefs.functional,
        analytics: prefs.analytics,
        marketing: prefs.marketing,
        updatedAt: new Date().toISOString(),
        consentVersion: '2026.1',
      };
      setCookieConsent(next);
      localStorage.setItem(STORAGE_KEYS.cookieConsent, JSON.stringify(next));
      setCookieModalOpen(false);
    },
    []
  );

  const value = useMemo<PlatformContextValue>(
    () => ({
      locale,
      setLocale,
      toggleLocale,
      dir: locale === 'ar' ? 'rtl' : 'ltr',
      t: UI_COPY[locale],
      theme,
      resolvedTheme,
      setTheme,
      toggleTheme,
      currency,
      setCurrency,
      favorites,
      toggleFavorite,
      isFavorite,
      compareIds,
      toggleCompare,
      isCompared,
      clearCompare,
      savedDrawerOpen,
      setSavedDrawerOpen,
      compareDrawerOpen,
      setCompareDrawerOpen,
      allSampleProperties,
      setAllSampleProperties,
      cookieConsent,
      cookieModalOpen,
      setCookieModalOpen,
      saveCookieConsent,
    }),
    [
      locale,
      setLocale,
      toggleLocale,
      theme,
      resolvedTheme,
      setTheme,
      toggleTheme,
      currency,
      setCurrency,
      favorites,
      toggleFavorite,
      isFavorite,
      compareIds,
      toggleCompare,
      isCompared,
      clearCompare,
      savedDrawerOpen,
      compareDrawerOpen,
      allSampleProperties,
      cookieConsent,
      cookieModalOpen,
      saveCookieConsent,
    ]
  );

  return <PlatformContext.Provider value={value}>{children}</PlatformContext.Provider>;
}

export function usePlatform() {
  const ctx = useContext(PlatformContext);
  if (!ctx) {
    throw new Error('usePlatform must be used within PlatformProvider');
  }
  return ctx;
}
