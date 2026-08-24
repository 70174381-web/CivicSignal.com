import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { SUPPORTED_LANGUAGES, DEFAULT_LANGUAGE, Language, getLanguage } from './languages';
import { getTranslation, Translations } from './translations';

interface LanguageContextType {
  language: string;
  currentLanguage: Language;
  t: (key: keyof Translations, fallback?: string) => string;
  setLanguage: (langCode: string) => void;
  languages: Language[];
  isRTL: boolean;
  translateText: (text: string, targetLang?: string) => Promise<string>;
  isTranslatingContent: boolean;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const STORAGE_KEY = 'civicsignal_user_language';

// In-memory cache for dynamic translations
const translationCache = new Map<string, string>();

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && SUPPORTED_LANGUAGES.some((l) => l.code === saved)) {
        return saved;
      }
      // Check browser language
      const browserLang = navigator.language.split('-')[0].toLowerCase();
      const match = SUPPORTED_LANGUAGES.find((l) => l.code === browserLang);
      if (match) return match.code;
    } catch {
      // ignore
    }
    return DEFAULT_LANGUAGE;
  });

  const [isTranslatingContent, setIsTranslatingContent] = useState(false);

  const currentLanguage = getLanguage(language);
  const translations = getTranslation(language);
  const isRTL = currentLanguage.dir === 'rtl';

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, language);
      document.documentElement.dir = currentLanguage.dir;
      document.documentElement.lang = language;
    } catch {
      // ignore
    }
  }, [language, currentLanguage]);

  const setLanguage = (langCode: string) => {
    if (SUPPORTED_LANGUAGES.some((l) => l.code === langCode)) {
      setLanguageState(langCode);
    }
  };

  const t = (key: keyof Translations, fallback?: string): string => {
    return translations[key] || fallback || key;
  };

  // Helper for dynamic translation via backend endpoint
  const translateText = async (text: string, targetLang?: string): Promise<string> => {
    const target = targetLang || language;
    if (!text || target === 'en') return text;

    const cacheKey = `${target}:${text}`;
    if (translationCache.has(cacheKey)) {
      return translationCache.get(cacheKey)!;
    }

    try {
      setIsTranslatingContent(true);
      const res = await fetch('/api/translate-text', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, targetLanguage: target }),
      });
      const data = await res.json();
      if (data.translatedText) {
        translationCache.set(cacheKey, data.translatedText);
        return data.translatedText;
      }
    } catch (err) {
      console.warn('Translation error:', err);
    } finally {
      setIsTranslatingContent(false);
    }
    return text;
  };

  return (
    <LanguageContext.Provider
      value={{
        language,
        currentLanguage,
        t,
        setLanguage,
        languages: SUPPORTED_LANGUAGES,
        isRTL,
        translateText,
        isTranslatingContent,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
