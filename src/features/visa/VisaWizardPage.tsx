import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, ArrowLeft, ArrowRight, Check, Lock, RotateCcw, Send } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  createVisaSubmission,
  type VisaSubmissionResult,
} from '../../services/visaSubmissionService';
import { BrandHeader } from './components/BrandHeader';
import { SubmissionSuccess } from './components/SubmissionSuccess';
import { WizardStepper } from './components/WizardStepper';
import { Step1PurposeInfo } from './components/steps/Step1PurposeInfo';
import { Step2PersonalDetails } from './components/steps/Step2PersonalDetails';
import { Step3FamilyDetails } from './components/steps/Step3FamilyDetails';
import { Step4PassportStay } from './components/steps/Step4PassportStay';
import { Step5DocumentsUpload } from './components/steps/Step5DocumentsUpload';
import { Step6ReviewSubmit } from './components/steps/Step6ReviewSubmit';
import {
  INITIAL_VISA_FORM_DATA,
  LOCAL_STORAGE_DRAFT_KEY,
  STEP_IDS,
} from './constants';
import { useVisaLanguage } from './hooks/useVisaLanguage';
import { TRANSLATIONS } from './i18n';
import type {
  DocumentSlotKey,
  StepId,
  UploadedDocumentItem,
  UploadedDocumentsMap,
  ValidationErrors,
  VisaFormData,
} from './types';
import { validateStep } from './validation';

interface SavedDraftState {
  formData: VisaFormData;
  currentStep: StepId;
  highestVisitedStep: StepId;
}

function loadInitialDraft(): SavedDraftState {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_DRAFT_KEY);
    if (!raw) {
      return {
        formData: INITIAL_VISA_FORM_DATA,
        currentStep: 1,
        highestVisitedStep: 1,
      };
    }
    const parsed = JSON.parse(raw) as Partial<SavedDraftState>;
    const validStep =
      parsed.currentStep && STEP_IDS.includes(parsed.currentStep) ? parsed.currentStep : 1;
    const validHighest =
      parsed.highestVisitedStep && STEP_IDS.includes(parsed.highestVisitedStep)
        ? parsed.highestVisitedStep
        : validStep;

    return {
      formData: {
        ...INITIAL_VISA_FORM_DATA,
        ...(parsed.formData ?? {}),
        children: Array.isArray(parsed.formData?.children) ? parsed.formData.children : [],
      },
      currentStep: validStep,
      highestVisitedStep: validHighest >= validStep ? validHighest : validStep,
    };
  } catch {
    return {
      formData: INITIAL_VISA_FORM_DATA,
      currentStep: 1,
      highestVisitedStep: 1,
    };
  }
}

