import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { translations, TranslationKey, Language } from './translations';

interface LanguageContextType {
  language: Language;
  isAuto: boolean;
  setLanguage: (lang: Language) => void;
  resetToAuto: () => void;
  t: (key: TranslationKey, params?: Record<string, string | number>) => string;
}

const STORAGE_KEY = 'brakebills_push_lang';
const STORAGE_AUTO_KEY = 'brakebills_push_lang_auto';

export function detectPhoneLanguage(): Language {
  if (typeof navigator === 'undefined') return 'en';
  const navLang = (navigator.language || (navigator.languages && navigator.languages[0]) || '').toLowerCase();
  return navLang.startsWith('fr') ? 'fr' : 'en';
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isAuto, setIsAuto] = useState<boolean>(() => {
    try {
      const savedAuto = localStorage.getItem(STORAGE_AUTO_KEY);
      if (savedAuto !== null) return savedAuto === 'true';
      return localStorage.getItem(STORAGE_KEY) === null;
    } catch {
      return true;
    }
  });

  const [language, setLanguageState] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'en' || saved === 'fr') return saved;
    } catch {
      // fallback
    }
    return detectPhoneLanguage();
  });

  // Listen to phone/browser languagechange events
  useEffect(() => {
    const handleLanguageChange = () => {
      if (isAuto) {
        const detected = detectPhoneLanguage();
        setLanguageState(detected);
      }
    };

    window.addEventListener('languagechange', handleLanguageChange);
    return () => window.removeEventListener('languagechange', handleLanguageChange);
  }, [isAuto]);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    setIsAuto(false);
    try {
      localStorage.setItem(STORAGE_KEY, lang);
      localStorage.setItem(STORAGE_AUTO_KEY, 'false');
    } catch {
      // ignore
    }
  }, []);

  const resetToAuto = useCallback(() => {
    const detected = detectPhoneLanguage();
    setLanguageState(detected);
    setIsAuto(true);
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.setItem(STORAGE_AUTO_KEY, 'true');
    } catch {
      // ignore
    }
  }, []);

  const t = useCallback(
    (key: TranslationKey, params?: Record<string, string | number>): string => {
      const langDict = (translations[language] || translations['en']) as Record<string, string>;
      let text: string = langDict[key] || (translations['en'] as Record<string, string>)[key] || key;
      if (params) {
        Object.entries(params).forEach(([k, v]) => {
          text = text.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v));
        });
      }
      return text;
    },
    [language]
  );

  return (
    <LanguageContext.Provider value={{ language, isAuto, setLanguage, resetToAuto, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
