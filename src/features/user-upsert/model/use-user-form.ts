import { useEffect, useEffectEvent } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import type { User } from '@/entities/user';

import { applyServerErrors } from '@/shared/lib/form';

import { useSaveUser } from './use-save-user';
import {
  toUserFormValues,
  type UserFormInput,
  userFormSchema,
  type UserFormValues,
} from './user-form-schema';

export type UserFormState = { isDirty: boolean; isBusy: boolean };

type UseUserFormOptions = {
  user?: User | undefined;
  onSaved: (user: User) => void;
  onStateChange?: ((state: UserFormState) => void) | undefined;
};

export function useUserForm({ user, onSaved, onStateChange }: UseUserFormOptions) {
  const { t } = useTranslation('userUpsert');
  const save = useSaveUser(user);
  const form = useForm<UserFormInput, unknown, UserFormValues>({
    resolver: zodResolver(userFormSchema),
    defaultValues: toUserFormValues(user),
    // Dữ liệu được tải lại: cập nhật các ô người dùng chưa sửa
    ...(user ? { values: toUserFormValues(user) } : {}),
    resetOptions: { keepDirtyValues: true },
  });
  const isBusy = form.formState.isSubmitting || save.isPending;
  const { isDirty } = form.formState;

  const reportState = useEffectEvent((state: UserFormState) => {
    onStateChange?.(state);
  });
  useEffect(() => {
    reportState({ isDirty, isBusy });
  }, [isDirty, isBusy]);

  const submit = form.handleSubmit(async (values) => {
    try {
      const saved = await save.mutateAsync(values);
      form.reset(toUserFormValues(saved));
      toast.success(user ? t('updated') : t('created'));
      onSaved(saved);
    } catch (error) {
      applyServerErrors(form, error);
    }
  });

  return { form, isBusy, submit };
}