export function VisaWizardPage() {
  const [language, setLanguage] = useVisaLanguage();
  const [initialDraft] = useState<SavedDraftState>(loadInitialDraft);

  const [formData, setFormData] = useState<VisaFormData>(initialDraft.formData);
  const [currentStep, setCurrentStep] = useState<StepId>(initialDraft.currentStep);
  const [highestVisitedStep, setHighestVisitedStep] = useState<StepId>(
    initialDraft.highestVisitedStep,
  );
  const [documents, setDocuments] = useState<UploadedDocumentsMap>({});
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submissionResult, setSubmissionResult] = useState<VisaSubmissionResult | null>(null);

  const t = TRANSLATIONS[language];

  // Auto-save form draft to localStorage
  useEffect(() => {
    if (submissionResult) return;
    try {
      const draft: SavedDraftState = {
        formData,
        currentStep,
        highestVisitedStep,
      };
      localStorage.setItem(LOCAL_STORAGE_DRAFT_KEY, JSON.stringify(draft));
    } catch {
      // Ignore storage quota/availability errors
    }
  }, [formData, currentStep, highestVisitedStep, submissionResult]);

  // Clean up object URLs on unmount
  useEffect(() => {
    return () => {
      Object.values(documents).forEach((item) => {
        if (item?.previewUrl) {
          URL.revokeObjectURL(item.previewUrl);
        }
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const clearFieldErrors = useCallback((keys: string[]) => {
    setErrors((prev) => {
      let changed = false;
      const next = { ...prev };
      for (const key of keys) {
        if (key in next) {
          delete next[key];
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, []);

  const handleFieldChange = useCallback(
    <K extends keyof VisaFormData>(field: K, value: VisaFormData[K]) => {
      setFormData((prev) => ({ ...prev, [field]: value }));
      clearFieldErrors([String(field)]);
    },
    [clearFieldErrors],
  );

  const handleBatchChange = useCallback(
    (patch: Partial<VisaFormData>) => {
      setFormData((prev) => ({ ...prev, ...patch }));
      clearFieldErrors(Object.keys(patch));
    },
    [clearFieldErrors],
  );

  const handleDocumentUpload = useCallback(
    (slot: DocumentSlotKey, item: UploadedDocumentItem) => {
      setDocuments((prev) => {
        const existing = prev[slot];
        if (existing?.previewUrl) {
          URL.revokeObjectURL(existing.previewUrl);
        }
        return { ...prev, [slot]: item };
      });
      clearFieldErrors([`doc.${slot}`]);
    },
    [clearFieldErrors],
  );

  const handleDocumentRemove = useCallback(
    (slot: DocumentSlotKey) => {
      setDocuments((prev) => {
        const existing = prev[slot];
        if (existing?.previewUrl) {
          URL.revokeObjectURL(existing.previewUrl);
        }
        const next = { ...prev };
        delete next[slot];
        return next;
      });
    },
    [],
  );

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStepSelect = (step: StepId) => {
    setErrors({});
    setSubmitError(null);
    setCurrentStep(step);
    scrollToTop();
  };

  const handlePrevious = () => {
    if (currentStep <= 1) return;
    setErrors({});
    setSubmitError(null);
    setCurrentStep((currentStep - 1) as StepId);
    scrollToTop();
  };

  const handleNext = () => {
    const stepErrors = validateStep(currentStep, formData, documents, t);
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      scrollToTop();
      return;
    }

    setErrors({});
    const nextStep = Math.min(6, currentStep + 1) as StepId;
    setCurrentStep(nextStep);
    setHighestVisitedStep((prev) => (nextStep > prev ? nextStep : prev));
    scrollToTop();
  };

  const handleSubmit = async () => {
    // Re-validate all steps in case user jumped back and edited an earlier step
    for (const stepId of STEP_IDS) {
      const stepErrors = validateStep(stepId, formData, documents, t);
      if (Object.keys(stepErrors).length > 0) {
        setCurrentStep(stepId);
        setErrors(stepErrors);
        scrollToTop();
        return;
      }
    }

    setErrors({});
    setSubmitError(null);
    setIsSubmitting(true);

    try {
      const result = await createVisaSubmission(formData, documents, language);
      try {
        localStorage.removeItem(LOCAL_STORAGE_DRAFT_KEY);
      } catch {
        // Ignore storage error
      }
      setSubmissionResult(result);
      scrollToTop();
    } catch (err) {
      const detail = err instanceof Error && err.message ? ` (${err.message})` : '';
      setSubmitError(`${t.step6.submitError}${detail}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetAll = (skipConfirm = false) => {
    if (!skipConfirm && !window.confirm(t.brand.clearDraftConfirm)) {
      return;
    }

    Object.values(documents).forEach((item) => {
      if (item?.previewUrl) {
        URL.revokeObjectURL(item.previewUrl);
      }
    });

    try {
      localStorage.removeItem(LOCAL_STORAGE_DRAFT_KEY);
    } catch {
      // Ignore storage error
    }

    setFormData(INITIAL_VISA_FORM_DATA);
    setDocuments({});
    setErrors({});
    setSubmitError(null);
    setSubmissionResult(null);
    setCurrentStep(1);
    setHighestVisitedStep(1);
    scrollToTop();
  };

  const hasErrors = Object.keys(errors).length > 0;

  return (
    <div className="flex min-h-screen flex-col bg-[#F6F7F9] text-slate-900">
      <BrandHeader language={language} onLanguageChange={setLanguage} t={t} />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {submissionResult ? (
          <SubmissionSuccess
            result={submissionResult}
            t={t}
            onStartNew={() => handleResetAll(true)}
          />
        ) : (
          <div className="space-y-6">
            {/* Page Title + Draft Status */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                  {t.brand.pageTitle}
                </h1>
                <p className="mt-1.5 text-sm text-slate-600">{t.brand.pageSubtitle}</p>
              </div>

              <div className="flex flex-wrap items-center gap-3 self-start sm:self-end">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600">
                  <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  <span>{t.brand.draftSaved}</span>
                </span>

                <button
                  type="button"
                  onClick={() => handleResetAll(false)}
                  className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-200/70 hover:text-slate-800"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.brand.clearDraft}</span>
                </button>
              </div>
            </div>

            {/* Stepper */}
            <WizardStepper
              currentStep={currentStep}
              highestVisitedStep={highestVisitedStep}
              onStepSelect={handleStepSelect}
              t={t}
            />

            {/* Step Header */}
            <div className="border-l-4 border-[#7A1C24] pl-3.5">
              <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
                {currentStep}. {t.steps[currentStep].title}
              </h2>
              <p className="mt-0.5 text-sm text-slate-600">{t.steps[currentStep].description}</p>
            </div>

            {/* Validation / Submit Error Banner */}
            {(hasErrors || submitError) && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-[#9F1239]"
              >
                <AlertCircle className="mt-0.5 h-4.5 w-4.5 shrink-0" aria-hidden="true" />
                <span>{submitError ?? t.validation.fixErrorsBanner}</span>
              </div>
            )}

            {/* Active Step Form */}
            <form
              noValidate
              onSubmit={(e) => {
                e.preventDefault();
                if (currentStep < 6) {
                  handleNext();
                } else {
                  void handleSubmit();
                }
              }}
              className="space-y-6"
            >
              {currentStep === 1 && (
                <Step1PurposeInfo
                  formData={formData}
                  errors={errors}
                  t={t}
                  onChange={handleFieldChange}
                  onBatchChange={handleBatchChange}
                />
              )}

              {currentStep === 2 && (
                <Step2PersonalDetails
                  formData={formData}
                  errors={errors}
                  t={t}
                  onChange={handleFieldChange}
                />
              )}

              {currentStep === 3 && (
                <Step3FamilyDetails
                  formData={formData}
                  errors={errors}
                  t={t}
                  onChange={handleFieldChange}
                />
              )}

              {currentStep === 4 && (
                <Step4PassportStay
                  formData={formData}
                  errors={errors}
                  t={t}
                  onChange={handleFieldChange}
                />
              )}

              {currentStep === 5 && (
                <Step5DocumentsUpload
                  documents={documents}
                  errors={errors}
                  t={t}
                  onUpload={handleDocumentUpload}
                  onRemove={handleDocumentRemove}
                />
              )}

              {currentStep === 6 && (
                <Step6ReviewSubmit
                  formData={formData}
                  documents={documents}
                  errors={errors}
                  t={t}
                  onJumpToStep={handleStepSelect}
                  onConsentChange={(checked) => handleFieldChange('consentConfirmed', checked)}
                />
              )}

              {/* Bottom Navigation Bar */}
              <div className="flex flex-col-reverse gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs sm:flex-row sm:items-center sm:justify-between sm:px-6">
                {currentStep > 1 ? (
                  <button
                    type="button"
                    onClick={handlePrevious}
                    className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7A1C24] sm:w-auto"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    <span>{t.common.previous}</span>
                  </button>
                ) : (
                  <div className="hidden sm:block" />
                )}

                {currentStep < 6 ? (
                  <button
                    type="submit"
                    className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#1E293B] px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#0F172A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7A1C24] sm:w-auto"
                  >
                    <span>{t.common.next}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#7A1C24] px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#8B1E28] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7A1C24] disabled:cursor-not-allowed disabled:opacity-65 sm:w-auto"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                    <span>{isSubmitting ? t.common.submitting : t.common.submit}</span>
                  </button>
                )}
              </div>
            </form>
          </div>
        )}
      </main>

      <footer className="mt-8 border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-4xl flex-col items-center justify-between gap-2 px-4 py-4 text-center text-xs text-slate-500 sm:flex-row sm:px-6 sm:text-left">
          <span>{t.brand.footerNote}</span>
          <Link
            to="/vize/admin"
            className="inline-flex min-h-[32px] shrink-0 items-center gap-1 rounded-md px-2 py-1 font-medium text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
          >
            <Lock className="h-3 w-3" aria-hidden="true" />
            <span>{t.brand.adminPortalLink}</span>
          </Link>
        </div>
      </footer>
    </div>
  );
}
