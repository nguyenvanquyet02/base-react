import { useTranslation } from 'react-i18next';

import { Badge } from '@/shared/ui/badge';

import type { UserStatus } from '../model/types';

export function UserStatusBadge({ status }: { status: UserStatus }) {
  const { t } = useTranslation('user');

  return (
    <Badge variant={status === 'active' ? 'default' : 'outline'}>{t(`statuses.${status}`)}</Badge>
  );
}
