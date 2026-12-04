import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import type { CurrentUser } from '@/entities/session';

import { applyServerErrors } from '@/shared/lib/form';
import { Button } from '@/shared/ui/button';
import { FieldGroup } from '@/shared/ui/field';
import { FormField, FormRootError } from '@/shared/ui/form-field';
import { Input } from '@/shared/ui/input';
import { Spinner } from '@/shared/ui/spinner';

import { type LoginFormInput, type LoginFormValues, loginSchema } from '../model/login-schema';
import { useLogin } from '../model/use-login';

export function LoginForm({ onSuccess }: { onSuccess: (user: CurrentUser) => void }) {
  const { t } = useTranslation('auth');
  const login = useLogin();
  const form = useForm<LoginFormInput, unknown, LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });
  // Giữ nút khoá cả sau khi thành công, tới lúc trang được chuyển đi
  const isBusy = form.formState.isSubmitting || login.isPending || login.isSuccess;

  const submit = form.handleSubmit(async (values) => {
    try {
      onSuccess(await login.mutateAsync(values));
    } catch (error) {
      applyServerErrors(form, error);
    }
  });

  return (
    <form noValidate onSubmit={(event) => void submit(event)}>
      <FieldGroup>
        <FormField control={form.control} name="email" label={t('login.email')}>
          {(field) => <Input {...field} type="email" autoComplete="username" autoFocus />}
        </FormField>
        <FormField control={form.control} name="password" label={t('login.password')}>
          {(field) => <Input {...field} type="password" autoComplete="current-password" />}
        </FormField>
        <FormRootError errors={form.formState.errors} />
        <Button type="submit" disabled={isBusy}>
          {isBusy ? <Spinner /> : null}
          {t('login.submit')}
        </Button>
      </FieldGroup>
    </form>
  );
}
