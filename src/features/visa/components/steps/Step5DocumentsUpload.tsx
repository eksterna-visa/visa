import { useRef, useState } from 'react';
import { Camera, FileText, Image as ImageIcon, RefreshCw, Trash2, Upload } from 'lucide-react';
import { DOCUMENT_SLOTS } from '../../constants';
import type { VisaTranslations } from '../../i18n/types';
import type {
  DocumentSlotConfig,
  DocumentSlotKey,
  UploadedDocumentItem,
  UploadedDocumentsMap,
  ValidationErrors,
} from '../../types';

interface Step5DocumentsUploadProps {
  documents: UploadedDocumentsMap;
  errors: ValidationErrors;
  t: VisaTranslations;
  onUpload: (slot: DocumentSlotKey, item: UploadedDocumentItem) => void;
  onRemove: (slot: DocumentSlotKey) => void;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function isFileAllowed(file: File, config: DocumentSlotConfig): boolean {
  const lowerName = file.name.toLowerCase();
  const hasAllowedMime = config.allowedMimeTypes.includes(file.type);
  if (hasAllowedMime) return true;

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

interface DocumentCardProps {
  config: DocumentSlotConfig;
  uploaded?: UploadedDocumentItem;
  stepError?: string;
  t: VisaTranslations;
  onUpload: (slot: DocumentSlotKey, item: UploadedDocumentItem) => void;
  onRemove: (slot: DocumentSlotKey) => void;
}

function DocumentUploadCard({
  config,
  uploaded,
  stepError,
  t,
  onUpload,
  onRemove,
}: DocumentCardProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  const slotCopy = t.step5.slots[config.key];
  const activeError = localError ?? stepError;
  const isImage = Boolean(uploaded?.previewUrl);

  const handleFileSelected = (file: File | undefined) => {
    if (!file) return;

    if (!isFileAllowed(file, config)) {
      setLocalError(t.validation.invalidFileType);
      return;
    }

    if (file.size > config.maxSizeBytes) {
      setLocalError(t.validation.invalidFileSize);
      return;
    }

    setLocalError(null);
    const isImageFile =
      file.type.startsWith('image/') ||
      /\.(jpe?g|png)$/i.test(file.name);

    const previewUrl = isImageFile ? URL.createObjectURL(file) : null;

    onUpload(config.key, {
      slot: config.key,
      file,
      fileName: file.name,
      fileSize: file.size,
      fileType: file.type || (isImageFile ? 'image/jpeg' : 'application/pdf'),
      previewUrl,
    });
  };

  const handleRemove = () => {
    setLocalError(null);
    if (inputRef.current) {
      inputRef.current.value = '';
    }
    onRemove(config.key);
  };

  const triggerFilePicker = () => {
    inputRef.current?.click();
  };

  return (
    <div
      className={`flex flex-col justify-between rounded-xl border bg-white p-4 shadow-2xs transition-colors sm:p-5 ${
        activeError
          ? 'border-[#9F1239]'
          : uploaded
            ? 'border-emerald-300/90 bg-emerald-50/15'
            : 'border-slate-200'
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-start gap-2.5">
            <div
              className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                uploaded
                  ? 'bg-emerald-100 text-emerald-700'
                  : 'bg-[#7A1C24]/10 text-[#7A1C24]'
              }`}
            >
              {config.imageOnly ? (
                <Camera className="h-4.5 w-4.5" aria-hidden="true" />
              ) : (
                <FileText className="h-4.5 w-4.5" aria-hidden="true" />
              )}
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-slate-900">
                {slotCopy.title}
                {config.required && (
                  <span className="ml-1 text-[#7A1C24]" aria-hidden="true">
                    *
                  </span>
                )}
              </h3>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
                {slotCopy.description}
              </p>
            </div>
          </div>

          <span
            className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
              config.required
                ? 'bg-slate-100 text-slate-700'
                : 'bg-slate-100 text-slate-500'
            }`}
          >
            {config.required ? t.common.required : t.common.optional}
          </span>
        </div>

        <input
          ref={inputRef}
          id={`upload-${config.key}`}
          type="file"
          accept={config.accept}
          onChange={(e) => handleFileSelected(e.target.files?.[0])}
          className="sr-only"
        />

        {/* Uploaded state or upload dropzone button */}
        {uploaded ? (
          <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3">
            <div className="flex items-center gap-3">
              {isImage && uploaded.previewUrl ? (
                <img
                  src={uploaded.previewUrl}
                  alt={uploaded.fileName}
                  className="h-16 w-16 shrink-0 rounded-md border border-slate-200 bg-white object-cover"
                />
              ) : (
                <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-md border border-slate-200 bg-white text-[#7A1C24]">
                  <FileText className="h-6 w-6" aria-hidden="true" />
                  <span className="mt-0.5 text-[10px] font-bold uppercase">PDF</span>
                </div>
              )}

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-slate-900" title={uploaded.fileName}>
                  {uploaded.fileName}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  {formatFileSize(uploaded.fileSize)} •{' '}
                  {isImage ? t.common.previewLabel : t.common.pdfUploaded}
                </p>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={triggerFilePicker}
                className="inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 sm:min-h-[38px]"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.common.replaceButton}</span>
              </button>

              <button
                type="button"
                onClick={handleRemove}
                className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 py-2 text-xs font-semibold text-[#9F1239] transition-colors hover:bg-rose-50 sm:min-h-[38px]"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.common.removeFileButton}</span>
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={triggerFilePicker}
            className="mt-4 flex min-h-[88px] w-full cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-slate-300 bg-slate-50/70 px-4 py-4 text-center transition-colors hover:border-[#7A1C24]/60 hover:bg-[#7A1C24]/[0.03] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7A1C24]"
          >
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
              {config.imageOnly ? (
                <ImageIcon className="h-4 w-4 text-[#7A1C24]" aria-hidden="true" />
              ) : (
                <Upload className="h-4 w-4 text-[#7A1C24]" aria-hidden="true" />
              )}
              <span>{t.common.uploadButton}</span>
            </div>
            <p className="text-xs text-slate-500">
              {slotCopy.acceptedFormats} • {t.common.maxFileSizeNote}
            </p>
          </button>
        )}
      </div>

      {activeError && (
        <p role="alert" className="mt-2.5 text-xs font-medium text-[#9F1239]">
          {activeError}
        </p>
      )}
    </div>
  );
}

export function Step5DocumentsUpload({
  documents,
  errors,
  t,
  onUpload,
  onRemove,
}: Step5DocumentsUploadProps) {
  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
        <p>{t.step5.introBanner}</p>
        <p className="mt-1 text-xs text-slate-500">{t.common.fileReloadNote}</p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {DOCUMENT_SLOTS.map((slotConfig) => (
          <DocumentUploadCard
            key={slotConfig.key}
            config={slotConfig}
            uploaded={documents[slotConfig.key]}
            stepError={errors[`doc.${slotConfig.key}`]}
            t={t}
            onUpload={onUpload}
            onRemove={onRemove}
          />
        ))}
      </div>
    </div>
  );
}
