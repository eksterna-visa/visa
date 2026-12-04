import { useEffect, useState } from 'react';
import { LOCAL_STORAGE_LANG_KEY } from '../constants';
import type { SupportedLanguage } from '../types';

function isSupportedLanguage(value: string | null): value is SupportedLanguage {
  return value === 'sr' || value === 'en' || value === 'zh' || value === 'ru';
}

function loadInitialLanguage(): SupportedLanguage {
  try {
    const stored = localStorage.getItem(LOCAL_STORAGE_LANG_KEY);
    if (isSupportedLanguage(stored)) return stored;
  } catch {
    // Ignore storage read errors
  }
  return 'en';
}

export function useVisaLanguage() {
  const [language, setLanguage] = useState<SupportedLanguage>(loadInitialLanguage);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_LANG_KEY, language);
    } catch {
      // Ignore storage write errors
    }
  }, [language]);

  return [language, setLanguage] as const;
}
