import { CheckCircle2, FileText, Pencil } from 'lucide-react';
import { DOCUMENT_SLOTS } from '../../constants';
import { formatTemplate } from '../../i18n';
import type { VisaTranslations } from '../../i18n/types';
import type { StepId, UploadedDocumentsMap, ValidationErrors, VisaFormData } from '../../types';

interface Step6ReviewSubmitProps {
  formData: VisaFormData;
  documents: UploadedDocumentsMap;
  errors: ValidationErrors;
  t: VisaTranslations;
  onJumpToStep: (step: StepId) => void;
  onConsentChange: (checked: boolean) => void;
}

interface ReviewItem {
  label: string;
  value: string;
}

function ReviewSection({
  title,
  step,
  editLabel,
  items,
  onEdit,
}: {
  title: string;
  step: StepId;
  editLabel: string;
  items: ReviewItem[];
  onEdit: (step: StepId) => void;
}) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs sm:p-5">
      <div className="mb-3 flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
        <h3 className="text-base font-semibold text-slate-900">{title}</h3>
        <button
          type="button"
          onClick={() => onEdit(step)}
          className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#7A1C24]/40 hover:bg-white hover:text-[#7A1C24]"
        >
          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{editLabel}</span>
        </button>
      </div>

      <dl className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
        {items.map((item) => (
          <div key={item.label} className="min-w-0">
            <dt className="text-xs font-medium text-slate-500">{item.label}</dt>
            <dd className="mt-0.5 break-words text-sm font-medium text-slate-900">
              {item.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function Step6ReviewSubmit({
  formData,
  documents,
  errors,
  t,
  onJumpToStep,
  onConsentChange,
}: Step6ReviewSubmitProps) {
  const orFallback = (value: string) => (value.trim() ? value.trim() : t.common.notProvided);

  const yesNoText = (choice: 'yes' | 'no' | '') => {
    if (choice === 'yes') return t.common.yes;
    if (choice === 'no') return t.common.no;
    return t.common.notProvided;
  };

  const step1Items: ReviewItem[] = [
    {
      label: t.step1.purposeOfTravel,
      value: formData.purposeOfTravel
        ? t.options.purposes[formData.purposeOfTravel]
        : t.common.notProvided,
    },
    {
      label: t.step1.entryType,
      value: formData.entryType ? t.options.entryTypes[formData.entryType] : t.common.notProvided,
    },
    {
      label: t.step1.arrivalDate,
      value: orFallback(formData.arrivalDate),
    },
    {
      label: t.step1.departureDate,
      value: orFallback(formData.departureDate),
    },
    {
      label: t.step1.intendedDays,
      value: formData.intendedDays.trim()
        ? `${formData.intendedDays.trim()} ${t.common.daysUnit}`
        : t.common.notProvided,
    },
    {
      label: t.step1.diplomaticMission,
      value: orFallback(formData.diplomaticMission),
    },
    {
      label: t.step1.hasPriorSerbiaStay,
      value:
        formData.hasPriorSerbiaStay === 'yes' && formData.priorSerbiaStayDetails.trim()
          ? `${t.common.yes} - ${formData.priorSerbiaStayDetails.trim()}`
          : yesNoText(formData.hasPriorSerbiaStay),
    },
    {
      label: t.step1.purposeNote,
      value: orFallback(formData.purposeNote),
    },
  ];

  const step2Items: ReviewItem[] = [
    {
      label: `${t.step2.firstName} / ${t.step2.lastName}`,
      value: `${orFallback(formData.firstName)} ${formData.lastName.trim()}`.trim(),
    },
    {
      label: t.step2.birthName,
      value: orFallback(formData.birthName),
    },
    {
      label: t.step2.dateOfBirth,
      value: orFallback(formData.dateOfBirth),
    },
    {
      label: `${t.step2.placeOfBirth}, ${t.step2.countryOfBirth}`,
      value:
        formData.placeOfBirth.trim() || formData.countryOfBirth.trim()
          ? [formData.placeOfBirth.trim(), formData.countryOfBirth.trim()]
              .filter(Boolean)
              .join(', ')
          : t.common.notProvided,
    },
    {
      label: t.step2.gender,
      value: formData.gender ? t.options.genders[formData.gender] : t.common.notProvided,
    },
    {
      label: t.step2.maritalStatus,
      value: formData.maritalStatus
        ? t.options.maritalStatuses[formData.maritalStatus]
        : t.common.notProvided,
    },
    {
      label: t.step2.nationalityAtBirth,
      value: orFallback(formData.nationalityAtBirth),
    },
    {
      label: t.step2.currentNationality,
      value: orFallback(formData.currentNationality),
    },
    {
      label: t.step2.email,
      value: orFallback(formData.email),
    },
    {
      label: t.step2.phoneNumber,
      value:
        formData.phoneNumber.trim()
          ? `${formData.phoneCountryCode.trim()} ${formData.phoneNumber.trim()}`.trim()
          : t.common.notProvided,
    },
    {
      label: t.step2.residentialStreet,
      value:
        [
          formData.residentialStreet.trim(),
          formData.residentialPostalCode.trim(),
          formData.residentialCity.trim(),
          formData.residentialCountry.trim(),
        ]
          .filter(Boolean)
          .join(', ') || t.common.notProvided,
    },
    {
      label: t.step2.occupation,
      value:
        [formData.occupation.trim(), formData.employerName.trim()].filter(Boolean).join(' • ') ||
        t.common.notProvided,
    },
  ];

  const step3Items: ReviewItem[] = [
    {
      label: t.step3.spouseFullName,
      value: formData.spouseFullName.trim()
        ? [formData.spouseFullName.trim(), formData.spouseDateOfBirth]
            .filter(Boolean)
            .join(' • ')
        : t.common.notProvided,
    },
    {
      label: t.step3.fatherFullName,
      value: formData.fatherFullName.trim()
        ? [
            formData.fatherFullName.trim(),
            formData.fatherDateOfBirth,
            formData.fatherNationality.trim(),
          ]
            .filter(Boolean)
            .join(' • ')
        : t.common.notProvided,
    },
    {
      label: t.step3.motherFullName,
      value: formData.motherFullName.trim()
        ? [
            formData.motherFullName.trim(),
            formData.motherDateOfBirth,
            formData.motherNationality.trim(),
          ]
            .filter(Boolean)
            .join(' • ')
        : t.common.notProvided,
    },
    {
      label: t.step3.sectionChildren,
      value:
        formData.children.length > 0
          ? `${formatTemplate(t.step6.childrenCount, { count: formData.children.length })} (${formData.children
              .map((c) => c.fullName.trim() || t.common.notProvided)
              .join(', ')})`
          : t.step3.noChildrenAdded,
    },
  ];

  const step4Items: ReviewItem[] = [
    {
      label: t.step4.travelDocumentType,
      value: formData.travelDocumentType
        ? t.options.travelDocumentTypes[formData.travelDocumentType]
        : t.common.notProvided,
    },
    {
      label: t.step4.passportNumber,
      value: orFallback(formData.passportNumber),
    },
    {
      label: `${t.step4.passportIssuingCountry} / ${t.step4.passportPlaceOfIssue}`,
      value:
        [formData.passportIssuingCountry.trim(), formData.passportPlaceOfIssue.trim()]
          .filter(Boolean)
          .join(', ') || t.common.notProvided,
    },
    {
      label: `${t.step4.passportIssueDate} - ${t.step4.passportExpiryDate}`,
      value:
        formData.passportIssueDate || formData.passportExpiryDate
          ? `${orFallback(formData.passportIssueDate)} → ${orFallback(formData.passportExpiryDate)}`
          : t.common.notProvided,
    },
    {
      label: t.step4.residingOutsideOriginCountry,
      value:
        formData.residingOutsideOriginCountry === 'yes'
          ? `${t.common.yes} (${orFallback(formData.residencePermitNumber)} • ${orFallback(formData.residencePermitExpiry)})`
          : yesNoText(formData.residingOutsideOriginCountry),
    },
    {
      label: t.step4.serbiaHostName,
      value: orFallback(formData.serbiaHostName),
    },
    {
      label: t.step4.serbiaAddress,
      value:
        [formData.serbiaAddress.trim(), formData.serbiaCity.trim()].filter(Boolean).join(', ') ||
        t.common.notProvided,
    },
    {
      label: t.step4.serbiaContactPhone,
      value:
        [formData.serbiaContactPhone.trim(), formData.serbiaContactEmail.trim()]
          .filter(Boolean)
          .join(' • ') || t.common.notProvided,
    },
  ];

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
        {t.step6.introBanner}
      </div>

      <ReviewSection
        title={t.steps[1].title}
        step={1}
        editLabel={t.common.edit}
        items={step1Items}
        onEdit={onJumpToStep}
      />

      <ReviewSection
        title={t.steps[2].title}
        step={2}
        editLabel={t.common.edit}
        items={step2Items}
        onEdit={onJumpToStep}
      />

      <ReviewSection
        title={t.steps[3].title}
        step={3}
        editLabel={t.common.edit}
        items={step3Items}
        onEdit={onJumpToStep}
      />

      <ReviewSection
        title={t.steps[4].title}
        step={4}
        editLabel={t.common.edit}
        items={step4Items}
        onEdit={onJumpToStep}
      />

      {/* Documents review */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs sm:p-5">
        <div className="mb-3 flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <h3 className="text-base font-semibold text-slate-900">{t.step6.sectionDocuments}</h3>
          <button
            type="button"
            onClick={() => onJumpToStep(5)}
            className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#7A1C24]/40 hover:bg-white hover:text-[#7A1C24]"
          >
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.common.edit}</span>
          </button>
        </div>

        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {DOCUMENT_SLOTS.map((slotConfig) => {
            const uploaded = documents[slotConfig.key];
            return (
              <li
                key={slotConfig.key}
                className="flex items-center gap-3 rounded-lg border border-slate-200/80 bg-slate-50/70 p-2.5"
              >
                {uploaded?.previewUrl ? (
                  <img
                    src={uploaded.previewUrl}
                    alt={uploaded.fileName}
                    className="h-11 w-11 shrink-0 rounded border border-slate-200 object-cover"
                  />
                ) : (
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded border border-slate-200 bg-white text-slate-500">
                    {uploaded ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-600" aria-hidden="true" />
                    ) : (
                      <FileText className="h-5 w-5 text-slate-400" aria-hidden="true" />
                    )}
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-slate-800">
                    {t.step5.slots[slotConfig.key].title}
                  </p>
                  <p className="truncate text-xs text-slate-500">
                    {uploaded ? uploaded.fileName : t.step6.noFileUploaded}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Consent checkbox */}
      <section
        className={`rounded-xl border bg-white p-4 shadow-2xs sm:p-5 ${
          errors.consentConfirmed ? 'border-[#9F1239]' : 'border-slate-200'
        }`}
      >
        <h3 className="mb-3 text-base font-semibold text-slate-900">{t.step6.consentTitle}</h3>
        <label className="flex min-h-[44px] cursor-pointer items-start gap-3">
          <input
            id="consentConfirmed"
            type="checkbox"
            checked={formData.consentConfirmed}
            onChange={(e) => onConsentChange(e.target.checked)}
            className="mt-1 h-5 w-5 shrink-0 cursor-pointer rounded border-slate-300 accent-[#7A1C24] focus:ring-2 focus:ring-[#7A1C24]/30"
          />
          <span className="text-sm leading-relaxed text-slate-700">{t.step6.consentLabel}</span>
        </label>
        {errors.consentConfirmed && (
          <p role="alert" className="mt-2 text-xs font-medium text-[#9F1239]">
            {errors.consentConfirmed}
          </p>
        )}
      </section>
    </div>
  );
}
