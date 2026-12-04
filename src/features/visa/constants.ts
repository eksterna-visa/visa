import type { DocumentSlotConfig, StepId, VisaFormData } from './types';

export const EKSTERNA_LOGO_URL = 'https://eksterna.rs/images/logo_final_1logo_final.png';

export const LOCAL_STORAGE_DRAFT_KEY = 'eksterna_visa_wizard_draft_v1';
export const LOCAL_STORAGE_LANG_KEY = 'eksterna_visa_wizard_lang_v1';
export const ADMIN_SESSION_STORAGE_KEY = 'eksterna_visa_admin_auth_v1';

export const MAX_DOCUMENT_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export const STEP_IDS: StepId[] = [1, 2, 3, 4, 5, 6];

export const INITIAL_VISA_FORM_DATA: VisaFormData = {
  // Step 1
  purposeOfTravel: '',
  purposeNote: '',
  arrivalDate: '',
  departureDate: '',
  intendedDays: '',
  entryType: '',
  entryNote: '',
  diplomaticMission: '',
  hasPriorSerbiaStay: '',
  priorSerbiaStayDetails: '',

  // Step 2
  firstName: '',
  lastName: '',
  birthName: '',
  dateOfBirth: '',
  countryOfBirth: '',
  placeOfBirth: '',
  gender: '',
  nationalityAtBirth: '',
  currentNationality: '',
  maritalStatus: '',
  email: '',
  phoneCountryCode: '+',
  phoneNumber: '',
  residentialStreet: '',
  residentialCity: '',
  residentialPostalCode: '',
  residentialCountry: '',
  occupation: '',
  employerName: '',
  employerAddress: '',

  // Step 3
  spouseFullName: '',
  spouseDateOfBirth: '',
  fatherFullName: '',
  fatherDateOfBirth: '',
  fatherNationality: '',
  motherFullName: '',
  motherDateOfBirth: '',
  motherNationality: '',
  children: [],

  // Step 4
  travelDocumentType: 'ordinary',
  passportNumber: '',
  passportIssuingCountry: '',
  passportPlaceOfIssue: '',
  passportIssueDate: '',
  passportExpiryDate: '',
  residingOutsideOriginCountry: '',
  residencePermitNumber: '',
  residencePermitExpiry: '',
  serbiaHostName: '',
  serbiaAddress: '',
  serbiaCity: '',
  serbiaContactPhone: '',
  serbiaContactEmail: '',

  // Step 6
  consentConfirmed: false,
};

export const DOCUMENT_SLOTS: DocumentSlotConfig[] = [
  {
    key: 'biometricPhoto',
    required: true,
    accept: 'image/jpeg,image/png,.jpg,.jpeg,.png',
    allowedMimeTypes: ['image/jpeg', 'image/png'],
    maxSizeBytes: MAX_DOCUMENT_SIZE_BYTES,
    imageOnly: true,
  },
  {
    key: 'passportBioPage',
    required: true,
    accept: 'image/jpeg,image/png,application/pdf,.jpg,.jpeg,.png,.pdf',
    allowedMimeTypes: ['image/jpeg', 'image/png', 'application/pdf'],
    maxSizeBytes: MAX_DOCUMENT_SIZE_BYTES,
    imageOnly: false,
  },
  {
    key: 'proofOfMeans',
    required: true,
    accept: 'image/jpeg,image/png,application/pdf,.jpg,.jpeg,.png,.pdf',
    allowedMimeTypes: ['image/jpeg', 'image/png', 'application/pdf'],
    maxSizeBytes: MAX_DOCUMENT_SIZE_BYTES,
    imageOnly: false,
  },
  {
    key: 'travelInsurance',
    required: true,
    accept: 'image/jpeg,image/png,application/pdf,.jpg,.jpeg,.png,.pdf',
    allowedMimeTypes: ['image/jpeg', 'image/png', 'application/pdf'],
    maxSizeBytes: MAX_DOCUMENT_SIZE_BYTES,
    imageOnly: false,
  },
  {
    key: 'supportingPurposeDoc',
    required: true,
    accept: 'image/jpeg,image/png,application/pdf,.jpg,.jpeg,.png,.pdf',
    allowedMimeTypes: ['image/jpeg', 'image/png', 'application/pdf'],
    maxSizeBytes: MAX_DOCUMENT_SIZE_BYTES,
    imageOnly: false,
  },
  {
    key: 'additionalDoc',
    required: false,
    accept: 'image/jpeg,image/png,application/pdf,.jpg,.jpeg,.png,.pdf',
    allowedMimeTypes: ['image/jpeg', 'image/png', 'application/pdf'],
    maxSizeBytes: MAX_DOCUMENT_SIZE_BYTES,
    imageOnly: false,
  },
];
