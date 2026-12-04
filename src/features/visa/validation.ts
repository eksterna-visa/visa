import { DOCUMENT_SLOTS } from './constants';
import type { VisaTranslations } from './i18n/types';
import type { StepId, UploadedDocumentsMap, ValidationErrors, VisaFormData } from './types';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function calculateDaysBetween(startDate: string, endDate: string): number | null {
  if (!startDate || !endDate) return null;
  const start = new Date(`${startDate}T00:00:00Z`);
  const end = new Date(`${endDate}T00:00:00Z`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return null;

  const diffMs = end.getTime() - start.getTime();
  if (diffMs < 0) return null;
  // Inclusive day count for travel dates (at least 1 day)
  return Math.floor(diffMs / (1000 * 60 * 60 * 24)) + 1;
}

export function validateStep(
  step: StepId,
  formData: VisaFormData,
  documents: UploadedDocumentsMap,
  t: VisaTranslations,
): ValidationErrors {
  const errors: ValidationErrors = {};

  if (step === 1) {
    if (!formData.purposeOfTravel) {
      errors.purposeOfTravel = t.validation.requiredField;
    }
    if (!formData.arrivalDate) {
      errors.arrivalDate = t.validation.requiredField;
    }
    if (!formData.departureDate) {
      errors.departureDate = t.validation.requiredField;
    } else if (formData.arrivalDate && formData.departureDate < formData.arrivalDate) {
      errors.departureDate = t.validation.invalidDateOrder;
    }

    const parsedDays = Number.parseInt(formData.intendedDays, 10);
    if (!formData.intendedDays.trim()) {
      errors.intendedDays = t.validation.requiredField;
    } else if (Number.isNaN(parsedDays) || parsedDays < 1) {
      errors.intendedDays = t.validation.invalidPositiveDays;
    }

    if (!formData.entryType) {
      errors.entryType = t.validation.requiredField;
    }
    if (!formData.hasPriorSerbiaStay) {
      errors.hasPriorSerbiaStay = t.validation.requiredField;
    } else if (formData.hasPriorSerbiaStay === 'yes' && !formData.priorSerbiaStayDetails.trim()) {
      errors.priorSerbiaStayDetails = t.validation.requiredField;
    }
  }

  if (step === 2) {
    const requiredTextFields: Array<keyof VisaFormData> = [
      'firstName',
      'lastName',
      'dateOfBirth',
      'countryOfBirth',
      'placeOfBirth',
      'gender',
      'nationalityAtBirth',
      'currentNationality',
      'maritalStatus',
      'phoneNumber',
      'residentialStreet',
      'residentialCity',
      'residentialCountry',
      'occupation',
    ];

    for (const field of requiredTextFields) {
      const value = formData[field];
      if (typeof value === 'string' && !value.trim()) {
        errors[field] = t.validation.requiredField;
      }
    }

    if (!formData.phoneCountryCode.trim() || formData.phoneCountryCode.trim() === '+') {
      errors.phoneCountryCode = t.validation.requiredField;
    }

    if (!formData.email.trim()) {
      errors.email = t.validation.requiredField;
    } else if (!EMAIL_REGEX.test(formData.email.trim())) {
      errors.email = t.validation.invalidEmail;
    }
  }

  if (step === 3) {
    formData.children.forEach((child, index) => {
      if (!child.fullName.trim()) {
        errors[`children.${index}.fullName`] = t.validation.requiredField;
      }
    });
  }

  if (step === 4) {
    const requiredFields: Array<keyof VisaFormData> = [
      'travelDocumentType',
      'passportNumber',
      'passportIssuingCountry',
      'passportPlaceOfIssue',
      'passportIssueDate',
      'passportExpiryDate',
      'residingOutsideOriginCountry',
      'serbiaHostName',
      'serbiaAddress',
      'serbiaCity',
    ];

    for (const field of requiredFields) {
      const value = formData[field];
      if (typeof value === 'string' && !value.trim()) {
        errors[field] = t.validation.requiredField;
      }
    }

    if (
      formData.passportIssueDate &&
      formData.passportExpiryDate &&
      formData.passportExpiryDate <= formData.passportIssueDate
    ) {
      errors.passportExpiryDate = t.validation.invalidPassportExpiry;
    }

    if (formData.residingOutsideOriginCountry === 'yes') {
      if (!formData.residencePermitNumber.trim()) {
        errors.residencePermitNumber = t.validation.requiredField;
      }
      if (!formData.residencePermitExpiry) {
        errors.residencePermitExpiry = t.validation.requiredField;
      }
    }

    if (formData.serbiaContactEmail.trim() && !EMAIL_REGEX.test(formData.serbiaContactEmail.trim())) {
      errors.serbiaContactEmail = t.validation.invalidEmail;
    }
  }

  if (step === 5) {
    for (const slot of DOCUMENT_SLOTS) {
      if (slot.required && !documents[slot.key]) {
        errors[`doc.${slot.key}`] = t.validation.requiredDocument;
      }
    }
  }

  if (step === 6) {
    if (!formData.consentConfirmed) {
      errors.consentConfirmed = t.validation.consentRequired;
    }
  }

  return errors;
}
