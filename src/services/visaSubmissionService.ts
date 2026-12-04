import { DOCUMENT_SLOTS } from '../features/visa/constants';
import { TRANSLATIONS } from '../features/visa/i18n';
import type {
  DocumentSlotKey,
  SupportedLanguage,
  UploadedDocumentsMap,
  VisaFormData,
} from '../features/visa/types';
import {
  requireSupabaseClient,
  VISA_APPLICATIONS_TABLE,
  VISA_DOCUMENTS_BUCKET,
} from '../lib/supabase';

export type VisaApplicationStatus =
  | 'new'
  | 'in_review'
  | 'missing_docs'
  | 'ready_completed';

export const VISA_APPLICATION_STATUSES: VisaApplicationStatus[] = [
  'new',
  'in_review',
  'missing_docs',
  'ready_completed',
];

export interface SubmittedDocumentMetadata {
  slot: DocumentSlotKey;
  label: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  storagePath: string;
  signedUrl?: string;
}

interface StoredSupabaseDocumentJson {
  slotKey: DocumentSlotKey;
  label: string;
  fileName: string;
  mimeType: string;
  size: number;
  storagePath: string;
}

export interface VisaSubmissionPayload {
  id?: string;
  referenceId: string;
  submittedAt: string;
  language: SupportedLanguage;
  purposeAndBasicInfo: {
    purposeOfTravel: VisaFormData['purposeOfTravel'];
    purposeNote: string;
    arrivalDate: string;
    departureDate: string;
    intendedDays: number | null;
    entryType: VisaFormData['entryType'];
    entryNote: string;
    diplomaticMission: string;
    hasPriorSerbiaStay: VisaFormData['hasPriorSerbiaStay'];
    priorSerbiaStayDetails: string;
  };
  personalDetails: {
    firstName: string;
    lastName: string;
    birthName: string;
    dateOfBirth: string;
    countryOfBirth: string;
    placeOfBirth: string;
    gender: VisaFormData['gender'];
    nationalityAtBirth: string;
    currentNationality: string;
    maritalStatus: VisaFormData['maritalStatus'];
    email: string;
    phone: string;
    residentialAddress: {
      street: string;
      city: string;
      postalCode: string;
      country: string;
    };
    occupation: string;
    employerName: string;
    employerAddress: string;
  };
  familyDetails: {
    spouseFullName: string;
    spouseDateOfBirth: string;
    father: {
      fullName: string;
      dateOfBirth: string;
      nationality: string;
    };
    mother: {
      fullName: string;
      dateOfBirth: string;
      nationality: string;
    };
    children: Array<{
      fullName: string;
      dateOfBirth: string;
    }>;
  };
  travelDocumentAndStay: {
    travelDocumentType: VisaFormData['travelDocumentType'];
    passportNumber: string;
    passportIssuingCountry: string;
    passportPlaceOfIssue: string;
    passportIssueDate: string;
    passportExpiryDate: string;
    residingOutsideOriginCountry: VisaFormData['residingOutsideOriginCountry'];
    residencePermitNumber: string;
    residencePermitExpiry: string;
    plannedStayInSerbia: {
      hostName: string;
      address: string;
      city: string;
      contactPhone: string;
      contactEmail: string;
    };
  };
  documents: SubmittedDocumentMetadata[];
  consentConfirmed: boolean;
}

export interface VisaApplicationRecord extends VisaSubmissionPayload {
  status: VisaApplicationStatus;
  adminNotes: string;
  updatedAt: string;
}

export interface VisaSubmissionResult {
  success: true;
  referenceId: string;
  submittedAt: string;
  payload: VisaApplicationRecord;
}

export interface UpdateVisaSubmissionOptions {
  pendingFiles?: Partial<Record<DocumentSlotKey, File>>;
  removedStoragePaths?: string[];
}

interface SupabaseVisaRow {
  id: string;
  reference_code: string;
  status: string;
  admin_notes: string | null;
  applicant_first_name: string | null;
  applicant_last_name: string | null;
  applicant_email: string | null;
  applicant_phone: string | null;
  passport_number: string | null;
  purpose_of_travel: string | null;
  intended_arrival_date: string | null;
  intended_departure_date: string | null;
  step1_purpose: Record<string, unknown> | null;
  step2_personal: Record<string, unknown> | null;
  step3_family: Record<string, unknown> | null;
  step4_travel_and_stay: Record<string, unknown> | null;
  documents: StoredSupabaseDocumentJson[] | null;
  created_at: string;
  updated_at: string;
}

