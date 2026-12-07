import { useTranslation } from 'react-i18next';

import { CONTRACT_TYPES } from '@/entities/contract';

import { FormInput, FormSelect } from '@/shared/ui/form-field';

import type { StepProps } from './types';

export function GeneralStep({ control }: StepProps) {
  const { t } = useTranslation('contract');

  return (
    <div className="grid items-start gap-4 sm:grid-cols-2">
      <FormInput
        control={control}
        name="code"
        label={t('fields.code')}
        autoComplete="off"
        transform={(value) => value.toUpperCase()}
      />
      <FormSelect
        control={control}
        name="type"
        label={t('fields.type')}
        options={CONTRACT_TYPES.map((type) => ({ value: type, label: t(`types.${type}`) }))}
      />
      <div className="sm:col-span-2">
        <FormInput control={control} name="title" label={t('fields.title')} autoComplete="off" />
      </div>
    </div>
  );
}
