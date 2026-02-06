import React, { useEffect, useMemo, useState } from 'react';
import { getLanguage, setLanguage, type Language } from '../utils/locale';
import { translate } from '../i18n/translations';

type LanguageContextType = {
  language: Language;
  locale: string;
  setLanguage: (lang: Language) => void;
  t: (key: string, vars?: Record<string, string | number>) => string;
};

const LanguageContext = React.createContext<LanguageContextType | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => getLanguage());

  useEffect(() => {
    setLanguage(language);
    if (typeof document !== 'undefined') {
      document.documentElement.lang = language === 'ru' ? 'ru' : 'uz';
    }
  }, [language]);

  const value = useMemo<LanguageContextType>(() => ({
    language,
    locale: language === 'ru' ? 'ru-RU' : 'uz-UZ',
    setLanguage: setLanguageState,
    t: (key: string, vars?: Record<string, string | number>) => translate(language, key, vars)
  }), [language]);

  return React.createElement(LanguageContext.Provider, { value }, children);
}

export function useLanguage(): LanguageContextType {
  const ctx = React.useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within a LanguageProvider');
  return ctx;
}
