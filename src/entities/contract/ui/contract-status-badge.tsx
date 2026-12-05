import { useTranslation } from 'react-i18next';

import { Badge } from '@/shared/ui/badge';

import type { ContractStatus } from '../model/types';

const VARIANTS = {
  pending: 'outline',
  approved: 'default',
  cancelled: 'destructive',
} as const satisfies Record<ContractStatus, string>;

export function ContractStatusBadge({ status }: { status: ContractStatus }) {
  const { t } = useTranslation('contract');

  return <Badge variant={VARIANTS[status]}>{t(`statuses.${status}`)}</Badge>;
}