function normalizeStatus(raw: string | undefined): VisaApplicationStatus {
  if (raw === 'in_review' || raw === 'missing_docs' || raw === 'ready_completed') {
    return raw;
  }
  if (raw === 'ready' || raw === 'completed') {
    return 'ready_completed';
  }
  return 'new';
}

export function sanitizeFileName(fileName: string): string {
  const lastDot = fileName.lastIndexOf('.');
  const rawBase = lastDot > 0 ? fileName.slice(0, lastDot) : fileName;
  const rawExt = lastDot > 0 ? fileName.slice(lastDot + 1) : '';

  const asciiBase = rawBase
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_+|_+$/g, '');

  const asciiExt = rawExt
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]/g, '')
    .toLowerCase();

  const safeBase = asciiBase || 'document';
  return asciiExt ? `${safeBase}.${asciiExt}` : safeBase;
}

function getSlotLabel(slot: DocumentSlotKey, language: SupportedLanguage = 'en'): string {
  return TRANSLATIONS[language].step5.slots[slot].title;
}

function generateReferenceId(existingIds?: Set<string>): string {
  for (let attempt = 0; attempt < 25; attempt += 1) {
    const randomDigits = Math.floor(1000 + Math.random() * 9000);
    const candidate = `EKS-${randomDigits}`;
    if (!existingIds || !existingIds.has(candidate)) {
      return candidate;
    }
  }
  return `EKS-${String(Date.now()).slice(-4)}`;
}

