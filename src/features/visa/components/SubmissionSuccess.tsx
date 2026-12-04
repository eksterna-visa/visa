import { CheckCircle2, RotateCcw } from 'lucide-react';
import type { VisaTranslations } from '../i18n/types';
import type { VisaSubmissionResult } from '../../../services/visaSubmissionService';

interface SubmissionSuccessProps {
  result: VisaSubmissionResult;
  t: VisaTranslations;
  onStartNew: () => void;
}

export function SubmissionSuccess({ result, t, onStartNew }: SubmissionSuccessProps) {
  const formattedTime = new Date(result.submittedAt).toLocaleString();

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
      <div className="mx-auto max-w-xl text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
          <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
        </div>

        <span className="mt-4 inline-block rounded-full bg-[#7A1C24]/10 px-3 py-1 text-xs font-semibold tracking-wide text-[#7A1C24]">
          {t.success.badge}
        </span>

        <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
          {t.success.title}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">{t.success.subtitle}</p>
      </div>

      <div className="mx-auto mt-6 grid max-w-xl grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2">
        <div>
          <p className="text-xs font-medium text-slate-500">{t.success.referenceLabel}</p>
          <p className="mt-1 font-mono text-base font-bold text-[#7A1C24]">
            {result.referenceId}
          </p>
        </div>
        <div>
          <p className="text-xs font-medium text-slate-500">{t.success.submittedAtLabel}</p>
          <p className="mt-1 text-sm font-semibold text-slate-800">{formattedTime}</p>
        </div>
      </div>

      <div className="mx-auto mt-6 max-w-xl rounded-xl border border-slate-200/80 bg-white p-4">
        <h3 className="text-sm font-semibold text-slate-900">{t.success.nextStepsTitle}</h3>
        <ul className="mt-2.5 space-y-2 text-sm text-slate-600">
          {t.success.nextStepsList.map((item) => (
            <li key={item} className="flex items-start gap-2.5">
              <span
                className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#7A1C24]"
                aria-hidden="true"
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-7 flex justify-center">
        <button
          type="button"
          onClick={onStartNew}
          className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:border-slate-400 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7A1C24]"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>{t.success.newApplicationButton}</span>
        </button>
      </div>
    </div>
  );
}
