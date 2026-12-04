import type { VisaTranslations } from '../../i18n/types';
import type { TravelDocumentTypeOption, ValidationErrors, VisaFormData } from '../../types';
import { FormField, SectionCard, SelectInput, TextInput, YesNoToggle } from '../FormControls';

interface Step4PassportStayProps {
  formData: VisaFormData;
  errors: ValidationErrors;
  t: VisaTranslations;
  onChange: <K extends keyof VisaFormData>(field: K, value: VisaFormData[K]) => void;
}

const TRAVEL_DOC_KEYS: Array<Exclude<TravelDocumentTypeOption, ''>> = [
  'ordinary',
  'diplomatic',
  'service',
  'travel_document',
  'other',
];

export function Step4PassportStay({
  formData,
  errors,
  t,
  onChange,
}: Step4PassportStayProps) {
  return (
    <div className="space-y-5">
      <SectionCard title={t.step4.sectionPassport}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            id="travelDocumentType"
            label={t.step4.travelDocumentType}
            required
            error={errors.travelDocumentType}
          >
            <SelectInput
              id="travelDocumentType"
              value={formData.travelDocumentType}
              onChange={(e) =>
                onChange('travelDocumentType', e.target.value as TravelDocumentTypeOption)
              }
              hasError={Boolean(errors.travelDocumentType)}
            >
              <option value="">{t.common.selectPlaceholder}</option>
              {TRAVEL_DOC_KEYS.map((key) => (
                <option key={key} value={key}>
                  {t.options.travelDocumentTypes[key]}
                </option>
              ))}
            </SelectInput>
          </FormField>

          <FormField
            id="passportNumber"
            label={t.step4.passportNumber}
            required
            error={errors.passportNumber}
          >
            <TextInput
              id="passportNumber"
              value={formData.passportNumber}
              onChange={(e) => onChange('passportNumber', e.target.value)}
              placeholder={t.step4.passportNumberPlaceholder}
              hasError={Boolean(errors.passportNumber)}
            />
          </FormField>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            id="passportIssuingCountry"
            label={t.step4.passportIssuingCountry}
            required
            error={errors.passportIssuingCountry}
          >
            <TextInput
              id="passportIssuingCountry"
              value={formData.passportIssuingCountry}
              onChange={(e) => onChange('passportIssuingCountry', e.target.value)}
              placeholder={t.step4.passportIssuingCountryPlaceholder}
              hasError={Boolean(errors.passportIssuingCountry)}
            />
          </FormField>

          <FormField
            id="passportPlaceOfIssue"
            label={t.step4.passportPlaceOfIssue}
            required
            error={errors.passportPlaceOfIssue}
          >
            <TextInput
              id="passportPlaceOfIssue"
              value={formData.passportPlaceOfIssue}
              onChange={(e) => onChange('passportPlaceOfIssue', e.target.value)}
              placeholder={t.step4.passportPlaceOfIssuePlaceholder}
              hasError={Boolean(errors.passportPlaceOfIssue)}
            />
          </FormField>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            id="passportIssueDate"
            label={t.step4.passportIssueDate}
            required
            error={errors.passportIssueDate}
          >
            <TextInput
              id="passportIssueDate"
              type="date"
              value={formData.passportIssueDate}
              onChange={(e) => onChange('passportIssueDate', e.target.value)}
              hasError={Boolean(errors.passportIssueDate)}
            />
          </FormField>

          <FormField
            id="passportExpiryDate"
            label={t.step4.passportExpiryDate}
            required
            error={errors.passportExpiryDate}
          >
            <TextInput
              id="passportExpiryDate"
              type="date"
              min={formData.passportIssueDate || undefined}
              value={formData.passportExpiryDate}
              onChange={(e) => onChange('passportExpiryDate', e.target.value)}
              hasError={Boolean(errors.passportExpiryDate)}
            />
          </FormField>
        </div>
      </SectionCard>

      <SectionCard title={t.step4.sectionResidence}>
        <FormField
          id="residingOutsideOriginCountry"
          label={t.step4.residingOutsideOriginCountry}
          required
          error={errors.residingOutsideOriginCountry}
        >
          <YesNoToggle
            id="residingOutsideOriginCountry"
            value={formData.residingOutsideOriginCountry}
            onChange={(val) => onChange('residingOutsideOriginCountry', val)}
            yesLabel={t.common.yes}
            noLabel={t.common.no}
            hasError={Boolean(errors.residingOutsideOriginCountry)}
          />
        </FormField>

        {formData.residingOutsideOriginCountry === 'yes' && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField
              id="residencePermitNumber"
              label={t.step4.residencePermitNumber}
              required
              error={errors.residencePermitNumber}
            >
              <TextInput
                id="residencePermitNumber"
                value={formData.residencePermitNumber}
                onChange={(e) => onChange('residencePermitNumber', e.target.value)}
                placeholder={t.step4.residencePermitNumberPlaceholder}
                hasError={Boolean(errors.residencePermitNumber)}
              />
            </FormField>

            <FormField
              id="residencePermitExpiry"
              label={t.step4.residencePermitExpiry}
              required
              error={errors.residencePermitExpiry}
            >
              <TextInput
                id="residencePermitExpiry"
                type="date"
                value={formData.residencePermitExpiry}
                onChange={(e) => onChange('residencePermitExpiry', e.target.value)}
                hasError={Boolean(errors.residencePermitExpiry)}
              />
            </FormField>
          </div>
        )}
      </SectionCard>

      <SectionCard title={t.step4.sectionSerbiaStay}>
        <FormField
          id="serbiaHostName"
          label={t.step4.serbiaHostName}
          required
          error={errors.serbiaHostName}
        >
          <TextInput
            id="serbiaHostName"
            value={formData.serbiaHostName}
            onChange={(e) => onChange('serbiaHostName', e.target.value)}
            placeholder={t.step4.serbiaHostNamePlaceholder}
            hasError={Boolean(errors.serbiaHostName)}
          />
        </FormField>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            id="serbiaAddress"
            label={t.step4.serbiaAddress}
            required
            error={errors.serbiaAddress}
          >
            <TextInput
              id="serbiaAddress"
              value={formData.serbiaAddress}
              onChange={(e) => onChange('serbiaAddress', e.target.value)}
              placeholder={t.step4.serbiaAddressPlaceholder}
              hasError={Boolean(errors.serbiaAddress)}
            />
          </FormField>

          <FormField
            id="serbiaCity"
            label={t.step4.serbiaCity}
            required
            error={errors.serbiaCity}
          >
            <TextInput
              id="serbiaCity"
              value={formData.serbiaCity}
              onChange={(e) => onChange('serbiaCity', e.target.value)}
              placeholder={t.step4.serbiaCityPlaceholder}
              hasError={Boolean(errors.serbiaCity)}
            />
          </FormField>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            id="serbiaContactPhone"
            label={t.step4.serbiaContactPhone}
            optionalTag={t.common.optional}
          >
            <TextInput
              id="serbiaContactPhone"
              type="tel"
              value={formData.serbiaContactPhone}
              onChange={(e) => onChange('serbiaContactPhone', e.target.value)}
              placeholder={t.step4.serbiaContactPhonePlaceholder}
            />
          </FormField>

          <FormField
            id="serbiaContactEmail"
            label={t.step4.serbiaContactEmail}
            optionalTag={t.common.optional}
            error={errors.serbiaContactEmail}
          >
            <TextInput
              id="serbiaContactEmail"
              type="email"
              value={formData.serbiaContactEmail}
              onChange={(e) => onChange('serbiaContactEmail', e.target.value)}
              placeholder={t.step4.serbiaContactEmailPlaceholder}
              hasError={Boolean(errors.serbiaContactEmail)}
            />
          </FormField>
        </div>
      </SectionCard>
    </div>
  );
}
