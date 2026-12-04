import { useState } from 'react';
import { EKSTERNA_LOGO_URL } from '../constants';
import type { VisaTranslations } from '../i18n/types';
import type { SupportedLanguage } from '../types';
import { LanguageSwitcher } from './LanguageSwitcher';

interface BrandHeaderProps {
  language: SupportedLanguage;
  onLanguageChange: (lang: SupportedLanguage) => void;
  t: VisaTranslations;
}

export function BrandHeader({ language, onLanguageChange, t }: BrandHeaderProps) {
  const [logoFailed, setLogoFailed] = useState(false);

  return (
    <header className="border-b border-slate-200/90 bg-white">
      <div className="mx-auto flex max-w-4xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center gap-3.5">
          {!logoFailed ? (
            <img
              src={EKSTERNA_LOGO_URL}
              alt={`${t.brand.name} logo`}
              onError={() => setLogoFailed(true)}
              className="h-11 w-auto max-w-[160px] shrink-0 object-contain"
            />
          ) : (
            <div className="flex h-11 items-center gap-2.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#7A1C24] text-base font-bold tracking-tight text-white shadow-xs">
                E
              </div>
              <span className="text-xl font-bold tracking-tight text-slate-900">
                {t.brand.name}
              </span>
            </div>
          )}

          <div className="min-w-0 border-l border-slate-200 pl-3.5">
            <p className="truncate text-sm font-semibold text-slate-900">{t.brand.name}</p>
            <p className="text-xs leading-snug text-slate-500">{t.brand.agencySubtitle}</p>
          </div>
        </div>

        <div className="flex justify-start sm:justify-end">
          <LanguageSwitcher language={language} onChange={onLanguageChange} />
        </div>
      </div>
    </header>
  );
}
