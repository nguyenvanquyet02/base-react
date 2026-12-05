import { useMutation } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { type Contract, contractApi } from '@/entities/contract';

import { useSyncContract } from './use-sync-contract';

/** Lỗi do toast chung hiển thị. */
export function useApproveContract() {
  const { t } = useTranslation('contractDetail');
  const sync = useSyncContract();

  return useMutation({
    mutationFn: (contract: Contract) => contractApi.approve(contract.id),
    onSuccess: async (saved) => {
      await sync.saved(saved);
      toast.success(t('approve.done'));
    },
    onError: (_error, contract) => sync.stale(contract.id),
  });
}
