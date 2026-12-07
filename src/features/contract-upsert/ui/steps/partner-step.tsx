import { useTranslation } from 'react-i18next';

import { FormField, FormTextarea } from '@/shared/ui/form-field';
import { Input } from '@/shared/ui/input';

import type { StepProps } from './types';

const TEXT_FIELDS = [
  { name: 'partnerName', type: 'text' },
  { name: 'partnerTaxCode', type: 'text' },
  { name: 'partnerRepresentative', type: 'text' },
  { name: 'partnerEmail', type: 'email' },
  { name: 'partnerPhone', type: 'tel' },
] as const;

export function PartnerStep({ control }: StepProps) {
  const { t } = useTranslation('contract');

  return (
    <div className="grid items-start gap-4 sm:grid-cols-2">
      {TEXT_FIELDS.map(({ name, type }) => (
        <FormField key={name} control={control} name={name} label={t(`fields.${name}`)}>
          {(field) => <Input {...field} type={type} autoComplete="off" />}
        </FormField>
      ))}
      <div className="sm:col-span-2">
        <FormTextarea
          control={control}
          name="partnerAddress"
          label={t('fields.partnerAddress')}
          rows={2}
        />
      </div>
    </div>
  );
}
