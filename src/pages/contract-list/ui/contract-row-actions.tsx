import { type ReactNode, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { BanIcon, CheckIcon, EyeIcon, PencilIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { ApproveContractDialog, CancelContractDialog } from '@/features/contract-actions';

import {
  canApproveContract,
  canCancelContract,
  type Contract,
  isContractEditable,
} from '@/entities/contract';
import { Can } from '@/entities/session';

import { Button } from '@/shared/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/shared/ui/tooltip';

type OpenDialog = 'approve' | 'cancel' | null;

function ActionTooltip({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

/** Hiển thị toàn bộ thao tác hợp lệ theo quyền và trạng thái của hợp đồng trên từng dòng. */
export function ContractRowActions({ contract }: { contract: Contract }) {
  const { t } = useTranslation(['contractDetail', 'common']);
  const [dialog, setDialog] = useState<OpenDialog>(null);
  const close = () => {
    setDialog(null);
  };

  const viewLabel = t('contractDetail:title');
  const editLabel = t('common:actions.edit');
  const approveLabel = t('contractDetail:approve.action');
  const cancelLabel = t('contractDetail:cancel.action');

  return (
    <div className="flex items-center justify-start gap-1">
      <ActionTooltip label={viewLabel}>
        <Button asChild variant="ghost" size="icon-sm">
          <Link
            to="/contracts/$contractId"
            params={{ contractId: contract.id }}
            aria-label={viewLabel}
          >
            <EyeIcon />
          </Link>
        </Button>
      </ActionTooltip>
      {isContractEditable(contract) ? (
        <Can permission="contract.update">
          <ActionTooltip label={editLabel}>
            <Button asChild variant="ghost" size="icon-sm">
              <Link
                to="/contracts/$contractId/edit"
                params={{ contractId: contract.id }}
                aria-label={editLabel}
              >
                <PencilIcon />
              </Link>
            </Button>
          </ActionTooltip>
        </Can>
      ) : null}
      {canApproveContract(contract) ? (
        <Can permission="contract.approve">
          <ActionTooltip label={approveLabel}>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={approveLabel}
              onClick={() => {
                setDialog('approve');
              }}
            >
              <CheckIcon />
            </Button>
          </ActionTooltip>
        </Can>
      ) : null}
      {canCancelContract(contract) ? (
        <Can permission="contract.cancel">
          <ActionTooltip label={cancelLabel}>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={cancelLabel}
              onClick={() => {
                setDialog('cancel');
              }}
            >
              <BanIcon />
            </Button>
          </ActionTooltip>
        </Can>
      ) : null}
      <ApproveContractDialog contract={contract} open={dialog === 'approve'} onClose={close} />
      <CancelContractDialog contract={contract} open={dialog === 'cancel'} onClose={close} />
    </div>
  );
}
