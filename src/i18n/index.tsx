import { createContext, useContext, useMemo, type ReactNode } from 'react';
import type { ResponseLanguage } from '../types/chat';
import { LOCALES_A } from './localesA';
import { LOCALES_B } from './localesB';
import { LOCALES_C } from './localesC';
import {
  getLanguageMeta,
  normalizeLanguage,
  SUPPORTED_LANGUAGES,
  type LanguageMeta,
  type TranslationDict,
} from './types';

export { getLanguageMeta, normalizeLanguage, SUPPORTED_LANGUAGES };
export type { LanguageMeta, TranslationDict };

export const TRANSLATIONS: Record<ResponseLanguage, TranslationDict> = {
  ...LOCALES_A,
  ...LOCALES_B,
  ...LOCALES_C,
};

export function formatTemplate(
  template: string,
  vars: Record<string, string | number>
): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    key in vars ? String(vars[key]) : `{${key}}`
  );
}

interface LanguageContextValue {
  language: ResponseLanguage;
  languageMeta: LanguageMeta;
  isRtl: boolean;
  t: TranslationDict;
}

const LanguageContext = createContext<LanguageContextValue>({
  language: 'ru',
  languageMeta: SUPPORTED_LANGUAGES[0],
  isRtl: false,
  t: TRANSLATIONS.ru,
});

export function LanguageProvider({
  language,
  children,
}: {
  language: ResponseLanguage;
  children: ReactNode;
}) {
  const value = useMemo<LanguageContextValue>(() => {
    const normalized = normalizeLanguage(language);
    const meta = getLanguageMeta(normalized);
    return {
      language: normalized,
      languageMeta: meta,
      isRtl: Boolean(meta.rtl),
      t: TRANSLATIONS[normalized] ?? TRANSLATIONS.ru,
    };
  }, [language]);

  return (
    <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
  );
}

export function useI18n(): LanguageContextValue {
  return useContext(LanguageContext);
}
