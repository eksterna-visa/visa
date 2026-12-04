import { Check } from 'lucide-react';
import { STEP_IDS } from '../constants';
import { formatTemplate } from '../i18n';
import type { VisaTranslations } from '../i18n/types';
import type { StepId } from '../types';

interface WizardStepperProps {
  currentStep: StepId;
  highestVisitedStep: StepId;
  onStepSelect: (step: StepId) => void;
  t: VisaTranslations;
}

export function WizardStepper({
  currentStep,
  highestVisitedStep,
  onStepSelect,
  t,
}: WizardStepperProps) {
  const totalSteps = STEP_IDS.length;
  const progressPercentage = (currentStep / totalSteps) * 100;

  return (
    <nav aria-label="Progress" className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs sm:p-5">
      {/* Mobile compact summary */}
      <div className="md:hidden">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-full bg-[#7A1C24]/10 px-2.5 py-1 text-xs font-semibold text-[#7A1C24]">
            {formatTemplate(t.common.stepOf, { current: currentStep, total: totalSteps })}
          </span>
          <span className="truncate text-sm font-semibold text-slate-900">
            {t.steps[currentStep].shortTitle}
          </span>
        </div>

        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-[#7A1C24] transition-all duration-300"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>

        <div className="mt-3 grid grid-cols-6 gap-1.5">
          {STEP_IDS.map((stepId) => {
            const isActive = stepId === currentStep;
            const isCompleted = stepId < currentStep;
            const isReachable = stepId <= highestVisitedStep;

            return (
              <button
                key={stepId}
                type="button"
                disabled={!isReachable}
                onClick={() => isReachable && onStepSelect(stepId)}
                aria-current={isActive ? 'step' : undefined}
                aria-label={`${stepId}. ${t.steps[stepId].shortTitle}`}
                className={`flex min-h-[44px] items-center justify-center rounded-lg border text-xs font-semibold transition-colors ${
                  isActive
                    ? 'border-[#7A1C24] bg-[#7A1C24] text-white'
                    : isCompleted
                      ? 'cursor-pointer border-[#7A1C24]/30 bg-[#7A1C24]/10 text-[#7A1C24]'
                      : isReachable
                        ? 'cursor-pointer border-slate-200 bg-slate-50 text-slate-700'
                        : 'cursor-not-allowed border-slate-200 bg-slate-50 text-slate-400'
                }`}
              >
                {isCompleted ? <Check className="h-4 w-4" aria-hidden="true" /> : stepId}
              </button>
            );
          })}
        </div>
      </div>

      {/* Desktop horizontal stepper */}
      <ol className="hidden md:grid md:grid-cols-6 md:gap-2">
        {STEP_IDS.map((stepId) => {
          const isActive = stepId === currentStep;
          const isCompleted = stepId < currentStep;
          const isReachable = stepId <= highestVisitedStep;

          return (
            <li key={stepId} className="min-w-0">
              <button
                type="button"
                disabled={!isReachable}
                onClick={() => isReachable && onStepSelect(stepId)}
                aria-current={isActive ? 'step' : undefined}
                className={`group flex w-full min-h-[44px] flex-col items-start rounded-xl border p-2.5 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7A1C24] ${
                  isActive
                    ? 'border-[#7A1C24] bg-[#7A1C24]/[0.04] shadow-2xs'
                    : isCompleted
                      ? 'cursor-pointer border-slate-200 bg-white hover:border-[#7A1C24]/40 hover:bg-slate-50'
                      : isReachable
                        ? 'cursor-pointer border-slate-200 bg-white hover:bg-slate-50'
                        : 'cursor-not-allowed border-slate-100 bg-slate-50/60 opacity-65'
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                      isActive
                        ? 'bg-[#7A1C24] text-white'
                        : isCompleted
                          ? 'bg-[#7A1C24]/15 text-[#7A1C24]'
                          : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {isCompleted ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : stepId}
                  </span>
                  {isActive && (
                    <span className="h-1.5 w-1.5 rounded-full bg-[#7A1C24]" aria-hidden="true" />
                  )}
                </div>
                <span
                  className={`mt-2 block w-full truncate text-xs font-semibold ${
                    isActive
                      ? 'text-[#7A1C24]'
                      : isCompleted
                        ? 'text-slate-800'
                        : 'text-slate-600'
                  }`}
                >
                  {t.steps[stepId].shortTitle}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
