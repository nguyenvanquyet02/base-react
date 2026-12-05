import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { Contract } from '@/entities/contract';

import { ConfirmDialog } from '@/shared/ui/confirm-dialog';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/shared/ui/dialog';

import { CancelContractForm, type CancelFormState } from './cancel-contract-form';

type CancelContractDialogProps = {
  contract: Contract;
  open: boolean;
  onClose: () => void;
};

const PRISTINE: CancelFormState = { isDirty: false, isBusy: false };

/** Huỷ hợp đồng kèm lý do. Đóng khi đang gõ dở thì hỏi lại; đang gửi thì không đóng. */
export function CancelContractDialog({ contract, open, onClose }: CancelContractDialogProps) {
  const { t } = useTranslation('contractDetail');
  const [confirmingDiscard, setConfirmingDiscard] = useState(false);
  // Chỉ đọc trong event handler nên không cần render lại
  const formState = useRef(PRISTINE);

  const close = () => {
    formState.current = PRISTINE;
    setConfirmingDiscard(false);
    onClose();
  };
  const requestClose = () => {
    if (formState.current.isBusy) return;
    if (formState.current.isDirty) setConfirmingDiscard(true);
    else close();
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) requestClose();
      }}
    >
      <DialogContent showCloseButton={false} className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t('cancel.title')}</DialogTitle>
          <DialogDescription>{t('cancel.description', { code: contract.code })}</DialogDescription>
        </DialogHeader>
        <CancelContractForm
          contract={contract}
          onDone={close}
          onDismiss={requestClose}
          onStateChange={(state) => {
            formState.current = state;
          }}
        />
        <ConfirmDialog
          open={confirmingDiscard}
          onOpenChange={setConfirmingDiscard}
          title={t('cancel.discardTitle')}
          description={t('cancel.discardDescription')}
          confirmLabel={t('cancel.discardConfirm')}
          cancelLabel={t('cancel.discardKeep')}
          destructive
          onConfirm={close}
        />
      </DialogContent>
    </Dialog>
  );
}
