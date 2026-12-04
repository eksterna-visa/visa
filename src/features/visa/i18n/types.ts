import type {
  DocumentSlotKey,
  EntryTypeOption,
  GenderOption,
  MaritalStatusOption,
  PurposeOption,
  StepId,
  TravelDocumentTypeOption,
} from '../types';

export interface VisaTranslations {
  brand: {
    name: string;
    agencySubtitle: string;
    pageTitle: string;
    pageSubtitle: string;
    footerNote: string;
    adminPortalLink: string;
    draftSaved: string;
    clearDraft: string;
    clearDraftConfirm: string;
  };
  common: {
    stepOf: string;
    previous: string;
    next: string;
    submit: string;
    submitting: string;
    edit: string;
    required: string;
    optional: string;
    yes: string;
    no: string;
    selectPlaceholder: string;
    notProvided: string;
    addChild: string;
    remove: string;
    daysUnit: string;
    maxFileSizeNote: string;
    uploadButton: string;
    replaceButton: string;
    removeFileButton: string;
    previewLabel: string;
    pdfUploaded: string;
    fileReloadNote: string;
  };
  steps: Record<
    StepId,
    {
      shortTitle: string;
      title: string;
      description: string;
    }
  >;
  options: {
    purposes: Record<Exclude<PurposeOption, ''>, string>;
    entryTypes: Record<Exclude<EntryTypeOption, ''>, string>;
    genders: Record<Exclude<GenderOption, ''>, string>;
    maritalStatuses: Record<Exclude<MaritalStatusOption, ''>, string>;
    travelDocumentTypes: Record<Exclude<TravelDocumentTypeOption, ''>, string>;
  };
  step1: {
    sectionTrip: string;
    purposeOfTravel: string;
    purposeNote: string;
    purposeNotePlaceholder: string;
    arrivalDate: string;
    departureDate: string;
    intendedDays: string;
    intendedDaysHint: string;
    entryType: string;
    entryNote: string;
    entryNotePlaceholder: string;
    diplomaticMission: string;
    diplomaticMissionPlaceholder: string;
    diplomaticMissionHint: string;
    sectionPriorStay: string;
    hasPriorSerbiaStay: string;
    priorSerbiaStayDetails: string;
    priorSerbiaStayDetailsPlaceholder: string;
  };
  step2: {
    sectionIdentity: string;
    firstName: string;
    firstNamePlaceholder: string;
    lastName: string;
    lastNamePlaceholder: string;
    birthName: string;
    birthNamePlaceholder: string;
    dateOfBirth: string;
    countryOfBirth: string;
    countryOfBirthPlaceholder: string;
    placeOfBirth: string;
    placeOfBirthPlaceholder: string;
    gender: string;
    nationalityAtBirth: string;
    nationalityAtBirthPlaceholder: string;
    currentNationality: string;
    currentNationalityPlaceholder: string;
    maritalStatus: string;
    sectionContact: string;
    email: string;
    emailPlaceholder: string;
    phoneCountryCode: string;
    phoneNumber: string;
    phoneNumberPlaceholder: string;
    residentialStreet: string;
    residentialStreetPlaceholder: string;
    residentialCity: string;
    residentialCityPlaceholder: string;
    residentialPostalCode: string;
    residentialPostalCodePlaceholder: string;
    residentialCountry: string;
    residentialCountryPlaceholder: string;
    sectionOccupation: string;
    occupation: string;
    occupationPlaceholder: string;
    employerName: string;
    employerNamePlaceholder: string;
    employerAddress: string;
    employerAddressPlaceholder: string;
  };
  step3: {
    introBanner: string;
    sectionSpouse: string;
    spouseMarriedHint: string;
    spouseFullName: string;
    spouseFullNamePlaceholder: string;
    spouseDateOfBirth: string;
    sectionParents: string;
    fatherFullName: string;
    fatherFullNamePlaceholder: string;
    fatherDateOfBirth: string;
    fatherNationality: string;
    fatherNationalityPlaceholder: string;
    motherFullName: string;
    motherFullNamePlaceholder: string;
    motherDateOfBirth: string;
    motherNationality: string;
    motherNationalityPlaceholder: string;
    sectionChildren: string;
    childrenHint: string;
    childLabel: string;
    childFullName: string;
    childFullNamePlaceholder: string;
    childDateOfBirth: string;
    noChildrenAdded: string;
  };
  step4: {
    sectionPassport: string;
    travelDocumentType: string;
    passportNumber: string;
    passportNumberPlaceholder: string;
    passportIssuingCountry: string;
    passportIssuingCountryPlaceholder: string;
    passportPlaceOfIssue: string;
    passportPlaceOfIssuePlaceholder: string;
    passportIssueDate: string;
    passportExpiryDate: string;
    sectionResidence: string;
    residingOutsideOriginCountry: string;
    residencePermitNumber: string;
    residencePermitNumberPlaceholder: string;
    residencePermitExpiry: string;
    sectionSerbiaStay: string;
    serbiaHostName: string;
    serbiaHostNamePlaceholder: string;
    serbiaAddress: string;
    serbiaAddressPlaceholder: string;
    serbiaCity: string;
    serbiaCityPlaceholder: string;
    serbiaContactPhone: string;
    serbiaContactPhonePlaceholder: string;
    serbiaContactEmail: string;
    serbiaContactEmailPlaceholder: string;
  };
  step5: {
    introBanner: string;
    slots: Record<
      DocumentSlotKey,
      {
        title: string;
        description: string;
        acceptedFormats: string;
      }
    >;
  };
  step6: {
    introBanner: string;
    sectionDocuments: string;
    noFileUploaded: string;
    childrenCount: string;
    consentTitle: string;
    consentLabel: string;
    submitError: string;
  };
  success: {
    badge: string;
    title: string;
    subtitle: string;
    referenceLabel: string;
    submittedAtLabel: string;
    nextStepsTitle: string;
    nextStepsList: string[];
    newApplicationButton: string;
  };
  validation: {
    requiredField: string;
    invalidEmail: string;
    invalidDateOrder: string;
    invalidPassportExpiry: string;
    invalidPositiveDays: string;
    invalidFileType: string;
    invalidFileSize: string;
    requiredDocument: string;
    consentRequired: string;
    fixErrorsBanner: string;
  };
  admin: {
    portalTitle: string;
    portalSubtitle: string;
    backToIntake: string;
    logout: string;
    login: {
      title: string;
      subtitle: string;
      usernameLabel: string;
      usernamePlaceholder: string;
      passwordLabel: string;
      passwordPlaceholder: string;
      submitButton: string;
      invalidCredentials: string;
      securityNote: string;
    };
    stats: {
      total: string;
      new: string;
      inReview: string;
      missingDocs: string;
      readyOrCompleted: string;
    };
    statuses: {
      new: string;
      in_review: string;
      missing_docs: string;
      ready_completed: string;
    };
    connection: {
      supabaseConnected: string;
      supabaseError: string;
      connecting: string;
    };
    errors: {
      loadFailed: string;
      saveFailed: string;
      statusFailed: string;
      deleteFailed: string;
    };
    controls: {
      searchPlaceholder: string;
      filterStatusLabel: string;
      allStatuses: string;
      filterPurposeLabel: string;
      allPurposes: string;
      filterDateFrom: string;
      filterDateTo: string;
      clearFilters: string;
      refresh: string;
    };
    table: {
      reference: string;
      applicant: string;
      passport: string;
      purpose: string;
      travelDates: string;
      status: string;
      submittedAt: string;
      actions: string;
      viewDetails: string;
      editRecord: string;
      quickStatusAria: string;
      emptyTitle: string;
      emptySubtitle: string;
    };
    detail: {
      title: string;
      editModeTitle: string;
      enterEditMode: string;
      cancelEdit: string;
      close: string;
      statusLabel: string;
      adminNotesLabel: string;
      adminNotesPlaceholder: string;
      saveChanges: string;
      savingChanges: string;
      loadingDocuments: string;
      changesSaved: string;
      applicationUpdatedToast: string;
      statusUpdatedToast: string;
      phoneFullLabel: string;
      addDocumentLabel: string;
      printAction: string;
      exportJsonAction: string;
      copySummaryAction: string;
      copiedFeedback: string;
      deleteAction: string;
      deleteConfirm: string;
      openOrDownloadFile: string;
      noPreviewAvailable: string;
      fileSizeLabel: string;
      fileTypeLabel: string;
      submittedOnLabel: string;
      updatedOnLabel: string;
    };
  };
}
