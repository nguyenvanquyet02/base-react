import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { BanIcon, CheckIcon, PencilIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import {
  canApproveContract,
  canCancelContract,
  type Contract,
  isContractEditable,
} from '@/entities/contract';
import { Can } from '@/entities/session';

import { Button } from '@/shared/ui/button';

import { ApproveContractDialog } from './approve-contract-dialog';
import { CancelContractDialog } from './cancel-contract-dialog';

type OpenDialog = 'approve' | 'cancel' | null;

/** Mỗi nút chỉ hiện khi vừa có quyền vừa đúng trạng thái. */
export function ContractActions({ contract }: { contract: Contract }) {
  const { t } = useTranslation(['contractDetail', 'common']);
  const [dialog, setDialog] = useState<OpenDialog>(null);
  const close = () => {
    setDialog(null);
  };

  return (
    <>
      {isContractEditable(contract) ? (
        <Can permission="contract.update">
          <Button asChild variant="outline">
            <Link to="/contracts/$contractId/edit" params={{ contractId: contract.id }}>
              <PencilIcon />
              {t('common:actions.edit')}
            </Link>
          </Button>
        </Can>
      ) : null}
      {canApproveContract(contract) ? (
        <Can permission="contract.approve">
          <Button
            type="button"
            onClick={() => {
              setDialog('approve');
            }}
          >
            <CheckIcon />
            {t('contractDetail:approve.action')}
          </Button>
        </Can>
      ) : null}
      {canCancelContract(contract) ? (
        <Can permission="contract.cancel">
          <Button
            type="button"
            variant="destructive"
            onClick={() => {
              setDialog('cancel');
            }}
          >
            <BanIcon />
            {t('contractDetail:cancel.action')}
          </Button>
        </Can>
      ) : null}
      <ApproveContractDialog contract={contract} open={dialog === 'approve'} onClose={close} />
      <CancelContractDialog contract={contract} open={dialog === 'cancel'} onClose={close} />
    </>
  );
}
