import type { VisaTranslations } from '../../i18n/types';
import type { EntryTypeOption, PurposeOption, ValidationErrors, VisaFormData } from '../../types';
import { calculateDaysBetween } from '../../validation';
import {
  FormField,
  SectionCard,
  SelectInput,
  TextAreaInput,
  TextInput,
  YesNoToggle,
} from '../FormControls';

interface Step1PurposeInfoProps {
  formData: VisaFormData;
  errors: ValidationErrors;
  t: VisaTranslations;
  onChange: <K extends keyof VisaFormData>(field: K, value: VisaFormData[K]) => void;
  onBatchChange: (patch: Partial<VisaFormData>) => void;
}

const PURPOSE_KEYS: Array<Exclude<PurposeOption, ''>> = [
  'employment',
  'business',
  'tourism',
  'family_visit',
  'education',
  'medical',
  'transit',
  'other',
];

const ENTRY_KEYS: Array<Exclude<EntryTypeOption, ''>> = ['single', 'two', 'multiple'];

export function Step1PurposeInfo({
  formData,
  errors,
  t,
  onChange,
  onBatchChange,
}: Step1PurposeInfoProps) {
  const handleDateChange = (field: 'arrivalDate' | 'departureDate', value: string) => {
    const nextArrival = field === 'arrivalDate' ? value : formData.arrivalDate;
    const nextDeparture = field === 'departureDate' ? value : formData.departureDate;
    const calculatedDays = calculateDaysBetween(nextArrival, nextDeparture);

    onBatchChange({
      [field]: value,
      ...(calculatedDays !== null ? { intendedDays: String(calculatedDays) } : {}),
    });
  };

  return (
    <div className="space-y-5">
      <SectionCard title={t.step1.sectionTrip}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            id="purposeOfTravel"
            label={t.step1.purposeOfTravel}
            required
            error={errors.purposeOfTravel}
          >
            <SelectInput
              id="purposeOfTravel"
              value={formData.purposeOfTravel}
              onChange={(e) => onChange('purposeOfTravel', e.target.value as PurposeOption)}
              hasError={Boolean(errors.purposeOfTravel)}
            >
              <option value="">{t.common.selectPlaceholder}</option>
              {PURPOSE_KEYS.map((key) => (
                <option key={key} value={key}>
                  {t.options.purposes[key]}
                </option>
              ))}
            </SelectInput>
          </FormField>

          <FormField
            id="entryType"
            label={t.step1.entryType}
            required
            error={errors.entryType}
          >
            <SelectInput
              id="entryType"
              value={formData.entryType}
              onChange={(e) => onChange('entryType', e.target.value as EntryTypeOption)}
              hasError={Boolean(errors.entryType)}
            >
              <option value="">{t.common.selectPlaceholder}</option>
              {ENTRY_KEYS.map((key) => (
                <option key={key} value={key}>
                  {t.options.entryTypes[key]}
                </option>
              ))}
            </SelectInput>
          </FormField>
        </div>

        <FormField
          id="purposeNote"
          label={t.step1.purposeNote}
          optionalTag={t.common.optional}
          error={errors.purposeNote}
        >
          <TextAreaInput
            id="purposeNote"
            value={formData.purposeNote}
            onChange={(e) => onChange('purposeNote', e.target.value)}
            placeholder={t.step1.purposeNotePlaceholder}
            rows={2}
          />
        </FormField>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <FormField
            id="arrivalDate"
            label={t.step1.arrivalDate}
            required
            error={errors.arrivalDate}
          >
            <TextInput
              id="arrivalDate"
              type="date"
              value={formData.arrivalDate}
              onChange={(e) => handleDateChange('arrivalDate', e.target.value)}
              hasError={Boolean(errors.arrivalDate)}
            />
          </FormField>

          <FormField
            id="departureDate"
            label={t.step1.departureDate}
            required
            error={errors.departureDate}
          >
            <TextInput
              id="departureDate"
              type="date"
              min={formData.arrivalDate || undefined}
              value={formData.departureDate}
              onChange={(e) => handleDateChange('departureDate', e.target.value)}
              hasError={Boolean(errors.departureDate)}
            />
          </FormField>

          <FormField
            id="intendedDays"
            label={t.step1.intendedDays}
            required
            hint={t.step1.intendedDaysHint}
            error={errors.intendedDays}
          >
            <TextInput
              id="intendedDays"
              type="number"
              min={1}
              inputMode="numeric"
              value={formData.intendedDays}
              onChange={(e) => onChange('intendedDays', e.target.value)}
              hasError={Boolean(errors.intendedDays)}
            />
          </FormField>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            id="entryNote"
            label={t.step1.entryNote}
            optionalTag={t.common.optional}
          >
            <TextInput
              id="entryNote"
              value={formData.entryNote}
              onChange={(e) => onChange('entryNote', e.target.value)}
              placeholder={t.step1.entryNotePlaceholder}
            />
          </FormField>

          <FormField
            id="diplomaticMission"
            label={t.step1.diplomaticMission}
            optionalTag={t.common.optional}
            hint={t.step1.diplomaticMissionHint}
          >
            <TextInput
              id="diplomaticMission"
              value={formData.diplomaticMission}
              onChange={(e) => onChange('diplomaticMission', e.target.value)}
              placeholder={t.step1.diplomaticMissionPlaceholder}
            />
          </FormField>
        </div>
      </SectionCard>

      <SectionCard title={t.step1.sectionPriorStay}>
        <FormField
          id="hasPriorSerbiaStay"
          label={t.step1.hasPriorSerbiaStay}
          required
          error={errors.hasPriorSerbiaStay}
        >
          <YesNoToggle
            id="hasPriorSerbiaStay"
            value={formData.hasPriorSerbiaStay}
            onChange={(val) => onChange('hasPriorSerbiaStay', val)}
            yesLabel={t.common.yes}
            noLabel={t.common.no}
            hasError={Boolean(errors.hasPriorSerbiaStay)}
          />
        </FormField>

        {formData.hasPriorSerbiaStay === 'yes' && (
          <FormField
            id="priorSerbiaStayDetails"
            label={t.step1.priorSerbiaStayDetails}
            required
            error={errors.priorSerbiaStayDetails}
          >
            <TextAreaInput
              id="priorSerbiaStayDetails"
              value={formData.priorSerbiaStayDetails}
              onChange={(e) => onChange('priorSerbiaStayDetails', e.target.value)}
              placeholder={t.step1.priorSerbiaStayDetailsPlaceholder}
              hasError={Boolean(errors.priorSerbiaStayDetails)}
            />
          </FormField>
        )}
      </SectionCard>
    </div>
  );
}
