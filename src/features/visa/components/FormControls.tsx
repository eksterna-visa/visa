import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';
import type { YesNoChoice } from '../types';

interface SectionCardProps {
  title: string;
  description?: string;
  children: ReactNode;
}

export function SectionCard({ title, description, children }: SectionCardProps) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs sm:p-6">
      <div className="mb-4 border-b border-slate-100 pb-3">
        <h3 className="text-base font-semibold text-slate-900">{title}</h3>
        {description && <p className="mt-1 text-sm text-slate-500">{description}</p>}
      </div>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

interface FormFieldProps {
  id: string;
  label: string;
  required?: boolean;
  optionalTag?: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}

export function FormField({
  id,
  label,
  required,
  optionalTag,
  hint,
  error,
  children,
}: FormFieldProps) {
  return (
    <div className="min-w-0">
      <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-sm font-medium text-slate-800">
          {label}
          {required && (
            <span className="ml-1 text-[#7A1C24]" aria-hidden="true">
              *
            </span>
          )}
        </label>
        {optionalTag && !required && (
          <span className="text-xs font-normal text-slate-400">{optionalTag}</span>
        )}
      </div>

      {children}

      {hint && !error && <p className="mt-1.5 text-xs text-slate-500">{hint}</p>}
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-xs font-medium text-[#9F1239]">
          {error}
        </p>
      )}
    </div>
  );
}

const baseInputClasses =
  'w-full min-h-[44px] rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2';

function getInputStateClasses(hasError?: boolean) {
  return hasError
    ? 'border-[#9F1239] focus:border-[#9F1239] focus:ring-[#9F1239]/20'
    : 'border-slate-300 hover:border-slate-400 focus:border-[#7A1C24] focus:ring-[#7A1C24]/20';
}

interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
}

export function TextInput({ hasError, className = '', ...props }: TextInputProps) {
  return (
    <input
      {...props}
      aria-invalid={hasError ? 'true' : undefined}
      className={`${baseInputClasses} ${getInputStateClasses(hasError)} ${className}`}
    />
  );
}

interface SelectInputProps extends SelectHTMLAttributes<HTMLSelectElement> {
  hasError?: boolean;
}

export function SelectInput({ hasError, className = '', children, ...props }: SelectInputProps) {
  return (
    <select
      {...props}
      aria-invalid={hasError ? 'true' : undefined}
      className={`${baseInputClasses} ${getInputStateClasses(hasError)} ${className}`}
    >
      {children}
    </select>
  );
}

interface TextAreaInputProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  hasError?: boolean;
}

export function TextAreaInput({ hasError, className = '', ...props }: TextAreaInputProps) {
  return (
    <textarea
      {...props}
      aria-invalid={hasError ? 'true' : undefined}
      className={`w-full min-h-[92px] rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${getInputStateClasses(
        hasError,
      )} ${className}`}
    />
  );
}

interface YesNoToggleProps {
  id: string;
  value: YesNoChoice;
  onChange: (value: 'yes' | 'no') => void;
  yesLabel: string;
  noLabel: string;
  hasError?: boolean;
}

export function YesNoToggle({
  id,
  value,
  onChange,
  yesLabel,
  noLabel,
  hasError,
}: YesNoToggleProps) {
  return (
    <div id={id} role="radiogroup" className="grid grid-cols-2 gap-3 sm:max-w-xs">
      {(['yes', 'no'] as const).map((option) => {
        const isSelected = value === option;
        const label = option === 'yes' ? yesLabel : noLabel;

        return (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={isSelected}
            onClick={() => onChange(option)}
            className={`min-h-[44px] cursor-pointer rounded-lg border px-4 py-2.5 text-sm font-medium transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7A1C24] ${
              isSelected
                ? 'border-[#7A1C24] bg-[#7A1C24] text-white shadow-2xs'
                : hasError
                  ? 'border-[#9F1239]/60 bg-white text-slate-700 hover:bg-slate-50'
                  : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400 hover:bg-slate-50'
            }`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