function mapSupabaseRowToRecord(row: SupabaseVisaRow): VisaApplicationRecord {
  const s1 = (row.step1_purpose ?? {}) as Partial<
    VisaSubmissionPayload['purposeAndBasicInfo'] & {
      language?: SupportedLanguage;
      consentConfirmed?: boolean;
    }
  >;
  const s2 = (row.step2_personal ?? {}) as Partial<VisaSubmissionPayload['personalDetails']>;
  const s3 = (row.step3_family ?? {}) as Partial<VisaSubmissionPayload['familyDetails']>;
  const s4 = (row.step4_travel_and_stay ??
    {}) as Partial<VisaSubmissionPayload['travelDocumentAndStay']>;

  const docs: SubmittedDocumentMetadata[] = Array.isArray(row.documents)
    ? row.documents.map((d) => ({
        slot: d.slotKey,
        label: d.label || getSlotLabel(d.slotKey, 'en'),
        fileName: d.fileName,
        fileSize: d.size,
        mimeType: d.mimeType,
        storagePath: d.storagePath,
      }))
    : [];

  return {
    id: row.id,
    referenceId: row.reference_code,
    submittedAt: row.created_at,
    updatedAt: row.updated_at,
    language: s1.language ?? 'en',
    status: normalizeStatus(row.status),
    adminNotes: row.admin_notes ?? '',
    purposeAndBasicInfo: {
      purposeOfTravel:
        (s1.purposeOfTravel ?? row.purpose_of_travel ?? '') as VisaFormData['purposeOfTravel'],
      purposeNote: s1.purposeNote ?? '',
      arrivalDate: s1.arrivalDate ?? row.intended_arrival_date ?? '',
      departureDate: s1.departureDate ?? row.intended_departure_date ?? '',
      intendedDays: typeof s1.intendedDays === 'number' ? s1.intendedDays : null,
      entryType: (s1.entryType ?? '') as VisaFormData['entryType'],
      entryNote: s1.entryNote ?? '',
      diplomaticMission: s1.diplomaticMission ?? '',
      hasPriorSerbiaStay: (s1.hasPriorSerbiaStay ?? '') as VisaFormData['hasPriorSerbiaStay'],
      priorSerbiaStayDetails: s1.priorSerbiaStayDetails ?? '',
    },
    personalDetails: {
      firstName: s2.firstName ?? row.applicant_first_name ?? '',
      lastName: s2.lastName ?? row.applicant_last_name ?? '',
      birthName: s2.birthName ?? '',
      dateOfBirth: s2.dateOfBirth ?? '',
      countryOfBirth: s2.countryOfBirth ?? '',
      placeOfBirth: s2.placeOfBirth ?? '',
      gender: (s2.gender ?? '') as VisaFormData['gender'],
      nationalityAtBirth: s2.nationalityAtBirth ?? '',
      currentNationality: s2.currentNationality ?? '',
      maritalStatus: (s2.maritalStatus ?? '') as VisaFormData['maritalStatus'],
      email: s2.email ?? row.applicant_email ?? '',
      phone: s2.phone ?? row.applicant_phone ?? '',
      residentialAddress: {
        street: s2.residentialAddress?.street ?? '',
        city: s2.residentialAddress?.city ?? '',
        postalCode: s2.residentialAddress?.postalCode ?? '',
        country: s2.residentialAddress?.country ?? '',
      },
      occupation: s2.occupation ?? '',
      employerName: s2.employerName ?? '',
      employerAddress: s2.employerAddress ?? '',
    },
    familyDetails: {
      spouseFullName: s3.spouseFullName ?? '',
      spouseDateOfBirth: s3.spouseDateOfBirth ?? '',
      father: {
        fullName: s3.father?.fullName ?? '',
        dateOfBirth: s3.father?.dateOfBirth ?? '',
        nationality: s3.father?.nationality ?? '',
      },
      mother: {
        fullName: s3.mother?.fullName ?? '',
        dateOfBirth: s3.mother?.dateOfBirth ?? '',
        nationality: s3.mother?.nationality ?? '',
      },
      children: Array.isArray(s3.children) ? s3.children : [],
    },
    travelDocumentAndStay: {
      travelDocumentType: (s4.travelDocumentType ?? '') as VisaFormData['travelDocumentType'],
      passportNumber: s4.passportNumber ?? row.passport_number ?? '',
      passportIssuingCountry: s4.passportIssuingCountry ?? '',
      passportPlaceOfIssue: s4.passportPlaceOfIssue ?? '',
      passportIssueDate: s4.passportIssueDate ?? '',
      passportExpiryDate: s4.passportExpiryDate ?? '',
      residingOutsideOriginCountry: (s4.residingOutsideOriginCountry ??
        '') as VisaFormData['residingOutsideOriginCountry'],
      residencePermitNumber: s4.residencePermitNumber ?? '',
      residencePermitExpiry: s4.residencePermitExpiry ?? '',
      plannedStayInSerbia: {
        hostName: s4.plannedStayInSerbia?.hostName ?? '',
        address: s4.plannedStayInSerbia?.address ?? '',
        city: s4.plannedStayInSerbia?.city ?? '',
        contactPhone: s4.plannedStayInSerbia?.contactPhone ?? '',
        contactEmail: s4.plannedStayInSerbia?.contactEmail ?? '',
      },
    },
    documents: docs,
    consentConfirmed: s1.consentConfirmed ?? true,
  };
}

function buildSupabaseWritePayload(record: VisaApplicationRecord) {
  const serializedDocs: StoredSupabaseDocumentJson[] = record.documents.map((doc) => ({
    slotKey: doc.slot,
    label: doc.label || getSlotLabel(doc.slot, record.language),
    fileName: doc.fileName,
    mimeType: doc.mimeType,
    size: doc.fileSize,
    storagePath: doc.storagePath,
  }));

  return {
    reference_code: record.referenceId,
    status: record.status,
    admin_notes: record.adminNotes,
    applicant_first_name: record.personalDetails.firstName,
    applicant_last_name: record.personalDetails.lastName,
    applicant_email: record.personalDetails.email,
    applicant_phone: record.personalDetails.phone,
    passport_number: record.travelDocumentAndStay.passportNumber,
    purpose_of_travel: record.purposeAndBasicInfo.purposeOfTravel,
    intended_arrival_date: record.purposeAndBasicInfo.arrivalDate.trim() || null,
    intended_departure_date: record.purposeAndBasicInfo.departureDate.trim() || null,
    step1_purpose: {
      ...record.purposeAndBasicInfo,
      language: record.language,
      consentConfirmed: record.consentConfirmed,
    },
    step2_personal: record.personalDetails,
    step3_family: record.familyDetails,
    step4_travel_and_stay: record.travelDocumentAndStay,
    documents: serializedDocs,
  };
}

