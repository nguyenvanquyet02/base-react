import { useEffect, useEffectEvent } from 'react';
import { useTranslation } from 'react-i18next';

import type { Contract } from '@/entities/contract';

import { Button } from '@/shared/ui/button';
import { FieldGroup } from '@/shared/ui/field';
import { FormRootError, FormTextarea } from '@/shared/ui/form-field';
import { Spinner } from '@/shared/ui/spinner';

import { useCancelContractForm } from '../model/use-cancel-contract-form';

export type CancelFormState = { isDirty: boolean; isBusy: boolean };

type CancelContractFormProps = {
  contract: Contract;
  onDone: () => void;
  onDismiss: () => void;
  onStateChange: (state: CancelFormState) => void;
};

export function CancelContractForm({
  contract,
  onDone,
  onDismiss,
  onStateChange,
}: CancelContractFormProps) {
  const { t } = useTranslation(['contractDetail', 'common']);
  const { form, isBusy, isDirty, submit } = useCancelContractForm(contract, onDone);

  const reportState = useEffectEvent(onStateChange);
  useEffect(() => {
    reportState({ isDirty, isBusy });
  }, [isDirty, isBusy]);

  return (
    <form noValidate onSubmit={(event) => void submit(event)}>
      <FieldGroup>
        <FormTextarea
          control={form.control}
          name="reason"
          label={t('contractDetail:cancel.reason')}
          rows={4}
        />
        <FormRootError errors={form.formState.errors} />
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" disabled={isBusy} onClick={onDismiss}>
            {t('common:actions.close')}
          </Button>
          <Button type="submit" variant="destructive" disabled={isBusy}>
            {isBusy ? <Spinner /> : null}
            {t('contractDetail:cancel.confirm')}
          </Button>
        </div>
      </FieldGroup>
    </form>
  );
}
