export type SupportedLanguage = 'sr' | 'en' | 'zh' | 'ru';

export type StepId = 1 | 2 | 3 | 4 | 5 | 6;

export type YesNoChoice = 'yes' | 'no' | '';

export type EntryTypeOption = 'single' | 'two' | 'multiple' | '';

export type GenderOption = 'male' | 'female' | 'other' | '';

export type MaritalStatusOption =
  | 'single'
  | 'married'
  | 'divorced'
  | 'widowed'
  | 'separated'
  | '';

export type TravelDocumentTypeOption =
  | 'ordinary'
  | 'diplomatic'
  | 'service'
  | 'travel_document'
  | 'other'
  | '';

export type PurposeOption =
  | 'employment'
  | 'business'
  | 'tourism'
  | 'family_visit'
  | 'education'
  | 'medical'
  | 'transit'
  | 'other'
  | '';

export interface ChildEntry {
  id: string;
  fullName: string;
  dateOfBirth: string;
}

export interface VisaFormData {
  // Step 1 - Purpose & Basic Visa Info
  purposeOfTravel: PurposeOption;
  purposeNote: string;
  arrivalDate: string;
  departureDate: string;
  intendedDays: string;
  entryType: EntryTypeOption;
  entryNote: string;
  diplomaticMission: string;
  hasPriorSerbiaStay: YesNoChoice;
  priorSerbiaStayDetails: string;

  // Step 2 - Personal Details
  firstName: string;
  lastName: string;
  birthName: string;
  dateOfBirth: string;
  countryOfBirth: string;
  placeOfBirth: string;
  gender: GenderOption;
  nationalityAtBirth: string;
  currentNationality: string;
  maritalStatus: MaritalStatusOption;
  email: string;
  phoneCountryCode: string;
  phoneNumber: string;
  residentialStreet: string;
  residentialCity: string;
  residentialPostalCode: string;
  residentialCountry: string;
  occupation: string;
  employerName: string;
  employerAddress: string;

  // Step 3 - Family Details (Simplified)
  spouseFullName: string;
  spouseDateOfBirth: string;
  fatherFullName: string;
  fatherDateOfBirth: string;
  fatherNationality: string;
  motherFullName: string;
  motherDateOfBirth: string;
  motherNationality: string;
  children: ChildEntry[];

  // Step 4 - Travel Document (Passport) & Planned Stay in Serbia
  travelDocumentType: TravelDocumentTypeOption;
  passportNumber: string;
  passportIssuingCountry: string;
  passportPlaceOfIssue: string;
  passportIssueDate: string;
  passportExpiryDate: string;
  residingOutsideOriginCountry: YesNoChoice;
  residencePermitNumber: string;
  residencePermitExpiry: string;
  serbiaHostName: string;
  serbiaAddress: string;
  serbiaCity: string;
  serbiaContactPhone: string;
  serbiaContactEmail: string;

  // Step 6 - Consent
  consentConfirmed: boolean;
}

export type DocumentSlotKey =
  | 'biometricPhoto'
  | 'passportBioPage'
  | 'proofOfMeans'
  | 'travelInsurance'
  | 'supportingPurposeDoc'
  | 'additionalDoc';

export interface UploadedDocumentItem {
  slot: DocumentSlotKey;
  file: File;
  fileName: string;
  fileSize: number;
  fileType: string;
  previewUrl: string | null;
}

export type UploadedDocumentsMap = Partial<Record<DocumentSlotKey, UploadedDocumentItem>>;

export type ValidationErrors = Record<string, string>;

export interface DocumentSlotConfig {
  key: DocumentSlotKey;
  required: boolean;
  accept: string;
  allowedMimeTypes: string[];
  maxSizeBytes: number;
  imageOnly: boolean;
}
