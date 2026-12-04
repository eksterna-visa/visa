import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Pencil,
  Plus,
  Printer,
  RefreshCw,
  Save,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  hydrateSubmissionSignedUrls,
  VISA_APPLICATION_STATUSES,
  type SubmittedDocumentMetadata,
  type UpdateVisaSubmissionOptions,
  type VisaApplicationRecord,
  type VisaApplicationStatus,
} from '../../../services/visaSubmissionService';
import {
  FormField,
  SelectInput,
  TextAreaInput,
  TextInput,
  YesNoToggle,
} from '../components/FormControls';
import { DOCUMENT_SLOTS } from '../constants';
import type { VisaTranslations } from '../i18n/types';
import type {
  DocumentSlotConfig,
  DocumentSlotKey,
  EntryTypeOption,
  GenderOption,
  MaritalStatusOption,
  PurposeOption,
  TravelDocumentTypeOption,
} from '../types';
import { calculateDaysBetween } from '../validation';
import { StatusBadge } from './StatusBadge';

interface AdminApplicationDetailModalProps {
  record: VisaApplicationRecord;
  initialMode: 'view' | 'edit';
  t: VisaTranslations;
  onClose: () => void;
  onSaveFullApplication: (
    updatedRecord: VisaApplicationRecord,
    options?: UpdateVisaSubmissionOptions,
  ) => Promise<void>;
  onDelete: (record: VisaApplicationRecord) => Promise<void>;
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
const GENDER_KEYS: Array<Exclude<GenderOption, ''>> = ['male', 'female', 'other'];
const MARITAL_KEYS: Array<Exclude<MaritalStatusOption, ''>> = [
  'single',
  'married',
  'divorced',
  'widowed',
  'separated',
];
const TRAVEL_DOC_KEYS: Array<Exclude<TravelDocumentTypeOption, ''>> = [
  'ordinary',
  'diplomatic',
  'service',
  'travel_document',
  'other',
];

function cloneRecord(record: VisaApplicationRecord): VisaApplicationRecord {
  return {
    ...record,
    purposeAndBasicInfo: { ...record.purposeAndBasicInfo },
    personalDetails: {
      ...record.personalDetails,
      residentialAddress: { ...record.personalDetails.residentialAddress },
    },
    familyDetails: {
      ...record.familyDetails,
      father: { ...record.familyDetails.father },
      mother: { ...record.familyDetails.mother },
      children: record.familyDetails.children.map((c) => ({ ...c })),
    },
    travelDocumentAndStay: {
      ...record.travelDocumentAndStay,
      plannedStayInSerbia: { ...record.travelDocumentAndStay.plannedStayInSerbia },
    },
    documents: record.documents.map((d) => ({ ...d })),
  };
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function isFileAllowed(file: File, config: DocumentSlotConfig): boolean {
  const lowerName = file.name.toLowerCase();
  if (config.allowedMimeTypes.includes(file.type)) return true;
  if (config.imageOnly) {
    return lowerName.endsWith('.jpg') || lowerName.endsWith('.jpeg') || lowerName.endsWith('.png');
  }
  return (
    lowerName.endsWith('.jpg') ||
    lowerName.endsWith('.jpeg') ||
    lowerName.endsWith('.png') ||
    lowerName.endsWith('.pdf')
  );
}

function DetailField({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs font-medium text-slate-500">{label}</dt>
      <dd className="mt-0.5 break-words text-sm font-medium text-slate-900">{value}</dd>
    </div>
  );
}

function DetailSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4">
      <h3 className="mb-3 border-b border-slate-100 pb-2 text-sm font-semibold text-slate-900">
        {title}
      </h3>
      {children}
    </section>
  );
}

function buildSummaryText(record: VisaApplicationRecord, t: VisaTranslations): string {
  const { purposeAndBasicInfo: s1, personalDetails: s2, familyDetails: s3, travelDocumentAndStay: s4 } =
    record;
  const purposeLabel = s1.purposeOfTravel ? t.options.purposes[s1.purposeOfTravel] : '-';
  const entryLabel = s1.entryType ? t.options.entryTypes[s1.entryType] : '-';

  return [
    `EKSTERNA VISA APPLICATION - ${record.referenceId}`,
    `Status: ${t.admin.statuses[record.status]}`,
    `Submitted: ${new Date(record.submittedAt).toLocaleString()}`,
    '',
    `[1] ${t.steps[1].title}`,
    `- Purpose: ${purposeLabel}${s1.purposeNote ? ` (${s1.purposeNote})` : ''}`,
    `- Dates: ${s1.arrivalDate} to ${s1.departureDate} (${s1.intendedDays ?? '-'} days)`,
    `- Entry: ${entryLabel}${s1.entryNote ? ` (${s1.entryNote})` : ''}`,
    `- Mission: ${s1.diplomaticMission || '-'}`,
    `- Prior Stay: ${s1.hasPriorSerbiaStay || '-'}${s1.priorSerbiaStayDetails ? ` - ${s1.priorSerbiaStayDetails}` : ''}`,
    '',
    `[2] ${t.steps[2].title}`,
    `- Name: ${s2.firstName} ${s2.lastName}${s2.birthName ? ` (Birth: ${s2.birthName})` : ''}`,
    `- DOB / Birthplace: ${s2.dateOfBirth} / ${s2.placeOfBirth}, ${s2.countryOfBirth}`,
    `- Nationality: ${s2.currentNationality} (At birth: ${s2.nationalityAtBirth})`,
    `- Email / Phone: ${s2.email} / ${s2.phone}`,
    `- Address: ${s2.residentialAddress.street}, ${s2.residentialAddress.postalCode} ${s2.residentialAddress.city}, ${s2.residentialAddress.country}`,
    `- Occupation: ${s2.occupation}${s2.employerName ? ` @ ${s2.employerName}` : ''}`,
    '',
    `[3] ${t.steps[3].title}`,
    `- Spouse: ${s3.spouseFullName || '-'} ${s3.spouseDateOfBirth ? `(${s3.spouseDateOfBirth})` : ''}`,
    `- Father: ${s3.father.fullName || '-'}`,
    `- Mother: ${s3.mother.fullName || '-'}`,
    `- Children: ${s3.children.length > 0 ? s3.children.map((c) => `${c.fullName} (${c.dateOfBirth || '-'})`).join(', ') : '-'}`,
    '',
    `[4] ${t.steps[4].title}`,
    `- Passport: ${s4.passportNumber} (${s4.passportIssuingCountry}, ${s4.passportIssueDate} - ${s4.passportExpiryDate})`,
    `- Serbia Stay: ${s4.plannedStayInSerbia.hostName}, ${s4.plannedStayInSerbia.address}, ${s4.plannedStayInSerbia.city}`,
    '',
    `[5] ${t.step6.sectionDocuments}`,
    ...record.documents.map(
      (d) => `- ${t.step5.slots[d.slot].title}: ${d.fileName} (${formatFileSize(d.fileSize)})`,
    ),
    ...(record.adminNotes ? ['', `Admin Notes: ${record.adminNotes}`] : []),
  ].join('\n');
}

