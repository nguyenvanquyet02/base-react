import { useTranslation } from 'react-i18next';

import type { Contract } from '@/entities/contract';

import { ConfirmDialog } from '@/shared/ui/confirm-dialog';

import { useApproveContract } from '../model/use-approve-contract';

type ApproveContractDialogProps = {
  contract: Contract;
  open: boolean;
  onClose: () => void;
};

export function ApproveContractDialog({ contract, open, onClose }: ApproveContractDialogProps) {
  const { t } = useTranslation(['contractDetail', 'common']);
  const approve = useApproveContract();

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
      title={t('contractDetail:approve.title')}
      description={t('contractDetail:approve.description', { code: contract.code })}
      confirmLabel={t('contractDetail:approve.confirm')}
      cancelLabel={t('common:actions.close')}
      pending={approve.isPending}
      onConfirm={() => {
        approve.mutate(contract, { onSettled: onClose });
      }}
    />
  );
}
