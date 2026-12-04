import { LANGUAGE_OPTIONS } from '../i18n';
import type { SupportedLanguage } from '../types';

interface LanguageSwitcherProps {
  language: SupportedLanguage;
  onChange: (lang: SupportedLanguage) => void;
}

function FlagIcon({ code }: { code: SupportedLanguage }) {
  switch (code) {
    case 'sr':
      return (
        <svg
          viewBox="0 0 24 18"
          className="h-4 w-5.5 shrink-0 rounded-[2px] border border-slate-200 object-cover"
          aria-hidden="true"
        >
          <rect width="24" height="6" y="0" fill="#C6363C" />
          <rect width="24" height="6" y="6" fill="#0C4076" />
          <rect width="24" height="6" y="12" fill="#FFFFFF" />
          <path d="M6.5 5.5h3v4.2c0 1.4-1.5 2.3-1.5 2.3s-1.5-.9-1.5-2.3V5.5z" fill="#E8B931" />
        </svg>
      );
    case 'en':
      return (
        <svg
          viewBox="0 0 24 18"
          className="h-4 w-5.5 shrink-0 rounded-[2px] border border-slate-200 object-cover"
          aria-hidden="true"
        >
          <rect width="24" height="18" fill="#012169" />
          <path d="M0 0L24 18M24 0L0 18" stroke="#FFFFFF" strokeWidth="3.2" />
          <path d="M0 0L24 18M24 0L0 18" stroke="#C8102E" strokeWidth="1.6" />
          <path d="M12 0V18M0 9H24" stroke="#FFFFFF" strokeWidth="5" />
          <path d="M12 0V18M0 9H24" stroke="#C8102E" strokeWidth="3" />
        </svg>
      );
    case 'zh':
      return (
        <svg
          viewBox="0 0 24 18"
          className="h-4 w-5.5 shrink-0 rounded-[2px] border border-slate-200 object-cover"
          aria-hidden="true"
        >
          <rect width="24" height="18" fill="#DE2910" />
          <polygon
            points="5,2.5 5.8,4.9 8.3,4.9 6.3,6.3 7,8.7 5,7.2 3,8.7 3.7,6.3 1.7,4.9 4.2,4.9"
            fill="#FFDE00"
          />
          <circle cx="10" cy="2.6" r="0.8" fill="#FFDE00" />
          <circle cx="11.5" cy="4.4" r="0.8" fill="#FFDE00" />
          <circle cx="11.5" cy="6.8" r="0.8" fill="#FFDE00" />
          <circle cx="10" cy="8.6" r="0.8" fill="#FFDE00" />
        </svg>
      );
    case 'ru':
      return (
        <svg
          viewBox="0 0 24 18"
          className="h-4 w-5.5 shrink-0 rounded-[2px] border border-slate-200 object-cover"
          aria-hidden="true"
        >
          <rect width="24" height="6" y="0" fill="#FFFFFF" />
          <rect width="24" height="6" y="6" fill="#0039A6" />
          <rect width="24" height="6" y="12" fill="#D52B1E" />
        </svg>
      );
  }
}

export function LanguageSwitcher({ language, onChange }: LanguageSwitcherProps) {
  return (
    <div
      role="group"
      aria-label="Language selector"
      className="inline-flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50/90 p-1"
    >
      {LANGUAGE_OPTIONS.map((option) => {
        const isActive = option.code === language;
        return (
          <button
            key={option.code}
            type="button"
            onClick={() => onChange(option.code)}
            aria-pressed={isActive}
            title={option.nativeName}
            className={`inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold tracking-wide transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7A1C24] sm:min-h-[40px] sm:px-3.5 ${
              isActive
                ? 'border border-[#7A1C24]/30 bg-white text-[#7A1C24] shadow-xs'
                : 'border border-transparent text-slate-600 hover:bg-white/70 hover:text-slate-900'
            }`}
          >
            <FlagIcon code={option.code} />
            <span>{option.shortLabel}</span>
          </button>
        );
      })}
    </div>
  );
}
