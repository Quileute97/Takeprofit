import React, { createContext, useCallback, useContext, useEffect, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  SUPPORTED_LOCALES,
  TRANSLATIONS,
  buildLocalizedPath,
  parsePathnameLocale,
  type LocaleCode,
  type LocaleMeta,
  type UiDictionary,
} from './translations';

interface I18nContextValue {
  locale: LocaleCode;
  localeMeta: LocaleMeta;
  basePath: string;
  t: UiDictionary;
  lp: (path: string) => string;
  switchLocale: (next: LocaleCode) => void;
}

const I18nContext = createContext<I18nContextValue | null>(null);

const LOCALE_STORAGE_KEY = 'takeprofit-locale';

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const { locale, basePath } = useMemo(
    () => parsePathnameLocale(location.pathname),
    [location.pathname]
  );

  const localeMeta = useMemo(
    () => SUPPORTED_LOCALES.find((l) => l.code === locale) ?? SUPPORTED_LOCALES[0],
    [locale]
  );

  useEffect(() => {
    document.documentElement.setAttribute('lang', localeMeta.htmlLang);
    try {
      localStorage.setItem(LOCALE_STORAGE_KEY, locale);
    } catch {}
  }, [locale, localeMeta.htmlLang]);

  const lp = useCallback(
    (path: string) => buildLocalizedPath(path, locale),
    [locale]
  );

  const switchLocale = useCallback(
    (next: LocaleCode) => {
      const nextPath = buildLocalizedPath(basePath, next);
      navigate(`${nextPath}${location.search}${location.hash}`);
    },
    [basePath, location.hash, location.search, navigate]
  );

  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      localeMeta,
      basePath,
      t: TRANSLATIONS[locale],
      lp,
      switchLocale,
    }),
    [basePath, locale, localeMeta, lp, switchLocale]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useI18n must be used within I18nProvider');
  }
  return ctx;
}