export function AdminApplicationDetailModal({
  record,
  initialMode,
  t,
  onClose,
  onSaveFullApplication,
  onDelete,
}: AdminApplicationDetailModalProps) {
  const [mode, setMode] = useState<'view' | 'edit'>(initialMode);
  const [viewRecord, setViewRecord] = useState<VisaApplicationRecord>(() => cloneRecord(record));
  const [draft, setDraft] = useState<VisaApplicationRecord>(() => cloneRecord(record));
  const [pendingFiles, setPendingFiles] = useState<Partial<Record<DocumentSlotKey, File>>>({});
  const [pendingPreviews, setPendingPreviews] = useState<Partial<Record<DocumentSlotKey, string>>>(
    {},
  );
  const [removedStoragePaths, setRemovedStoragePaths] = useState<string[]>([]);

  const [isLoadingDocs, setIsLoadingDocs] = useState<boolean>(record.documents.length > 0);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);
  const [copiedNotice, setCopiedNotice] = useState(false);
  const [docError, setDocError] = useState<string | null>(null);

  useEffect(() => {
    if (record.documents.length === 0) {
      return;
    }

    let cancelled = false;
    async function hydrate() {
      try {
        const hydrated = await hydrateSubmissionSignedUrls(record);
        if (!cancelled) {
          setViewRecord(hydrated);
          setDraft((prev) => ({
            ...prev,
            documents: prev.documents.map((d) => {
              const matched = hydrated.documents.find((hd) => hd.slot === d.slot);
              return matched?.signedUrl ? { ...d, signedUrl: matched.signedUrl } : d;
            }),
          }));
        }
      } finally {
        if (!cancelled) {
          setIsLoadingDocs(false);
        }
      }
    }

    void hydrate();
    return () => {
      cancelled = true;
    };
  }, [record]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSaving && !isDeleting) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, isSaving, isDeleting]);

  useEffect(() => {
    return () => {
      Object.values(pendingPreviews).forEach((url) => {
        if (url) URL.revokeObjectURL(url);
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const orFallback = (value: string | number | null | undefined) => {
    if (value === null || value === undefined) return t.common.notProvided;
    const str = String(value).trim();
    return str || t.common.notProvided;
  };

  const yesNoText = (choice: 'yes' | 'no' | '') => {
    if (choice === 'yes') return t.common.yes;
    if (choice === 'no') return t.common.no;
    return t.common.notProvided;
  };

  const clearPendingPreviews = () => {
    Object.values(pendingPreviews).forEach((url) => {
      if (url) URL.revokeObjectURL(url);
    });
    setPendingFiles({});
    setPendingPreviews({});
    setRemovedStoragePaths([]);
  };

  const handleSave = async () => {
    setIsSaving(true);
    setActionError(null);
    try {
      await onSaveFullApplication(draft, {
        pendingFiles,
        removedStoragePaths,
      });
      clearPendingPreviews();
      setSavedNotice(true);
      setMode('view');
      setTimeout(() => setSavedNotice(false), 3000);
    } catch (err) {
      const detail = err instanceof Error && err.message ? ` (${err.message})` : '';
      setActionError(`${t.admin.errors.saveFailed}${detail}`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancelEdit = () => {
    clearPendingPreviews();
    setDraft(cloneRecord(viewRecord));
    setDocError(null);
    setActionError(null);
    if (initialMode === 'edit') {
      onClose();
    } else {
      setMode('view');
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(viewRecord, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${viewRecord.referenceId}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleCopySummary = async () => {
    const summary = buildSummaryText(viewRecord, t);
    try {
      await navigator.clipboard.writeText(summary);
      setCopiedNotice(true);
      setTimeout(() => setCopiedNotice(false), 2000);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(t.admin.detail.deleteConfirm)) return;
    setIsDeleting(true);
    setActionError(null);
    try {
      await onDelete(viewRecord);
    } catch (err) {
      const detail = err instanceof Error && err.message ? ` (${err.message})` : '';
      setActionError(`${t.admin.errors.deleteFailed}${detail}`);
      setIsDeleting(false);
    }
  };

  const handleOpenOrDownloadDoc = (doc: SubmittedDocumentMetadata, overrideUrl?: string) => {
    const targetUrl = overrideUrl ?? doc.signedUrl;
    if (!targetUrl) return;
    const link = document.createElement('a');
    link.href = targetUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    if (overrideUrl && !doc.signedUrl) {
      link.download = doc.fileName;
    }
    link.click();
  };

  const handleSelectReplacementFile = (config: DocumentSlotConfig, file: File | undefined) => {
    if (!file) return;
    if (!isFileAllowed(file, config)) {
      setDocError(t.validation.invalidFileType);
      return;
    }
    if (file.size > config.maxSizeBytes) {
      setDocError(t.validation.invalidFileSize);
      return;
    }
    setDocError(null);

    const existingDoc = draft.documents.find((d) => d.slot === config.key);
    const wasOriginallyPersisted = viewRecord.documents.some(
      (orig) => orig.slot === config.key && orig.storagePath === existingDoc?.storagePath,
    );
    if (existingDoc?.storagePath && wasOriginallyPersisted) {
      setRemovedStoragePaths((prev) =>
        prev.includes(existingDoc.storagePath) ? prev : [...prev, existingDoc.storagePath],
      );
    }

    const oldPreview = pendingPreviews[config.key];
    if (oldPreview) URL.revokeObjectURL(oldPreview);

    const isImageFile = file.type.startsWith('image/') || /\.(jpe?g|png)$/i.test(file.name);
    const nextPreview = isImageFile ? URL.createObjectURL(file) : undefined;

    setPendingFiles((prev) => ({ ...prev, [config.key]: file }));
    setPendingPreviews((prev) => ({ ...prev, [config.key]: nextPreview }));

    const placeholderMeta: SubmittedDocumentMetadata = {
      slot: config.key,
      label: t.step5.slots[config.key].title,
      fileName: file.name,
      fileSize: file.size,
      mimeType: file.type || (isImageFile ? 'image/jpeg' : 'application/pdf'),
      storagePath: existingDoc?.storagePath ?? '',
    };

    setDraft((prev) => ({
      ...prev,
      documents: [...prev.documents.filter((d) => d.slot !== config.key), placeholderMeta],
    }));
  };

  const handleRemoveDocument = (slot: DocumentSlotKey) => {
    setDocError(null);
    const existingDoc = draft.documents.find((d) => d.slot === slot);
    const wasOriginallyPersisted = viewRecord.documents.some(
      (orig) => orig.slot === slot && orig.storagePath === existingDoc?.storagePath,
    );
    if (existingDoc?.storagePath && wasOriginallyPersisted) {
      setRemovedStoragePaths((prev) =>
        prev.includes(existingDoc.storagePath) ? prev : [...prev, existingDoc.storagePath],
      );
    }

    const oldPreview = pendingPreviews[slot];
    if (oldPreview) URL.revokeObjectURL(oldPreview);

    setPendingFiles((prev) => {
      const next = { ...prev };
      delete next[slot];
      return next;
    });
    setPendingPreviews((prev) => {
      const next = { ...prev };
      delete next[slot];
      return next;
    });
    setDraft((prev) => ({
      ...prev,
      documents: prev.documents.filter((d) => d.slot !== slot),
    }));
  };

  const updateStep1Date = (field: 'arrivalDate' | 'departureDate', value: string) => {
    setDraft((prev) => {
      const nextArrival = field === 'arrivalDate' ? value : prev.purposeAndBasicInfo.arrivalDate;
      const nextDeparture =
        field === 'departureDate' ? value : prev.purposeAndBasicInfo.departureDate;
      const days = calculateDaysBetween(nextArrival, nextDeparture);
      return {
        ...prev,
        purposeAndBasicInfo: {
          ...prev.purposeAndBasicInfo,
          [field]: value,
          ...(days !== null ? { intendedDays: days } : {}),
        },
      };
    });
  };

  const isEditing = mode === 'edit';
  const active = isEditing ? draft : viewRecord;
  const {
    purposeAndBasicInfo: s1,
    personalDetails: s2,
    familyDetails: s3,
    travelDocumentAndStay: s4,
  } = active;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-[1px] sm:items-center sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSaving && !isDeleting) onClose();
      }}
    >
      <div className="flex max-h-[94vh] w-full max-w-4xl flex-col overflow-hidden rounded-t-2xl border border-slate-200 bg-[#F6F7F9] shadow-xl sm:rounded-2xl">
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 bg-white px-4 py-4 sm:px-6">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2
                id="detail-modal-title"
                className="truncate text-lg font-bold text-slate-900 sm:text-xl"
              >
                {s2.firstName} {s2.lastName}
              </h2>
              <StatusBadge status={active.status} t={t} />
              {isEditing && (
                <span className="rounded-full bg-[#1E293B] px-2.5 py-0.5 text-[11px] font-semibold text-white">
                  {t.admin.detail.editModeTitle}
                </span>
              )}
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
              <span className="font-mono font-semibold text-[#7A1C24]">{viewRecord.referenceId}</span>
              <span>
                {t.admin.detail.submittedOnLabel}:{' '}
                {new Date(viewRecord.submittedAt).toLocaleString()}
              </span>
              <span>
                {t.admin.detail.updatedOnLabel}: {new Date(viewRecord.updatedAt).toLocaleString()}
              </span>
            </div>
          </div>

          <button
            type="button"
            disabled={isSaving || isDeleting}
            onClick={onClose}
            aria-label={t.admin.detail.close}
            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 disabled:opacity-50"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
          {savedNotice && (
            <div
              role="status"
              className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800"
            >
              <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{t.admin.detail.applicationUpdatedToast}</span>
            </div>
          )}

          {actionError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-[#9F1239]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{actionError}</span>
            </div>
          )}

          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-3">
            <div className="flex flex-wrap gap-2">
              {!isEditing ? (
                <button
                  type="button"
                  onClick={() => {
                    setDraft(cloneRecord(viewRecord));
                    setMode('edit');
                  }}
                  className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg bg-[#1E293B] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#0F172A]"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.admin.detail.enterEditMode}</span>
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={() => void handleSave()}
                    className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg bg-[#7A1C24] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#8B1E28] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <Save className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{isSaving ? t.admin.detail.savingChanges : t.admin.detail.saveChanges}</span>
                  </button>

                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={handleCancelEdit}
                    className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50"
                  >
                    <span>{t.admin.detail.cancelEdit}</span>
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
              >
                <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.admin.detail.printAction}</span>
              </button>

              <button
                type="button"
                onClick={handleExportJson}
                className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.admin.detail.exportJsonAction}</span>
              </button>

              <button
                type="button"
                onClick={() => void handleCopySummary()}
                className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
              >
                {copiedNotice ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>
                  {copiedNotice ? t.admin.detail.copiedFeedback : t.admin.detail.copySummaryAction}
                </span>
              </button>
            </div>

            <button
              type="button"
              disabled={isDeleting || isSaving}
              onClick={() => void handleDelete()}
              className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#9F1239] transition-colors hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.admin.detail.deleteAction}</span>
            </button>
          </div>

          {/* Status & Admin Notes */}
          <section className="rounded-xl border border-[#7A1C24]/25 bg-white p-4 shadow-2xs">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="admin-detail-status"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
                >
                  {t.admin.detail.statusLabel}
                </label>
                <SelectInput
                  id="admin-detail-status"
                  value={draft.status}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      status: e.target.value as VisaApplicationStatus,
                    }))
                  }
                >
                  {VISA_APPLICATION_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {t.admin.statuses[st]}
                    </option>
                  ))}
                </SelectInput>
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="admin-detail-notes"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
                >
                  {t.admin.detail.adminNotesLabel}
                </label>
                <TextAreaInput
                  id="admin-detail-notes"
                  value={draft.adminNotes}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      adminNotes: e.target.value,
                    }))
                  }
                  placeholder={t.admin.detail.adminNotesPlaceholder}
                  rows={2}
                  className="min-h-[72px]"
                />
              </div>
            </div>

            {!isEditing && (
              <div className="mt-3 flex flex-wrap items-center justify-end gap-3">
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => void handleSave()}
                  className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-xl bg-[#7A1C24] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#8B1E28] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Save className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isSaving ? t.admin.detail.savingChanges : t.admin.detail.saveChanges}</span>
                </button>
              </div>
            )}
          </section>

          {/* Step 1 */}
          <DetailSection title={`1. ${t.steps[1].title}`}>
            {!isEditing ? (
              <dl className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
                <DetailField
                  label={t.step1.purposeOfTravel}
                  value={
                    s1.purposeOfTravel
                      ? t.options.purposes[s1.purposeOfTravel]
                      : t.common.notProvided
                  }
                />
                <DetailField
                  label={t.step1.entryType}
                  value={s1.entryType ? t.options.entryTypes[s1.entryType] : t.common.notProvided}
                />
                <DetailField label={t.step1.arrivalDate} value={orFallback(s1.arrivalDate)} />
                <DetailField label={t.step1.departureDate} value={orFallback(s1.departureDate)} />
                <DetailField
                  label={t.step1.intendedDays}
                  value={
                    s1.intendedDays ? `${s1.intendedDays} ${t.common.daysUnit}` : t.common.notProvided
                  }
                />
                <DetailField
                  label={t.step1.diplomaticMission}
                  value={orFallback(s1.diplomaticMission)}
                />
                <DetailField label={t.step1.purposeNote} value={orFallback(s1.purposeNote)} />
                <DetailField label={t.step1.entryNote} value={orFallback(s1.entryNote)} />
                <DetailField
                  label={t.step1.hasPriorSerbiaStay}
                  value={
                    s1.hasPriorSerbiaStay === 'yes' && s1.priorSerbiaStayDetails
                      ? `${t.common.yes} - ${s1.priorSerbiaStayDetails}`
                      : yesNoText(s1.hasPriorSerbiaStay)
                  }
                />
              </dl>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FormField id="edit-purpose" label={t.step1.purposeOfTravel}>
                    <SelectInput
                      id="edit-purpose"
                      value={s1.purposeOfTravel}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          purposeAndBasicInfo: {
                            ...prev.purposeAndBasicInfo,
                            purposeOfTravel: e.target.value as PurposeOption,
                          },
                        }))
                      }
                    >
                      <option value="">{t.common.selectPlaceholder}</option>
                      {PURPOSE_KEYS.map((key) => (
                        <option key={key} value={key}>
                          {t.options.purposes[key]}
                        </option>
                      ))}
                    </SelectInput>
                  </FormField>

                  <FormField id="edit-entryType" label={t.step1.entryType}>
                    <SelectInput
                      id="edit-entryType"
                      value={s1.entryType}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          purposeAndBasicInfo: {
                            ...prev.purposeAndBasicInfo,
                            entryType: e.target.value as EntryTypeOption,
                          },
                        }))
                      }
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

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <FormField id="edit-arrivalDate" label={t.step1.arrivalDate}>
                    <TextInput
                      id="edit-arrivalDate"
                      type="date"
                      value={s1.arrivalDate}
                      onChange={(e) => updateStep1Date('arrivalDate', e.target.value)}
                    />
                  </FormField>

                  <FormField id="edit-departureDate" label={t.step1.departureDate}>
                    <TextInput
                      id="edit-departureDate"
                      type="date"
                      value={s1.departureDate}
                      onChange={(e) => updateStep1Date('departureDate', e.target.value)}
                    />
                  </FormField>

                  <FormField id="edit-intendedDays" label={t.step1.intendedDays}>
                    <TextInput
                      id="edit-intendedDays"
                      type="number"
                      min={1}
                      value={s1.intendedDays ?? ''}
                      onChange={(e) => {
                        const parsed = Number.parseInt(e.target.value, 10);
                        setDraft((prev) => ({
                          ...prev,
                          purposeAndBasicInfo: {
                            ...prev.purposeAndBasicInfo,
                            intendedDays: Number.isNaN(parsed) ? null : parsed,
                          },
                        }));
                      }}
                    />
                  </FormField>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FormField id="edit-purposeNote" label={t.step1.purposeNote}>
                    <TextInput
                      id="edit-purposeNote"
                      value={s1.purposeNote}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          purposeAndBasicInfo: {
                            ...prev.purposeAndBasicInfo,
                            purposeNote: e.target.value,
                          },
                        }))
                      }
                    />
                  </FormField>

                  <FormField id="edit-entryNote" label={t.step1.entryNote}>
                    <TextInput
                      id="edit-entryNote"
                      value={s1.entryNote}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          purposeAndBasicInfo: {
                            ...prev.purposeAndBasicInfo,
                            entryNote: e.target.value,
                          },
                        }))
                      }
                    />
                  </FormField>
                </div>

                <FormField id="edit-diplomaticMission" label={t.step1.diplomaticMission}>
                  <TextInput
                    id="edit-diplomaticMission"
                    value={s1.diplomaticMission}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        purposeAndBasicInfo: {
                          ...prev.purposeAndBasicInfo,
                          diplomaticMission: e.target.value,
                        },
                      }))
                    }
                  />
                </FormField>

                <FormField id="edit-hasPriorSerbiaStay" label={t.step1.hasPriorSerbiaStay}>
                  <YesNoToggle
                    id="edit-hasPriorSerbiaStay"
                    value={s1.hasPriorSerbiaStay}
                    onChange={(val) =>
                      setDraft((prev) => ({
                        ...prev,
                        purposeAndBasicInfo: {
                          ...prev.purposeAndBasicInfo,
                          hasPriorSerbiaStay: val,
                        },
                      }))
                    }
                    yesLabel={t.common.yes}
                    noLabel={t.common.no}
                  />
                </FormField>

                {s1.hasPriorSerbiaStay === 'yes' && (
                  <FormField id="edit-priorStayDetails" label={t.step1.priorSerbiaStayDetails}>
                    <TextAreaInput
                      id="edit-priorStayDetails"
                      value={s1.priorSerbiaStayDetails}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          purposeAndBasicInfo: {
                            ...prev.purposeAndBasicInfo,
                            priorSerbiaStayDetails: e.target.value,
                          },
                        }))
                      }
                    />
                  </FormField>
                )}
              </div>
            )}
          </DetailSection>

          {/* Step 2 */}
          <DetailSection title={`2. ${t.steps[2].title}`}>
            {!isEditing ? (
              <dl className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
                <DetailField
                  label={`${t.step2.firstName} / ${t.step2.lastName}`}
                  value={`${orFallback(s2.firstName)} ${s2.lastName}`.trim()}
                />
                <DetailField label={t.step2.birthName} value={orFallback(s2.birthName)} />
                <DetailField label={t.step2.dateOfBirth} value={orFallback(s2.dateOfBirth)} />
                <DetailField
                  label={`${t.step2.placeOfBirth}, ${t.step2.countryOfBirth}`}
                  value={
                    [s2.placeOfBirth, s2.countryOfBirth].filter(Boolean).join(', ') ||
                    t.common.notProvided
                  }
                />
                <DetailField
                  label={t.step2.gender}
                  value={s2.gender ? t.options.genders[s2.gender] : t.common.notProvided}
                />
                <DetailField
                  label={t.step2.maritalStatus}
                  value={
                    s2.maritalStatus
                      ? t.options.maritalStatuses[s2.maritalStatus]
                      : t.common.notProvided
                  }
                />
                <DetailField
                  label={t.step2.nationalityAtBirth}
                  value={orFallback(s2.nationalityAtBirth)}
                />
                <DetailField
                  label={t.step2.currentNationality}
                  value={orFallback(s2.currentNationality)}
                />
                <DetailField label={t.step2.email} value={orFallback(s2.email)} />
                <DetailField label={t.step2.phoneNumber} value={orFallback(s2.phone)} />
                <DetailField
                  label={t.step2.residentialStreet}
                  value={
                    [
                      s2.residentialAddress.street,
                      s2.residentialAddress.postalCode,
                      s2.residentialAddress.city,
                      s2.residentialAddress.country,
                    ]
                      .filter(Boolean)
                      .join(', ') || t.common.notProvided
                  }
                />
                <DetailField
                  label={t.step2.occupation}
                  value={
                    [s2.occupation, s2.employerName, s2.employerAddress]
                      .filter(Boolean)
                      .join(' | ') || t.common.notProvided
                  }
                />
              </dl>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <FormField id="edit-firstName" label={t.step2.firstName}>
                    <TextInput
                      id="edit-firstName"
                      value={s2.firstName}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          personalDetails: { ...prev.personalDetails, firstName: e.target.value },
                        }))
                      }
                    />
                  </FormField>

                  <FormField id="edit-lastName" label={t.step2.lastName}>
                    <TextInput
                      id="edit-lastName"
                      value={s2.lastName}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          personalDetails: { ...prev.personalDetails, lastName: e.target.value },
                        }))
                      }
                    />
                  </FormField>

                  <FormField id="edit-birthName" label={t.step2.birthName}>
                    <TextInput
                      id="edit-birthName"
                      value={s2.birthName}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          personalDetails: { ...prev.personalDetails, birthName: e.target.value },
                        }))
                      }
                    />
                  </FormField>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <FormField id="edit-dob" label={t.step2.dateOfBirth}>
                    <TextInput
                      id="edit-dob"
                      type="date"
                      value={s2.dateOfBirth}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          personalDetails: {
                            ...prev.personalDetails,
                            dateOfBirth: e.target.value,
                          },
                        }))
                      }
                    />
                  </FormField>

                  <FormField id="edit-countryOfBirth" label={t.step2.countryOfBirth}>
                    <TextInput
                      id="edit-countryOfBirth"
                      value={s2.countryOfBirth}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          personalDetails: {
                            ...prev.personalDetails,
                            countryOfBirth: e.target.value,
                          },
                        }))
                      }
                    />
                  </FormField>

                  <FormField id="edit-placeOfBirth" label={t.step2.placeOfBirth}>
                    <TextInput
                      id="edit-placeOfBirth"
                      value={s2.placeOfBirth}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          personalDetails: {
                            ...prev.personalDetails,
                            placeOfBirth: e.target.value,
                          },
                        }))
                      }
                    />
                  </FormField>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                  <FormField id="edit-gender" label={t.step2.gender}>
                    <SelectInput
                      id="edit-gender"
                      value={s2.gender}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          personalDetails: {
                            ...prev.personalDetails,
                            gender: e.target.value as GenderOption,
                          },
                        }))
                      }
                    >
                      <option value="">{t.common.selectPlaceholder}</option>
                      {GENDER_KEYS.map((key) => (
                        <option key={key} value={key}>
                          {t.options.genders[key]}
                        </option>
                      ))}
                    </SelectInput>
                  </FormField>

                  <FormField id="edit-maritalStatus" label={t.step2.maritalStatus}>
                    <SelectInput
                      id="edit-maritalStatus"
                      value={s2.maritalStatus}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          personalDetails: {
                            ...prev.personalDetails,
                            maritalStatus: e.target.value as MaritalStatusOption,
                          },
                        }))
                      }
                    >
                      <option value="">{t.common.selectPlaceholder}</option>
                      {MARITAL_KEYS.map((key) => (
                        <option key={key} value={key}>
                          {t.options.maritalStatuses[key]}
                        </option>
                      ))}
                    </SelectInput>
                  </FormField>

                  <FormField id="edit-natBirth" label={t.step2.nationalityAtBirth}>
                    <TextInput
                      id="edit-natBirth"
                      value={s2.nationalityAtBirth}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          personalDetails: {
                            ...prev.personalDetails,
                            nationalityAtBirth: e.target.value,
                          },
                        }))
                      }
                    />
                  </FormField>

                  <FormField id="edit-natCurr" label={t.step2.currentNationality}>
                    <TextInput
                      id="edit-natCurr"
                      value={s2.currentNationality}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          personalDetails: {
                            ...prev.personalDetails,
                            currentNationality: e.target.value,
                          },
                        }))
                      }
                    />
                  </FormField>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FormField id="edit-email" label={t.step2.email}>
                    <TextInput
                      id="edit-email"
                      type="email"
                      value={s2.email}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          personalDetails: { ...prev.personalDetails, email: e.target.value },
                        }))
                      }
                    />
                  </FormField>

                  <FormField id="edit-phone" label={t.admin.detail.phoneFullLabel}>
                    <TextInput
                      id="edit-phone"
                      type="tel"
                      value={s2.phone}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          personalDetails: { ...prev.personalDetails, phone: e.target.value },
                        }))
                      }
                    />
                  </FormField>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                  <div className="sm:col-span-2">
                    <FormField id="edit-street" label={t.step2.residentialStreet}>
                      <TextInput
                        id="edit-street"
                        value={s2.residentialAddress.street}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            personalDetails: {
                              ...prev.personalDetails,
                              residentialAddress: {
                                ...prev.personalDetails.residentialAddress,
                                street: e.target.value,
                              },
                            },
                          }))
                        }
                      />
                    </FormField>
                  </div>

                  <FormField id="edit-city" label={t.step2.residentialCity}>
                    <TextInput
                      id="edit-city"
                      value={s2.residentialAddress.city}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          personalDetails: {
                            ...prev.personalDetails,
                            residentialAddress: {
                              ...prev.personalDetails.residentialAddress,
                              city: e.target.value,
                            },
                          },
                        }))
                      }
                    />
                  </FormField>

                  <FormField id="edit-postalCode" label={t.step2.residentialPostalCode}>
                    <TextInput
                      id="edit-postalCode"
                      value={s2.residentialAddress.postalCode}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          personalDetails: {
                            ...prev.personalDetails,
                            residentialAddress: {
                              ...prev.personalDetails.residentialAddress,
                              postalCode: e.target.value,
                            },
                          },
                        }))
                      }
                    />
                  </FormField>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <FormField id="edit-resCountry" label={t.step2.residentialCountry}>
                    <TextInput
                      id="edit-resCountry"
                      value={s2.residentialAddress.country}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          personalDetails: {
                            ...prev.personalDetails,
                            residentialAddress: {
                              ...prev.personalDetails.residentialAddress,
                              country: e.target.value,
                            },
                          },
                        }))
                      }
                    />
                  </FormField>

                  <FormField id="edit-occupation" label={t.step2.occupation}>
                    <TextInput
                      id="edit-occupation"
                      value={s2.occupation}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          personalDetails: { ...prev.personalDetails, occupation: e.target.value },
                        }))
                      }
                    />
                  </FormField>

                  <FormField id="edit-employerName" label={t.step2.employerName}>
                    <TextInput
                      id="edit-employerName"
                      value={s2.employerName}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          personalDetails: {
                            ...prev.personalDetails,
                            employerName: e.target.value,
                          },
                        }))
                      }
                    />
                  </FormField>
                </div>

                <FormField id="edit-employerAddress" label={t.step2.employerAddress}>
                  <TextInput
                    id="edit-employerAddress"
                    value={s2.employerAddress}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        personalDetails: {
                          ...prev.personalDetails,
                          employerAddress: e.target.value,
                        },
                      }))
                    }
                  />
                </FormField>
              </div>
            )}
          </DetailSection>

          {/* Step 3 */}
          <DetailSection title={`3. ${t.steps[3].title}`}>
            {!isEditing ? (
              <dl className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
                <DetailField
                  label={t.step3.spouseFullName}
                  value={
                    [s3.spouseFullName, s3.spouseDateOfBirth].filter(Boolean).join(' - ') ||
                    t.common.notProvided
                  }
                />
                <DetailField
                  label={t.step3.fatherFullName}
                  value={
                    [s3.father.fullName, s3.father.dateOfBirth, s3.father.nationality]
                      .filter(Boolean)
                      .join(' - ') || t.common.notProvided
                  }
                />
                <DetailField
                  label={t.step3.motherFullName}
                  value={
                    [s3.mother.fullName, s3.mother.dateOfBirth, s3.mother.nationality]
                      .filter(Boolean)
                      .join(' - ') || t.common.notProvided
                  }
                />
                <DetailField
                  label={t.step3.sectionChildren}
                  value={
                    s3.children.length > 0
                      ? s3.children
                          .map((c) => [c.fullName, c.dateOfBirth].filter(Boolean).join(' - '))
                          .join('; ')
                      : t.step3.noChildrenAdded
                  }
                />
              </dl>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FormField id="edit-spouseName" label={t.step3.spouseFullName}>
                    <TextInput
                      id="edit-spouseName"
                      value={s3.spouseFullName}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          familyDetails: {
                            ...prev.familyDetails,
                            spouseFullName: e.target.value,
                          },
                        }))
                      }
                    />
                  </FormField>

                  <FormField id="edit-spouseDob" label={t.step3.spouseDateOfBirth}>
                    <TextInput
                      id="edit-spouseDob"
                      type="date"
                      value={s3.spouseDateOfBirth}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          familyDetails: {
                            ...prev.familyDetails,
                            spouseDateOfBirth: e.target.value,
                          },
                        }))
                      }
                    />
                  </FormField>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <FormField id="edit-fatherName" label={t.step3.fatherFullName}>
                    <TextInput
                      id="edit-fatherName"
                      value={s3.father.fullName}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          familyDetails: {
                            ...prev.familyDetails,
                            father: { ...prev.familyDetails.father, fullName: e.target.value },
                          },
                        }))
                      }
                    />
                  </FormField>

                  <FormField id="edit-fatherDob" label={t.step3.fatherDateOfBirth}>
                    <TextInput
                      id="edit-fatherDob"
                      type="date"
                      value={s3.father.dateOfBirth}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          familyDetails: {
                            ...prev.familyDetails,
                            father: { ...prev.familyDetails.father, dateOfBirth: e.target.value },
                          },
                        }))
                      }
                    />
                  </FormField>

                  <FormField id="edit-fatherNat" label={t.step3.fatherNationality}>
                    <TextInput
                      id="edit-fatherNat"
                      value={s3.father.nationality}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          familyDetails: {
                            ...prev.familyDetails,
                            father: { ...prev.familyDetails.father, nationality: e.target.value },
                          },
                        }))
                      }
                    />
                  </FormField>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <FormField id="edit-motherName" label={t.step3.motherFullName}>
                    <TextInput
                      id="edit-motherName"
                      value={s3.mother.fullName}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          familyDetails: {
                            ...prev.familyDetails,
                            mother: { ...prev.familyDetails.mother, fullName: e.target.value },
                          },
                        }))
                      }
                    />
                  </FormField>

                  <FormField id="edit-motherDob" label={t.step3.motherDateOfBirth}>
                    <TextInput
                      id="edit-motherDob"
                      type="date"
                      value={s3.mother.dateOfBirth}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          familyDetails: {
                            ...prev.familyDetails,
                            mother: { ...prev.familyDetails.mother, dateOfBirth: e.target.value },
                          },
                        }))
                      }
                    />
                  </FormField>

                  <FormField id="edit-motherNat" label={t.step3.motherNationality}>
                    <TextInput
                      id="edit-motherNat"
                      value={s3.mother.nationality}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          familyDetails: {
                            ...prev.familyDetails,
                            mother: { ...prev.familyDetails.mother, nationality: e.target.value },
                          },
                        }))
                      }
                    />
                  </FormField>
                </div>

                <div className="space-y-2.5 border-t border-slate-100 pt-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                      {t.step3.sectionChildren}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          familyDetails: {
                            ...prev.familyDetails,
                            children: [
                              ...prev.familyDetails.children,
                              { fullName: '', dateOfBirth: '' },
                            ],
                          },
                        }))
                      }
                      className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-[#7A1C24]/50 hover:text-[#7A1C24]"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.common.addChild}</span>
                    </button>
                  </div>

                  {s3.children.map((child, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-1 gap-3 rounded-lg border border-slate-200 bg-slate-50/70 p-3 sm:grid-cols-[1fr_180px_auto]"
                    >
                      <FormField id={`edit-child-name-${idx}`} label={t.step3.childFullName}>
                        <TextInput
                          id={`edit-child-name-${idx}`}
                          value={child.fullName}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              familyDetails: {
                                ...prev.familyDetails,
                                children: prev.familyDetails.children.map((c, cIdx) =>
                                  cIdx === idx ? { ...c, fullName: e.target.value } : c,
                                ),
                              },
                            }))
                          }
                        />
                      </FormField>

                      <FormField id={`edit-child-dob-${idx}`} label={t.step3.childDateOfBirth}>
                        <TextInput
                          id={`edit-child-dob-${idx}`}
                          type="date"
                          value={child.dateOfBirth}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              familyDetails: {
                                ...prev.familyDetails,
                                children: prev.familyDetails.children.map((c, cIdx) =>
                                  cIdx === idx ? { ...c, dateOfBirth: e.target.value } : c,
                                ),
                              },
                            }))
                          }
                        />
                      </FormField>

                      <div className="flex items-end">
                        <button
                          type="button"
                          onClick={() =>
                            setDraft((prev) => ({
                              ...prev,
                              familyDetails: {
                                ...prev.familyDetails,
                                children: prev.familyDetails.children.filter(
                                  (_, cIdx) => cIdx !== idx,
                                ),
                              },
                            }))
                          }
                          className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-lg border border-rose-200 bg-white px-3 text-xs font-semibold text-[#9F1239] hover:bg-rose-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </DetailSection>

          {/* Step 4 */}
          <DetailSection title={`4. ${t.steps[4].title}`}>
            {!isEditing ? (
              <dl className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
                <DetailField
                  label={t.step4.travelDocumentType}
                  value={
                    s4.travelDocumentType
                      ? t.options.travelDocumentTypes[s4.travelDocumentType]
                      : t.common.notProvided
                  }
                />
                <DetailField label={t.step4.passportNumber} value={orFallback(s4.passportNumber)} />
                <DetailField
                  label={t.step4.passportIssuingCountry}
                  value={orFallback(s4.passportIssuingCountry)}
                />
                <DetailField
                  label={t.step4.passportPlaceOfIssue}
                  value={orFallback(s4.passportPlaceOfIssue)}
                />
                <DetailField
                  label={t.step4.passportIssueDate}
                  value={orFallback(s4.passportIssueDate)}
                />
                <DetailField
                  label={t.step4.passportExpiryDate}
                  value={orFallback(s4.passportExpiryDate)}
                />
                <DetailField
                  label={t.step4.residingOutsideOriginCountry}
                  value={
                    s4.residingOutsideOriginCountry === 'yes'
                      ? `${t.common.yes} - ${orFallback(s4.residencePermitNumber)} (${orFallback(s4.residencePermitExpiry)})`
                      : yesNoText(s4.residingOutsideOriginCountry)
                  }
                />
                <DetailField
                  label={t.step4.serbiaHostName}
                  value={orFallback(s4.plannedStayInSerbia.hostName)}
                />
                <DetailField
                  label={t.step4.serbiaAddress}
                  value={
                    [s4.plannedStayInSerbia.address, s4.plannedStayInSerbia.city]
                      .filter(Boolean)
                      .join(', ') || t.common.notProvided
                  }
                />
                <DetailField
                  label={`${t.step4.serbiaContactPhone} / ${t.step4.serbiaContactEmail}`}
                  value={
                    [s4.plannedStayInSerbia.contactPhone, s4.plannedStayInSerbia.contactEmail]
                      .filter(Boolean)
                      .join(' | ') || t.common.notProvided
                  }
                />
              </dl>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FormField id="edit-docType" label={t.step4.travelDocumentType}>
                    <SelectInput
                      id="edit-docType"
                      value={s4.travelDocumentType}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          travelDocumentAndStay: {
                            ...prev.travelDocumentAndStay,
                            travelDocumentType: e.target.value as TravelDocumentTypeOption,
                          },
                        }))
                      }
                    >
                      <option value="">{t.common.selectPlaceholder}</option>
                      {TRAVEL_DOC_KEYS.map((key) => (
                        <option key={key} value={key}>
                          {t.options.travelDocumentTypes[key]}
                        </option>
                      ))}
                    </SelectInput>
                  </FormField>

                  <FormField id="edit-passportNo" label={t.step4.passportNumber}>
                    <TextInput
                      id="edit-passportNo"
                      value={s4.passportNumber}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          travelDocumentAndStay: {
                            ...prev.travelDocumentAndStay,
                            passportNumber: e.target.value,
                          },
                        }))
                      }
                    />
                  </FormField>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FormField id="edit-issuingCountry" label={t.step4.passportIssuingCountry}>
                    <TextInput
                      id="edit-issuingCountry"
                      value={s4.passportIssuingCountry}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          travelDocumentAndStay: {
                            ...prev.travelDocumentAndStay,
                            passportIssuingCountry: e.target.value,
                          },
                        }))
                      }
                    />
                  </FormField>

                  <FormField id="edit-placeIssue" label={t.step4.passportPlaceOfIssue}>
                    <TextInput
                      id="edit-placeIssue"
                      value={s4.passportPlaceOfIssue}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          travelDocumentAndStay: {
                            ...prev.travelDocumentAndStay,
                            passportPlaceOfIssue: e.target.value,
                          },
                        }))
                      }
                    />
                  </FormField>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FormField id="edit-issueDate" label={t.step4.passportIssueDate}>
                    <TextInput
                      id="edit-issueDate"
                      type="date"
                      value={s4.passportIssueDate}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          travelDocumentAndStay: {
                            ...prev.travelDocumentAndStay,
                            passportIssueDate: e.target.value,
                          },
                        }))
                      }
                    />
                  </FormField>

                  <FormField id="edit-expiryDate" label={t.step4.passportExpiryDate}>
                    <TextInput
                      id="edit-expiryDate"
                      type="date"
                      value={s4.passportExpiryDate}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          travelDocumentAndStay: {
                            ...prev.travelDocumentAndStay,
                            passportExpiryDate: e.target.value,
                          },
                        }))
                      }
                    />
                  </FormField>
                </div>

                <FormField id="edit-resOutside" label={t.step4.residingOutsideOriginCountry}>
                  <YesNoToggle
                    id="edit-resOutside"
                    value={s4.residingOutsideOriginCountry}
                    onChange={(val) =>
                      setDraft((prev) => ({
                        ...prev,
                        travelDocumentAndStay: {
                          ...prev.travelDocumentAndStay,
                          residingOutsideOriginCountry: val,
                        },
                      }))
                    }
                    yesLabel={t.common.yes}
                    noLabel={t.common.no}
                  />
                </FormField>

                {s4.residingOutsideOriginCountry === 'yes' && (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <FormField id="edit-permitNo" label={t.step4.residencePermitNumber}>
                      <TextInput
                        id="edit-permitNo"
                        value={s4.residencePermitNumber}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            travelDocumentAndStay: {
                              ...prev.travelDocumentAndStay,
                              residencePermitNumber: e.target.value,
                            },
                          }))
                        }
                      />
                    </FormField>

                    <FormField id="edit-permitExp" label={t.step4.residencePermitExpiry}>
                      <TextInput
                        id="edit-permitExp"
                        type="date"
                        value={s4.residencePermitExpiry}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            travelDocumentAndStay: {
                              ...prev.travelDocumentAndStay,
                              residencePermitExpiry: e.target.value,
                            },
                          }))
                        }
                      />
                    </FormField>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-4 border-t border-slate-100 pt-3 sm:grid-cols-3">
                  <FormField id="edit-hostName" label={t.step4.serbiaHostName}>
                    <TextInput
                      id="edit-hostName"
                      value={s4.plannedStayInSerbia.hostName}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          travelDocumentAndStay: {
                            ...prev.travelDocumentAndStay,
                            plannedStayInSerbia: {
                              ...prev.travelDocumentAndStay.plannedStayInSerbia,
                              hostName: e.target.value,
                            },
                          },
                        }))
                      }
                    />
                  </FormField>

                  <FormField id="edit-serbiaAddress" label={t.step4.serbiaAddress}>
                    <TextInput
                      id="edit-serbiaAddress"
                      value={s4.plannedStayInSerbia.address}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          travelDocumentAndStay: {
                            ...prev.travelDocumentAndStay,
                            plannedStayInSerbia: {
                              ...prev.travelDocumentAndStay.plannedStayInSerbia,
                              address: e.target.value,
                            },
                          },
                        }))
                      }
                    />
                  </FormField>

                  <FormField id="edit-serbiaCity" label={t.step4.serbiaCity}>
                    <TextInput
                      id="edit-serbiaCity"
                      value={s4.plannedStayInSerbia.city}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          travelDocumentAndStay: {
                            ...prev.travelDocumentAndStay,
                            plannedStayInSerbia: {
                              ...prev.travelDocumentAndStay.plannedStayInSerbia,
                              city: e.target.value,
                            },
                          },
                        }))
                      }
                    />
                  </FormField>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FormField id="edit-serbiaPhone" label={t.step4.serbiaContactPhone}>
                    <TextInput
                      id="edit-serbiaPhone"
                      value={s4.plannedStayInSerbia.contactPhone}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          travelDocumentAndStay: {
                            ...prev.travelDocumentAndStay,
                            plannedStayInSerbia: {
                              ...prev.travelDocumentAndStay.plannedStayInSerbia,
                              contactPhone: e.target.value,
                            },
                          },
                        }))
                      }
                    />
                  </FormField>

                  <FormField id="edit-serbiaEmail" label={t.step4.serbiaContactEmail}>
                    <TextInput
                      id="edit-serbiaEmail"
                      type="email"
                      value={s4.plannedStayInSerbia.contactEmail}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          travelDocumentAndStay: {
                            ...prev.travelDocumentAndStay,
                            plannedStayInSerbia: {
                              ...prev.travelDocumentAndStay.plannedStayInSerbia,
                              contactEmail: e.target.value,
                            },
                          },
                        }))
                      }
                    />
                  </FormField>
                </div>
              </div>
            )}
          </DetailSection>

          {/* Step 5 - Documents */}
          <DetailSection title={`5. ${t.step6.sectionDocuments}`}>
            {isLoadingDocs && (
              <p className="mb-3 text-xs text-slate-500">{t.admin.detail.loadingDocuments}</p>
            )}

            {docError && (
              <p role="alert" className="mb-3 text-xs font-medium text-[#9F1239]">
                {docError}
              </p>
            )}

            {!isEditing ? (
              viewRecord.documents.length === 0 ? (
                <p className="text-sm text-slate-500">{t.step6.noFileUploaded}</p>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {viewRecord.documents.map((doc) => {
                    const resolvedUrl = doc.signedUrl;
                    const isImage =
                      Boolean(resolvedUrl) && doc.mimeType.startsWith('image/');

                    return (
                      <div
                        key={`${doc.slot}-${doc.fileName}`}
                        className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-3"
                      >
                        <div>
                          <p className="text-xs font-semibold text-[#7A1C24]">
                            {t.step5.slots[doc.slot].title}
                          </p>

                          <div className="mt-2 flex items-start gap-3">
                            {isImage && resolvedUrl ? (
                              <img
                                src={resolvedUrl}
                                alt={doc.fileName}
                                className="h-20 w-20 shrink-0 rounded-lg border border-slate-200 bg-white object-cover"
                              />
                            ) : (
                              <div className="flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500">
                                <FileText className="h-6 w-6 text-[#7A1C24]" aria-hidden="true" />
                                <span className="mt-1 text-[10px] font-bold uppercase">
                                  {doc.mimeType.includes('pdf') ? 'PDF' : 'FILE'}
                                </span>
                              </div>
                            )}

                            <div className="min-w-0 flex-1 space-y-1 text-xs">
                              <p
                                className="truncate font-semibold text-slate-900"
                                title={doc.fileName}
                              >
                                {doc.fileName}
                              </p>
                              <p className="text-slate-500">
                                {t.admin.detail.fileSizeLabel}: {formatFileSize(doc.fileSize)}
                              </p>
                              <p className="truncate text-slate-500" title={doc.mimeType}>
                                {t.admin.detail.fileTypeLabel}: {doc.mimeType}
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="mt-3">
                          {resolvedUrl ? (
                            <button
                              type="button"
                              onClick={() => handleOpenOrDownloadDoc(doc)}
                              className="inline-flex min-h-[38px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#7A1C24]/40 hover:text-[#7A1C24]"
                            >
                              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{t.admin.detail.openOrDownloadFile}</span>
                            </button>
                          ) : (
                            <p className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-[11px] text-slate-500">
                              {t.admin.detail.noPreviewAvailable}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {DOCUMENT_SLOTS.map((slotConfig) => {
                  const doc = draft.documents.find((d) => d.slot === slotConfig.key);
                  const resolvedUrl = pendingPreviews[slotConfig.key] ?? doc?.signedUrl;
                  const isImage =
                    Boolean(resolvedUrl) &&
                    (doc?.mimeType.startsWith('image/') ||
                      Boolean(pendingPreviews[slotConfig.key]));
                  const inputId = `admin-doc-${slotConfig.key}`;

                  return (
                    <div
                      key={slotConfig.key}
                      className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-3"
                    >
                      <div>
                        <p className="text-xs font-semibold text-[#7A1C24]">
                          {t.step5.slots[slotConfig.key].title}
                        </p>

                        {doc ? (
                          <div className="mt-2 flex items-start gap-3">
                            {isImage && resolvedUrl ? (
                              <img
                                src={resolvedUrl}
                                alt={doc.fileName}
                                className="h-16 w-16 shrink-0 rounded-lg border border-slate-200 bg-white object-cover"
                              />
                            ) : (
                              <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500">
                                <FileText className="h-5 w-5 text-[#7A1C24]" aria-hidden="true" />
                                <span className="mt-0.5 text-[10px] font-bold uppercase">
                                  {doc.mimeType.includes('pdf') ? 'PDF' : 'FILE'}
                                </span>
                              </div>
                            )}

                            <div className="min-w-0 flex-1 space-y-0.5 text-xs">
                              <p
                                className="truncate font-semibold text-slate-900"
                                title={doc.fileName}
                              >
                                {doc.fileName}
                              </p>
                              <p className="text-slate-500">{formatFileSize(doc.fileSize)}</p>
                            </div>
                          </div>
                        ) : (
                          <p className="mt-2 text-xs text-slate-500">{t.step6.noFileUploaded}</p>
                        )}
                      </div>

                      <div className="mt-3 flex flex-wrap gap-2">
                        <input
                          id={inputId}
                          type="file"
                          accept={slotConfig.accept}
                          className="sr-only"
                          onChange={(e) => {
                            handleSelectReplacementFile(slotConfig, e.target.files?.[0]);
                            e.target.value = '';
                          }}
                        />

                        <label
                          htmlFor={inputId}
                          className="inline-flex min-h-[36px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#7A1C24]/40 hover:text-[#7A1C24]"
                        >
                          {doc ? (
                            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          <span>
                            {doc ? t.common.replaceButton : t.admin.detail.addDocumentLabel}
                          </span>
                        </label>

                        {resolvedUrl && doc && (
                          <button
                            type="button"
                            onClick={() => handleOpenOrDownloadDoc(doc, resolvedUrl)}
                            className="inline-flex min-h-[36px] cursor-pointer items-center justify-center rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                            title={t.admin.detail.openOrDownloadFile}
                          >
                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}

                        {doc && (
                          <button
                            type="button"
                            onClick={() => handleRemoveDocument(slotConfig.key)}
                            className="inline-flex min-h-[36px] cursor-pointer items-center justify-center rounded-lg border border-rose-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#9F1239] hover:bg-rose-50"
                            title={t.common.removeFileButton}
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </DetailSection>

          {/* Bottom Save / Cancel Bar in Edit Mode */}
          {isEditing && (
            <div className="flex flex-wrap items-center justify-end gap-2.5 rounded-xl border border-slate-200 bg-white p-3">
              <button
                type="button"
                disabled={isSaving}
                onClick={handleCancelEdit}
                className="inline-flex min-h-[42px] cursor-pointer items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                {t.admin.detail.cancelEdit}
              </button>

              <button
                type="button"
                disabled={isSaving}
                onClick={() => void handleSave()}
                className="inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#7A1C24] px-5 py-2 text-xs font-semibold text-white hover:bg-[#8B1E28] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Save className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isSaving ? t.admin.detail.savingChanges : t.admin.detail.saveChanges}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