async function uploadFileToSupabaseStorage(
  referenceCode: string,
  slot: DocumentSlotKey,
  file: File,
  language: SupportedLanguage,
): Promise<SubmittedDocumentMetadata> {
  const client = requireSupabaseClient();
  const safeName = sanitizeFileName(file.name);
  const storagePath = `${referenceCode}/${slot}_${Date.now()}_${safeName}`;
  const mimeType =
    file.type || (/\.(jpe?g|png)$/i.test(file.name) ? 'image/jpeg' : 'application/pdf');

  const { error } = await client.storage
    .from(VISA_DOCUMENTS_BUCKET)
    .upload(storagePath, file, {
      contentType: mimeType,
      upsert: false,
    });

  if (error) {
    throw new Error(`Storage upload failed for ${file.name}: ${error.message}`);
  }

  return {
    slot,
    label: getSlotLabel(slot, language),
    fileName: file.name,
    fileSize: file.size,
    mimeType,
    storagePath,
  };
}

async function removeFilesFromSupabaseStorage(paths: string[]): Promise<void> {
  const client = requireSupabaseClient();
  const uniquePaths = Array.from(new Set(paths.filter(Boolean)));
  if (uniquePaths.length === 0) return;

  const { error } = await client.storage.from(VISA_DOCUMENTS_BUCKET).remove(uniquePaths);
  if (error) {
    console.warn('[Eksterna Storage Cleanup Warning]', error.message);
  }
}

export async function hydrateSubmissionSignedUrls(
  record: VisaApplicationRecord,
): Promise<VisaApplicationRecord> {
  if (record.documents.length === 0) {
    return record;
  }

  const client = requireSupabaseClient();
  const hydratedDocs = await Promise.all(
    record.documents.map(async (doc) => {
      if (!doc.storagePath) return doc;
      const { data, error } = await client.storage
        .from(VISA_DOCUMENTS_BUCKET)
        .createSignedUrl(doc.storagePath, 3600);

      if (error || !data?.signedUrl) {
        return doc;
      }

      return {
        ...doc,
        signedUrl: data.signedUrl,
      };
    }),
  );

  return {
    ...record,
    documents: hydratedDocs,
  };
}

