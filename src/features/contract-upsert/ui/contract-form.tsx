import { useTranslation } from 'react-i18next';

import type { Contract } from '@/entities/contract';

import { FieldGroup } from '@/shared/ui/field';
import { FormRootError } from '@/shared/ui/form-field';
import { UnsavedChangesGuard } from '@/shared/ui/unsaved-changes-guard';

import { CONTRACT_STEPS } from '../model/contract-steps';
import { useContractForm } from '../model/use-contract-form';
import { ContractFormActions } from './contract-form-actions';
import { ContractStepper } from './contract-stepper';
import { DocumentsStep } from './steps/documents-step';
import { GeneralStep } from './steps/general-step';
import { PartnerStep } from './steps/partner-step';
import { TermsStep } from './steps/terms-step';

const STEP_CONTENT = {
  general: GeneralStep,
  partner: PartnerStep,
  terms: TermsStep,
  documents: DocumentsStep,
} as const;

type ContractFormProps = {
  /** Có thì là form sửa, không có thì là form tạo */
  contract?: Contract | undefined;
  /** Chuyển trang sau khi lưu phải kèm `ignoreBlocker: true` */
  onSaved: (contract: Contract) => void;
  onCancel: () => void;
};

export function ContractForm({ contract, onSaved, onCancel }: ContractFormProps) {
  const { t } = useTranslation('contractUpsert');
  const { form, wizard, isBusy, isUploading, isDirty, submit } = useContractForm({
    contract,
    onSaved,
  });
  const stepId = CONTRACT_STEPS[wizard.step]?.id ?? 'general';
  const StepContent = STEP_CONTENT[stepId];

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
    >
      <FieldGroup>
        <ContractStepper
          step={wizard.step}
          furthest={wizard.furthest}
          disabled={isBusy}
          onSelect={(index) => void wizard.goTo(index)}
        />
        <h2 className="font-heading text-lg font-semibold">{t(`steps.${stepId}`)}</h2>
        <StepContent control={form.control} />
        <FormRootError errors={form.formState.errors} />
        <ContractFormActions
          isEdit={Boolean(contract)}
          isFirst={wizard.step === 0}
          isLast={wizard.isLast}
          isBusy={isBusy}
          isUploading={isUploading}
          onBack={() => void wizard.goTo(wizard.step - 1)}
          onCancel={onCancel}
        />
      </FieldGroup>
      <UnsavedChangesGuard when={isDirty} />
    </form>
  );
}
