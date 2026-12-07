import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { type Contract, contractApi } from '@/entities/contract';

import { getErrorMessage, toAppError } from '@/shared/api';
import { applyServerErrors } from '@/shared/lib/form';

import {
  type CancelReasonInput,
  cancelReasonSchema,
  type CancelReasonValues,
} from './cancel-reason-schema';
import { useSyncContract } from './use-sync-contract';

export function useCancelContractForm(contract: Contract, onDone: () => void) {
  const { t } = useTranslation('contractDetail');
  const sync = useSyncContract();
  const cancel = useMutation({
    mutationFn: ({ reason }: CancelReasonValues) => contractApi.cancel(contract.id, reason),
    onSuccess: sync.saved,
    // Form tự hiển thị lỗi
    meta: { silent: true },
  });
  const form = useForm<CancelReasonInput, unknown, CancelReasonValues>({
    resolver: zodResolver(cancelReasonSchema),
    defaultValues: { reason: '' },
  });
  const isBusy = form.formState.isSubmitting || cancel.isPending;

  const submit = form.handleSubmit(async (values) => {
    try {
      await cancel.mutateAsync(values);
    } catch (error) {
      // 409: không còn gì để nhập lại, đóng dialog và hiện trạng thái thật
      if (toAppError(error).status !== 409) {
        applyServerErrors(form, error);
        return;
      }
      toast.error(getErrorMessage(error));
      await sync.stale(contract.id);
      onDone();
      return;
    }
    toast.success(t('cancel.done'));
    onDone();
  });

  return { form, isBusy, isDirty: form.formState.isDirty, submit };
}
