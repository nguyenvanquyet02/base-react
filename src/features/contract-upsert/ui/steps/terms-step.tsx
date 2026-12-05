import { useTranslation } from 'react-i18next';

import { CONTRACT_PAYMENT_METHODS } from '@/entities/contract';

import {
  FormDatePicker,
  FormDateTimePicker,
  FormNumberInput,
  FormSelect,
} from '@/shared/ui/form-field';

import type { StepProps } from './types';

export function TermsStep({ control }: StepProps) {
  const { t } = useTranslation('contract');

  return (
    <div className="grid items-start gap-4 sm:grid-cols-2">
      <FormNumberInput control={control} name="value" label={t('fields.value')} integer />
      <FormSelect
        control={control}
        name="paymentMethod"
        label={t('fields.paymentMethod')}
        options={CONTRACT_PAYMENT_METHODS.map((method) => ({
          value: method,
          label: t(`paymentMethods.${method}`),
        }))}
      />
      <FormNumberInput
        control={control}
        name="paymentTermDays"
        label={t('fields.paymentTermDays')}
        integer
      />
      <FormDatePicker control={control} name="signedAt" label={t('fields.signedAt')} />
      <FormDateTimePicker control={control} name="startsAt" label={t('fields.startsAt')} />
      <FormDateTimePicker control={control} name="endsAt" label={t('fields.endsAt')} />
    </div>
  );
}
