import { useTranslation } from 'react-i18next';

import { type User, USER_ROLES, USER_STATUSES } from '@/entities/user';

import { Button } from '@/shared/ui/button';
import { FieldGroup } from '@/shared/ui/field';
import { FormField, FormRootError } from '@/shared/ui/form-field';
import { Input } from '@/shared/ui/input';
import { Spinner } from '@/shared/ui/spinner';

import { type UserFormState, useUserForm } from '../model/use-user-form';
import { UserSelectField } from './user-select-field';

type UserFormProps = {
  /** Có thì là form sửa, không có thì là form tạo */
  user?: User | undefined;
  onSaved: (user: User) => void;
  onCancel: () => void;
  onStateChange?: ((state: UserFormState) => void) | undefined;
};

export function UserForm({ user, onSaved, onCancel, onStateChange }: UserFormProps) {
  const { t } = useTranslation(['userUpsert', 'user', 'common']);
  const { form, isBusy, submit } = useUserForm({ user, onSaved, onStateChange });

  return (
    <form noValidate onSubmit={(event) => void submit(event)}>
      <FieldGroup>
        <FormField control={form.control} name="name" label={t('user:fields.name')}>
          {(field) => <Input {...field} autoComplete="off" />}
        </FormField>
        <FormField control={form.control} name="email" label={t('user:fields.email')}>
          {(field) => <Input {...field} type="email" autoComplete="off" />}
        </FormField>
        <UserSelectField
          control={form.control}
          name="role"
          label={t('user:fields.role')}
          options={USER_ROLES.map((role) => ({ value: role, label: t(`user:roles.${role}`) }))}
        />
        <UserSelectField
          control={form.control}
          name="status"
          label={t('user:fields.status')}
          options={USER_STATUSES.map((status) => ({
            value: status,
            label: t(`user:statuses.${status}`),
          }))}
        />
        <FormRootError errors={form.formState.errors} />
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onCancel}>
            {t('common:actions.cancel')}
          </Button>
          <Button type="submit" disabled={isBusy}>
            {isBusy ? <Spinner /> : null}
            {user ? t('common:actions.save') : t('common:actions.create')}
          </Button>
        </div>
      </FieldGroup>
    </form>
  );
}
