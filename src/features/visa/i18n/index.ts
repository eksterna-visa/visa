import { en } from './en';
import { ru } from './ru';
import { sr } from './sr';
import type { VisaTranslations } from './types';
import { zh } from './zh';
import type { SupportedLanguage } from '../types';

export const TRANSLATIONS: Record<SupportedLanguage, VisaTranslations> = {
  sr,
  en,
  zh,
  ru,
};

export interface LanguageOption {
  code: SupportedLanguage;
  shortLabel: string;
  nativeName: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: 'sr', shortLabel: 'SR', nativeName: 'Srpski' },
  { code: 'en', shortLabel: 'EN', nativeName: 'English' },
  { code: 'zh', shortLabel: 'ZH', nativeName: '中文' },
  { code: 'ru', shortLabel: 'RU', nativeName: 'Русский' },
];

export function formatTemplate(
  template: string,
  values: Record<string, string | number>,
): string {
  return Object.entries(values).reduce(
    (acc, [key, value]) => acc.replaceAll(`{${key}}`, String(value)),
    template,
  );
}