function formDataToRecordBase(
  referenceId: string,
  submittedAt: string,
  formData: VisaFormData,
  language: SupportedLanguage,
  documents: SubmittedDocumentMetadata[],
): VisaApplicationRecord {
  const parsedDays = Number.parseInt(formData.intendedDays, 10);
  const combinedPhone = [formData.phoneCountryCode.trim(), formData.phoneNumber.trim()]
    .filter(Boolean)
    .join(' ');

  return {
    referenceId,
    submittedAt,
    updatedAt: submittedAt,
    language,
    status: 'new',
    adminNotes: '',
    purposeAndBasicInfo: {
      purposeOfTravel: formData.purposeOfTravel,
      purposeNote: formData.purposeNote.trim(),
      arrivalDate: formData.arrivalDate,
      departureDate: formData.departureDate,
      intendedDays: Number.isNaN(parsedDays) ? null : parsedDays,
      entryType: formData.entryType,
      entryNote: formData.entryNote.trim(),
      diplomaticMission: formData.diplomaticMission.trim(),
      hasPriorSerbiaStay: formData.hasPriorSerbiaStay,
      priorSerbiaStayDetails:
        formData.hasPriorSerbiaStay === 'yes' ? formData.priorSerbiaStayDetails.trim() : '',
    },
    personalDetails: {
      firstName: formData.firstName.trim(),
      lastName: formData.lastName.trim(),
      birthName: formData.birthName.trim(),
      dateOfBirth: formData.dateOfBirth,
      countryOfBirth: formData.countryOfBirth.trim(),
      placeOfBirth: formData.placeOfBirth.trim(),
      gender: formData.gender,
      nationalityAtBirth: formData.nationalityAtBirth.trim(),
      currentNationality: formData.currentNationality.trim(),
      maritalStatus: formData.maritalStatus,
      email: formData.email.trim(),
      phone: combinedPhone,
      residentialAddress: {
        street: formData.residentialStreet.trim(),
        city: formData.residentialCity.trim(),
        postalCode: formData.residentialPostalCode.trim(),
        country: formData.residentialCountry.trim(),
      },
      occupation: formData.occupation.trim(),
      employerName: formData.employerName.trim(),
      employerAddress: formData.employerAddress.trim(),
    },
    familyDetails: {
      spouseFullName: formData.spouseFullName.trim(),
      spouseDateOfBirth: formData.spouseDateOfBirth,
      father: {
        fullName: formData.fatherFullName.trim(),
        dateOfBirth: formData.fatherDateOfBirth,
        nationality: formData.fatherNationality.trim(),
      },
      mother: {
        fullName: formData.motherFullName.trim(),
        dateOfBirth: formData.motherDateOfBirth,
        nationality: formData.motherNationality.trim(),
      },
      children: formData.children
        .filter((child) => child.fullName.trim() || child.dateOfBirth)
        .map((child) => ({
          fullName: child.fullName.trim(),
          dateOfBirth: child.dateOfBirth,
        })),
    },
    travelDocumentAndStay: {
      travelDocumentType: formData.travelDocumentType,
      passportNumber: formData.passportNumber.trim(),
      passportIssuingCountry: formData.passportIssuingCountry.trim(),
      passportPlaceOfIssue: formData.passportPlaceOfIssue.trim(),
      passportIssueDate: formData.passportIssueDate,
      passportExpiryDate: formData.passportExpiryDate,
      residingOutsideOriginCountry: formData.residingOutsideOriginCountry,
      residencePermitNumber:
        formData.residingOutsideOriginCountry === 'yes'
          ? formData.residencePermitNumber.trim()
          : '',
      residencePermitExpiry:
        formData.residingOutsideOriginCountry === 'yes' ? formData.residencePermitExpiry : '',
      plannedStayInSerbia: {
        hostName: formData.serbiaHostName.trim(),
        address: formData.serbiaAddress.trim(),
        city: formData.serbiaCity.trim(),
        contactPhone: formData.serbiaContactPhone.trim(),
        contactEmail: formData.serbiaContactEmail.trim(),
      },
    },
    documents,
    consentConfirmed: formData.consentConfirmed,
  };
}

export async function createVisaSubmission(
  formData: VisaFormData,
  documents: UploadedDocumentsMap,
  language: SupportedLanguage,
): Promise<VisaSubmissionResult> {
  const client = requireSupabaseClient();
  const submittedAt = new Date().toISOString();

  const { data: existingCodes, error: codesError } = await client
    .from(VISA_APPLICATIONS_TABLE)
    .select('reference_code');

  if (codesError) {
    throw new Error(`Database error: ${codesError.message}`);
  }

  const existingSet = new Set(
    (existingCodes ?? []).map((r: { reference_code: string }) => r.reference_code),
  );
  const referenceCode = generateReferenceId(existingSet);

  const uploadedMeta: SubmittedDocumentMetadata[] = [];
  try {
    for (const slotConfig of DOCUMENT_SLOTS) {
      const item = documents[slotConfig.key];
      if (!item) continue;
      const meta = await uploadFileToSupabaseStorage(
        referenceCode,
        slotConfig.key,
        item.file,
        language,
      );
      uploadedMeta.push(meta);
    }

    const recordDraft = formDataToRecordBase(
      referenceCode,
      submittedAt,
      formData,
      language,
      uploadedMeta,
    );
    const insertPayload = buildSupabaseWritePayload(recordDraft);

    const { data: insertedRow, error: insertError } = await client
      .from(VISA_APPLICATIONS_TABLE)
      .insert(insertPayload)
      .select('*')
      .single();

    if (insertError || !insertedRow) {
      throw new Error(insertError?.message ?? 'Failed to insert visa application.');
    }

    const createdRecord = mapSupabaseRowToRecord(insertedRow as SupabaseVisaRow);
    return {
      success: true,
      referenceId: createdRecord.referenceId,
      submittedAt: createdRecord.submittedAt,
      payload: createdRecord,
    };
  } catch (err) {
    await removeFilesFromSupabaseStorage(uploadedMeta.map((d) => d.storagePath)).catch(() => {});
    throw err;
  }
}

