import type { VisaTranslations } from '../../i18n/types';
import type { GenderOption, MaritalStatusOption, ValidationErrors, VisaFormData } from '../../types';
import { FormField, SectionCard, SelectInput, TextInput } from '../FormControls';

interface Step2PersonalDetailsProps {
  formData: VisaFormData;
  errors: ValidationErrors;
  t: VisaTranslations;
  onChange: <K extends keyof VisaFormData>(field: K, value: VisaFormData[K]) => void;
}

const GENDER_KEYS: Array<Exclude<GenderOption, ''>> = ['male', 'female', 'other'];

const MARITAL_STATUS_KEYS: Array<Exclude<MaritalStatusOption, ''>> = [
  'single',
  'married',
  'divorced',
  'widowed',
  'separated',
];

export function Step2PersonalDetails({
  formData,
  errors,
  t,
  onChange,
}: Step2PersonalDetailsProps) {
  return (
    <div className="space-y-5">
      <SectionCard title={t.step2.sectionIdentity}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            id="firstName"
            label={t.step2.firstName}
            required
            error={errors.firstName}
          >
            <TextInput
              id="firstName"
              value={formData.firstName}
              onChange={(e) => onChange('firstName', e.target.value)}
              placeholder={t.step2.firstNamePlaceholder}
              autoComplete="given-name"
              hasError={Boolean(errors.firstName)}
            />
          </FormField>

          <FormField
            id="lastName"
            label={t.step2.lastName}
            required
            error={errors.lastName}
          >
            <TextInput
              id="lastName"
              value={formData.lastName}
              onChange={(e) => onChange('lastName', e.target.value)}
              placeholder={t.step2.lastNamePlaceholder}
              autoComplete="family-name"
              hasError={Boolean(errors.lastName)}
            />
          </FormField>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            id="birthName"
            label={t.step2.birthName}
            optionalTag={t.common.optional}
          >
            <TextInput
              id="birthName"
              value={formData.birthName}
              onChange={(e) => onChange('birthName', e.target.value)}
              placeholder={t.step2.birthNamePlaceholder}
            />
          </FormField>

          <FormField
            id="dateOfBirth"
            label={t.step2.dateOfBirth}
            required
            error={errors.dateOfBirth}
          >
            <TextInput
              id="dateOfBirth"
              type="date"
              value={formData.dateOfBirth}
              onChange={(e) => onChange('dateOfBirth', e.target.value)}
              autoComplete="bday"
              hasError={Boolean(errors.dateOfBirth)}
            />
          </FormField>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            id="countryOfBirth"
            label={t.step2.countryOfBirth}
            required
            error={errors.countryOfBirth}
          >
            <TextInput
              id="countryOfBirth"
              value={formData.countryOfBirth}
              onChange={(e) => onChange('countryOfBirth', e.target.value)}
              placeholder={t.step2.countryOfBirthPlaceholder}
              hasError={Boolean(errors.countryOfBirth)}
            />
          </FormField>

          <FormField
            id="placeOfBirth"
            label={t.step2.placeOfBirth}
            required
            error={errors.placeOfBirth}
          >
            <TextInput
              id="placeOfBirth"
              value={formData.placeOfBirth}
              onChange={(e) => onChange('placeOfBirth', e.target.value)}
              placeholder={t.step2.placeOfBirthPlaceholder}
              hasError={Boolean(errors.placeOfBirth)}
            />
          </FormField>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            id="gender"
            label={t.step2.gender}
            required
            error={errors.gender}
          >
            <SelectInput
              id="gender"
              value={formData.gender}
              onChange={(e) => onChange('gender', e.target.value as GenderOption)}
              hasError={Boolean(errors.gender)}
            >
              <option value="">{t.common.selectPlaceholder}</option>
              {GENDER_KEYS.map((key) => (
                <option key={key} value={key}>
                  {t.options.genders[key]}
                </option>
              ))}
            </SelectInput>
          </FormField>

          <FormField
            id="maritalStatus"
            label={t.step2.maritalStatus}
            required
            error={errors.maritalStatus}
          >
            <SelectInput
              id="maritalStatus"
              value={formData.maritalStatus}
              onChange={(e) => onChange('maritalStatus', e.target.value as MaritalStatusOption)}
              hasError={Boolean(errors.maritalStatus)}
            >
              <option value="">{t.common.selectPlaceholder}</option>
              {MARITAL_STATUS_KEYS.map((key) => (
                <option key={key} value={key}>
                  {t.options.maritalStatuses[key]}
                </option>
              ))}
            </SelectInput>
          </FormField>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            id="nationalityAtBirth"
            label={t.step2.nationalityAtBirth}
            required
            error={errors.nationalityAtBirth}
          >
            <TextInput
              id="nationalityAtBirth"
              value={formData.nationalityAtBirth}
              onChange={(e) => onChange('nationalityAtBirth', e.target.value)}
              placeholder={t.step2.nationalityAtBirthPlaceholder}
              hasError={Boolean(errors.nationalityAtBirth)}
            />
          </FormField>

          <FormField
            id="currentNationality"
            label={t.step2.currentNationality}
            required
            error={errors.currentNationality}
          >
            <TextInput
              id="currentNationality"
              value={formData.currentNationality}
              onChange={(e) => onChange('currentNationality', e.target.value)}
              placeholder={t.step2.currentNationalityPlaceholder}
              hasError={Boolean(errors.currentNationality)}
            />
          </FormField>
        </div>
      </SectionCard>

      <SectionCard title={t.step2.sectionContact}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            id="email"
            label={t.step2.email}
            required
            error={errors.email}
          >
            <TextInput
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => onChange('email', e.target.value)}
              placeholder={t.step2.emailPlaceholder}
              autoComplete="email"
              hasError={Boolean(errors.email)}
            />
          </FormField>

          <div className="grid grid-cols-[110px_1fr] gap-2.5">
            <FormField
              id="phoneCountryCode"
              label={t.step2.phoneCountryCode}
              required
              error={errors.phoneCountryCode}
            >
              <TextInput
                id="phoneCountryCode"
                value={formData.phoneCountryCode}
                onChange={(e) => onChange('phoneCountryCode', e.target.value)}
                placeholder="+86"
                inputMode="tel"
                hasError={Boolean(errors.phoneCountryCode)}
              />
            </FormField>

            <FormField
              id="phoneNumber"
              label={t.step2.phoneNumber}
              required
              error={errors.phoneNumber}
            >
              <TextInput
                id="phoneNumber"
                type="tel"
                value={formData.phoneNumber}
                onChange={(e) => onChange('phoneNumber', e.target.value)}
                placeholder={t.step2.phoneNumberPlaceholder}
                autoComplete="tel-national"
                hasError={Boolean(errors.phoneNumber)}
              />
            </FormField>
          </div>
        </div>

        <FormField
          id="residentialStreet"
          label={t.step2.residentialStreet}
          required
          error={errors.residentialStreet}
        >
          <TextInput
            id="residentialStreet"
            value={formData.residentialStreet}
            onChange={(e) => onChange('residentialStreet', e.target.value)}
            placeholder={t.step2.residentialStreetPlaceholder}
            autoComplete="street-address"
            hasError={Boolean(errors.residentialStreet)}
          />
        </FormField>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <FormField
            id="residentialCity"
            label={t.step2.residentialCity}
            required
            error={errors.residentialCity}
          >
            <TextInput
              id="residentialCity"
              value={formData.residentialCity}
              onChange={(e) => onChange('residentialCity', e.target.value)}
              placeholder={t.step2.residentialCityPlaceholder}
              autoComplete="address-level2"
              hasError={Boolean(errors.residentialCity)}
            />
          </FormField>

          <FormField
            id="residentialPostalCode"
            label={t.step2.residentialPostalCode}
            optionalTag={t.common.optional}
          >
            <TextInput
              id="residentialPostalCode"
              value={formData.residentialPostalCode}
              onChange={(e) => onChange('residentialPostalCode', e.target.value)}
              placeholder={t.step2.residentialPostalCodePlaceholder}
              autoComplete="postal-code"
            />
          </FormField>

          <FormField
            id="residentialCountry"
            label={t.step2.residentialCountry}
            required
            error={errors.residentialCountry}
          >
            <TextInput
              id="residentialCountry"
              value={formData.residentialCountry}
              onChange={(e) => onChange('residentialCountry', e.target.value)}
              placeholder={t.step2.residentialCountryPlaceholder}
              autoComplete="country-name"
              hasError={Boolean(errors.residentialCountry)}
            />
          </FormField>
        </div>
      </SectionCard>

      <SectionCard title={t.step2.sectionOccupation}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            id="occupation"
            label={t.step2.occupation}
            required
            error={errors.occupation}
          >
            <TextInput
              id="occupation"
              value={formData.occupation}
              onChange={(e) => onChange('occupation', e.target.value)}
              placeholder={t.step2.occupationPlaceholder}
              autoComplete="organization-title"
              hasError={Boolean(errors.occupation)}
            />
          </FormField>

          <FormField
            id="employerName"
            label={t.step2.employerName}
            optionalTag={t.common.optional}
          >
            <TextInput
              id="employerName"
              value={formData.employerName}
              onChange={(e) => onChange('employerName', e.target.value)}
              placeholder={t.step2.employerNamePlaceholder}
              autoComplete="organization"
            />
          </FormField>
        </div>

        <FormField
          id="employerAddress"
          label={t.step2.employerAddress}
          optionalTag={t.common.optional}
        >
          <TextInput
            id="employerAddress"
            value={formData.employerAddress}
            onChange={(e) => onChange('employerAddress', e.target.value)}
            placeholder={t.step2.employerAddressPlaceholder}
          />
        </FormField>
      </SectionCard>
    </div>
  );
}
