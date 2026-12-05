import { useTranslation } from 'react-i18next';

import { CONTRACT_MAX_APPENDICES } from '@/entities/contract';

import { FormField, FormTextarea } from '@/shared/ui/form-field';

import { FileUploadInput } from '../file-upload-input';
import type { StepProps } from './types';

export function DocumentsStep({ control }: StepProps) {
  const { t } = useTranslation(['contract', 'contractUpsert']);

  return (
    <div className="flex flex-col gap-4">
      <FormField
        control={control}
        name="mainFile"
        label={t('contract:fields.mainFile')}
        description={t('contractUpsert:upload.hint')}
      >
        {({ value, onChange, ...field }) => (
          <FileUploadInput
            {...field}
            files={value ? [value] : []}
            maxFiles={1}
            onFilesChange={(files) => {
              onChange(files[0] ?? null);
            }}
          />
        )}
      </FormField>
      <FormField
        control={control}
        name="appendices"
        label={t('contract:fields.appendices')}
        description={t('contractUpsert:upload.appendixHint', { count: CONTRACT_MAX_APPENDICES })}
      >
        {({ value, onChange, ...field }) => (
          <FileUploadInput
            {...field}
            files={value}
            maxFiles={CONTRACT_MAX_APPENDICES}
            onFilesChange={onChange}
          />
        )}
      </FormField>
      <FormTextarea control={control} name="note" label={t('contract:fields.note')} rows={4} />
    </div>
  );
}