export async function getVisaSubmissions(): Promise<VisaApplicationRecord[]> {
  const client = requireSupabaseClient();
  const { data, error } = await client
    .from(VISA_APPLICATIONS_TABLE)
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Failed to load visa submissions: ${error.message}`);
  }

  return ((data ?? []) as SupabaseVisaRow[]).map(mapSupabaseRowToRecord);
}

export async function updateVisaSubmission(
  updatedInput: VisaApplicationRecord,
  options?: UpdateVisaSubmissionOptions,
): Promise<VisaApplicationRecord | null> {
  const client = requireSupabaseClient();
  const pendingFiles = options?.pendingFiles ?? {};
  const removedStoragePaths = options?.removedStoragePaths ?? [];
  const uploadedNewMeta: SubmittedDocumentMetadata[] = [];

  try {
    let nextDocs = [...updatedInput.documents];

    for (const slotConfig of DOCUMENT_SLOTS) {
      const file = pendingFiles[slotConfig.key];
      if (!file) continue;
      const meta = await uploadFileToSupabaseStorage(
        updatedInput.referenceId,
        slotConfig.key,
        file,
        updatedInput.language,
      );
      uploadedNewMeta.push(meta);
      nextDocs = [...nextDocs.filter((d) => d.slot !== slotConfig.key), meta];
    }

    const recordToSave: VisaApplicationRecord = {
      ...updatedInput,
      documents: nextDocs,
      updatedAt: new Date().toISOString(),
    };

    const updatePayload = {
      ...buildSupabaseWritePayload(recordToSave),
      updated_at: recordToSave.updatedAt,
    };

    const query = updatedInput.id
      ? client.from(VISA_APPLICATIONS_TABLE).update(updatePayload).eq('id', updatedInput.id)
      : client
          .from(VISA_APPLICATIONS_TABLE)
          .update(updatePayload)
          .eq('reference_code', updatedInput.referenceId);

    const { data: updatedRow, error: updateError } = await query.select('*').single();

    if (updateError || !updatedRow) {
      throw new Error(updateError?.message ?? 'Failed to update visa application.');
    }

    if (removedStoragePaths.length > 0) {
      await removeFilesFromSupabaseStorage(removedStoragePaths);
    }

    const mapped = mapSupabaseRowToRecord(updatedRow as SupabaseVisaRow);
    return hydrateSubmissionSignedUrls(mapped);
  } catch (err) {
    await removeFilesFromSupabaseStorage(uploadedNewMeta.map((d) => d.storagePath)).catch(() => {});
    throw err;
  }
}

export async function updateVisaSubmissionStatus(
  referenceId: string,
  status: VisaApplicationStatus,
  recordId?: string,
): Promise<VisaApplicationRecord | null> {
  const client = requireSupabaseClient();
  const updatedAt = new Date().toISOString();
  const query = recordId
    ? client
        .from(VISA_APPLICATIONS_TABLE)
        .update({ status, updated_at: updatedAt })
        .eq('id', recordId)
    : client
        .from(VISA_APPLICATIONS_TABLE)
        .update({ status, updated_at: updatedAt })
        .eq('reference_code', referenceId);

  const { data, error } = await query.select('*').single();
  if (error || !data) {
    throw new Error(error?.message ?? 'Failed to update status.');
  }
  return mapSupabaseRowToRecord(data as SupabaseVisaRow);
}

export async function deleteVisaSubmission(
  recordOrReferenceId: VisaApplicationRecord | string,
): Promise<void> {
  const client = requireSupabaseClient();
  const referenceId =
    typeof recordOrReferenceId === 'string'
      ? recordOrReferenceId
      : recordOrReferenceId.referenceId;
  const recordObj = typeof recordOrReferenceId === 'string' ? null : recordOrReferenceId;

  const storagePaths = recordObj?.documents.map((d) => d.storagePath).filter(Boolean) ?? [];
  if (storagePaths.length > 0) {
    await removeFilesFromSupabaseStorage(storagePaths);
  }

  const query = recordObj?.id
    ? client.from(VISA_APPLICATIONS_TABLE).delete().eq('id', recordObj.id)
    : client.from(VISA_APPLICATIONS_TABLE).delete().eq('reference_code', referenceId);

  const { error } = await query;
  if (error) {
    throw new Error(`Failed to delete application: ${error.message}`);
  }
}
