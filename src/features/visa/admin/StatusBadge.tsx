import {
  VISA_APPLICATION_STATUSES,
  type VisaApplicationStatus,
} from '../../../services/visaSubmissionService';
import type { VisaTranslations } from '../i18n/types';

interface StatusBadgeProps {
  status: VisaApplicationStatus;
  t: VisaTranslations;
}

const STATUS_STYLE_MAP: Record<VisaApplicationStatus, string> = {
  new: 'border-[#7A1C24]/25 bg-[#7A1C24]/10 text-[#7A1C24]',
  in_review: 'border-amber-300/80 bg-amber-50 text-amber-800',
  missing_docs: 'border-rose-300 bg-rose-50 text-[#9F1239]',
  ready_completed: 'border-emerald-300/80 bg-emerald-50 text-emerald-800',
};

export function StatusBadge({ status, t }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${STATUS_STYLE_MAP[status]}`}
    >
      {t.admin.statuses[status]}
    </span>
  );
}

interface QuickStatusSelectProps {
  status: VisaApplicationStatus;
  t: VisaTranslations;
  disabled?: boolean;
  onChange: (nextStatus: VisaApplicationStatus) => void;
}

export function QuickStatusSelect({
  status,
  t,
  disabled,
  onChange,
}: QuickStatusSelectProps) {
  return (
    <select
      value={status}
      disabled={disabled}
      aria-label={t.admin.table.quickStatusAria}
      onClick={(e) => e.stopPropagation()}
      onChange={(e) => {
        e.stopPropagation();
        onChange(e.target.value as VisaApplicationStatus);
      }}
      className={`min-h-[32px] max-w-[148px] cursor-pointer rounded-full border px-2 py-0.5 text-[11px] font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-[#7A1C24]/30 disabled:cursor-wait disabled:opacity-60 ${STATUS_STYLE_MAP[status]}`}
    >
      {VISA_APPLICATION_STATUSES.map((st) => (
        <option key={st} value={st} className="bg-white text-slate-900">
          {t.admin.statuses[st]}
        </option>
      ))}
    </select>
  );
}
