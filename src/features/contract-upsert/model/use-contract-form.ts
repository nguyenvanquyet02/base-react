import { zodResolver } from '@hookform/resolvers/zod';
import { useIsMutating } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import type { Contract } from '@/entities/contract';

import { toAppError } from '@/shared/api';
import { applyServerErrors } from '@/shared/lib/form';

import {
  type ContractFormInput,
  contractFormSchema,
  type ContractFormValues,
  toContractFormValues,
} from './contract-form-schema';
import { firstStepWith } from './contract-steps';
import { useContractWizard } from './use-contract-wizard';
import { useSaveContract } from './use-save-contract';
import { UPLOAD_MUTATION_KEY } from './use-upload-files';

type UseContractFormOptions = {
  contract?: Contract | undefined;
  onSaved: (contract: Contract) => void;
};

export function useContractForm({ contract, onSaved }: UseContractFormOptions) {
  const { t } = useTranslation('contractUpsert');
  const save = useSaveContract(contract);
  const form = useForm<ContractFormInput, unknown, ContractFormValues>({
    resolver: zodResolver(contractFormSchema),
    defaultValues: toContractFormValues(contract),
    // Dữ liệu được tải lại: cập nhật các ô người dùng chưa sửa
    ...(contract ? { values: toContractFormValues(contract) } : {}),
    resetOptions: { keepDirtyValues: true },
  });
  const wizard = useContractWizard({ trigger: form.trigger, allUnlocked: Boolean(contract) });
  const isUploading = useIsMutating({ mutationKey: UPLOAD_MUTATION_KEY }) > 0;
  const isBusy = form.formState.isSubmitting || save.isPending || isUploading;

  const showStepOf = (names: string[]) => {
    const index = firstStepWith(names);
    if (index !== undefined) wizard.show(index);
  };

  const saveAll = form.handleSubmit(
    async (values) => {
      try {
        const saved = await save.mutateAsync(values);
        form.reset(toContractFormValues(saved));
        toast.success(contract ? t('updated') : t('created'));
        onSaved(saved);
      } catch (error) {
        showStepOf(Object.keys(toAppError(error).fieldErrors ?? {}));
        applyServerErrors(form, error);
      }
    },
    (errors) => {
      showStepOf(Object.keys(errors));
    },
  );

  /** Gửi form (kể cả bằng phím Enter) ở bước giữa chỉ là sang bước tiếp. */
  const submit = async () => {
    if (isBusy) return;
    await (wizard.isLast ? saveAll() : wizard.goTo(wizard.step + 1));
  };

  return { form, wizard, isBusy, isUploading, isDirty: form.formState.isDirty, submit };
}
