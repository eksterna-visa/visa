import { Plus, Trash2 } from 'lucide-react';
import type { VisaTranslations } from '../../i18n/types';
import type { ChildEntry, ValidationErrors, VisaFormData } from '../../types';
import { FormField, SectionCard, TextInput } from '../FormControls';

interface Step3FamilyDetailsProps {
  formData: VisaFormData;
  errors: ValidationErrors;
  t: VisaTranslations;
  onChange: <K extends keyof VisaFormData>(field: K, value: VisaFormData[K]) => void;
}

function createChildRow(): ChildEntry {
  const id =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  return {
    id,
    fullName: '',
    dateOfBirth: '',
  };
}

export function Step3FamilyDetails({
  formData,
  errors,
  t,
  onChange,
}: Step3FamilyDetailsProps) {
  const isMarried = formData.maritalStatus === 'married';

  const handleAddChild = () => {
    onChange('children', [...formData.children, createChildRow()]);
  };

  const handleUpdateChild = (index: number, field: 'fullName' | 'dateOfBirth', value: string) => {
    const updated = formData.children.map((child, idx) =>
      idx === index ? { ...child, [field]: value } : child,
    );
    onChange('children', updated);
  };

  const handleRemoveChild = (index: number) => {
    onChange(
      'children',
      formData.children.filter((_, idx) => idx !== index),
    );
  };

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
        {t.step3.introBanner}
      </div>

      <SectionCard
        title={t.step3.sectionSpouse}
        description={isMarried ? t.step3.spouseMarriedHint : undefined}
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            id="spouseFullName"
            label={t.step3.spouseFullName}
            optionalTag={t.common.optional}
          >
            <TextInput
              id="spouseFullName"
              value={formData.spouseFullName}
              onChange={(e) => onChange('spouseFullName', e.target.value)}
              placeholder={t.step3.spouseFullNamePlaceholder}
            />
          </FormField>

          <FormField
            id="spouseDateOfBirth"
            label={t.step3.spouseDateOfBirth}
            optionalTag={t.common.optional}
          >
            <TextInput
              id="spouseDateOfBirth"
              type="date"
              value={formData.spouseDateOfBirth}
              onChange={(e) => onChange('spouseDateOfBirth', e.target.value)}
            />
          </FormField>
        </div>
      </SectionCard>

      <SectionCard title={t.step3.sectionParents}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <FormField
            id="fatherFullName"
            label={t.step3.fatherFullName}
            optionalTag={t.common.optional}
          >
            <TextInput
              id="fatherFullName"
              value={formData.fatherFullName}
              onChange={(e) => onChange('fatherFullName', e.target.value)}
              placeholder={t.step3.fatherFullNamePlaceholder}
            />
          </FormField>

          <FormField
            id="fatherDateOfBirth"
            label={t.step3.fatherDateOfBirth}
            optionalTag={t.common.optional}
          >
            <TextInput
              id="fatherDateOfBirth"
              type="date"
              value={formData.fatherDateOfBirth}
              onChange={(e) => onChange('fatherDateOfBirth', e.target.value)}
            />
          </FormField>

          <FormField
            id="fatherNationality"
            label={t.step3.fatherNationality}
            optionalTag={t.common.optional}
          >
            <TextInput
              id="fatherNationality"
              value={formData.fatherNationality}
              onChange={(e) => onChange('fatherNationality', e.target.value)}
              placeholder={t.step3.fatherNationalityPlaceholder}
            />
          </FormField>
        </div>

        <div className="grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 sm:grid-cols-3">
          <FormField
            id="motherFullName"
            label={t.step3.motherFullName}
            optionalTag={t.common.optional}
          >
            <TextInput
              id="motherFullName"
              value={formData.motherFullName}
              onChange={(e) => onChange('motherFullName', e.target.value)}
              placeholder={t.step3.motherFullNamePlaceholder}
            />
          </FormField>

          <FormField
            id="motherDateOfBirth"
            label={t.step3.motherDateOfBirth}
            optionalTag={t.common.optional}
          >
            <TextInput
              id="motherDateOfBirth"
              type="date"
              value={formData.motherDateOfBirth}
              onChange={(e) => onChange('motherDateOfBirth', e.target.value)}
            />
          </FormField>

          <FormField
            id="motherNationality"
            label={t.step3.motherNationality}
            optionalTag={t.common.optional}
          >
            <TextInput
              id="motherNationality"
              value={formData.motherNationality}
              onChange={(e) => onChange('motherNationality', e.target.value)}
              placeholder={t.step3.motherNationalityPlaceholder}
            />
          </FormField>
        </div>
      </SectionCard>

      <SectionCard title={t.step3.sectionChildren} description={t.step3.childrenHint}>
        {formData.children.length === 0 ? (
          <p className="text-sm text-slate-500">{t.step3.noChildrenAdded}</p>
        ) : (
          <div className="space-y-3">
            {formData.children.map((child, index) => {
              const nameError = errors[`children.${index}.fullName`];
              return (
                <div
                  key={child.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
                >
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                      {t.step3.childLabel} #{index + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveChild(index)}
                      className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-rose-50 hover:text-[#9F1239]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.common.remove}</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <FormField
                      id={`child-name-${child.id}`}
                      label={t.step3.childFullName}
                      required
                      error={nameError}
                    >
                      <TextInput
                        id={`child-name-${child.id}`}
                        value={child.fullName}
                        onChange={(e) => handleUpdateChild(index, 'fullName', e.target.value)}
                        placeholder={t.step3.childFullNamePlaceholder}
                        hasError={Boolean(nameError)}
                      />
                    </FormField>

                    <FormField
                      id={`child-dob-${child.id}`}
                      label={t.step3.childDateOfBirth}
                      optionalTag={t.common.optional}
                    >
                      <TextInput
                        id={`child-dob-${child.id}`}
                        type="date"
                        value={child.dateOfBirth}
                        onChange={(e) => handleUpdateChild(index, 'dateOfBirth', e.target.value)}
                      />
                    </FormField>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div>
          <button
            type="button"
            onClick={handleAddChild}
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-[#7A1C24]/50 hover:text-[#7A1C24] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7A1C24]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{t.common.addChild}</span>
          </button>
        </div>
      </SectionCard>
    </div>
  );
}
