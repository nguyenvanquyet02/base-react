import { useTranslation } from 'react-i18next';

import { CONTRACT_TYPES } from '@/entities/contract';

import { FormField, FormSelect } from '@/shared/ui/form-field';
import { Input } from '@/shared/ui/input';

import type { StepProps } from './types';

export function GeneralStep({ control }: StepProps) {
  const { t } = useTranslation('contract');

  return (
    <div className="grid items-start gap-4 sm:grid-cols-2">
      <FormField control={control} name="code" label={t('fields.code')}>
        {({ onChange, ...field }) => (
          <Input
            {...field}
            autoComplete="off"
            onChange={(event) => {
              onChange(event.target.value.toUpperCase());
            }}
          />
        )}
      </FormField>
      <FormSelect
        control={control}
        name="type"
        label={t('fields.type')}
        options={CONTRACT_TYPES.map((type) => ({ value: type, label: t(`types.${type}`) }))}
      />
      <div className="sm:col-span-2">
        <FormField control={control} name="title" label={t('fields.title')}>
          {(field) => <Input {...field} autoComplete="off" />}
        </FormField>
      </div>
    </div>
  );
}
