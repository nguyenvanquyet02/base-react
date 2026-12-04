import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { User } from '@/entities/user';

import { ConfirmDialog } from '@/shared/ui/confirm-dialog';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/shared/ui/dialog';

import type { UserFormState } from '../model/use-user-form';
import { UserForm } from './user-form';

type UserFormDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user?: User | undefined;
};

const PRISTINE: UserFormState = { isDirty: false, isBusy: false };

/**
 * Form trong dialog. Nội dung bị unmount khi đóng nên mỗi lần mở là một form mới; đóng khi
 * đang sửa dở thì hỏi lại.
 */
export function UserFormDialog({ open, onOpenChange, user }: UserFormDialogProps) {
  const { t } = useTranslation('userUpsert');
  const [confirmingDiscard, setConfirmingDiscard] = useState(false);
  // Chỉ đọc trong event handler nên không cần render lại
  const formState = useRef(PRISTINE);

  const close = () => {
    formState.current = PRISTINE;
    setConfirmingDiscard(false);
    onOpenChange(false);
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
          <DialogTitle>{user ? t('editTitle') : t('createTitle')}</DialogTitle>
          <DialogDescription>{t('description')}</DialogDescription>
        </DialogHeader>
        <UserForm
          key={user?.id ?? 'new'}
          user={user}
          onSaved={close}
          onCancel={requestClose}
          onStateChange={(state) => {
            formState.current = state;
          }}
        />
        <ConfirmDialog
          open={confirmingDiscard}
          onOpenChange={setConfirmingDiscard}
          title={t('discard.title')}
          description={t('discard.description')}
          confirmLabel={t('discard.confirm')}
          cancelLabel={t('discard.keep')}
          destructive
          onConfirm={close}
        />
      </DialogContent>
    </Dialog>
  );
}
