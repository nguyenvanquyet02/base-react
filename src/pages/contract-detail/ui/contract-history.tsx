import { useTranslation } from 'react-i18next';

import type { Contract } from '@/entities/contract';

import { formatDateTime } from '@/shared/lib/format';

import { DescriptionList, type DescriptionRow } from './description-list';

/** Ai làm gì, lúc nào. Chỉ hiện những mốc đã xảy ra. */
export function ContractHistory({ contract }: { contract: Contract }) {
  const { t } = useTranslation('contractDetail');
  const { createdAt, updatedAt, approvedAt, approvedBy, cancelledAt, cancelledBy } = contract;
  const byAt = (at: Date, by: string | null) =>
    t('history.byAt', { by: by ?? t('none'), at: formatDateTime(at) });

  const rows: DescriptionRow[] = [
    [t('history.created'), formatDateTime(createdAt)],
    [t('history.updated'), formatDateTime(updatedAt)],
  ];
  if (approvedAt) rows.push([t('history.approved'), byAt(approvedAt, approvedBy)]);
  if (cancelledAt) {
    rows.push([t('history.cancelled'), byAt(cancelledAt, cancelledBy)]);
    rows.push([t('history.cancelReason'), contract.cancelReason ?? t('none')]);
  }

  return <DescriptionList rows={rows} />;
}
