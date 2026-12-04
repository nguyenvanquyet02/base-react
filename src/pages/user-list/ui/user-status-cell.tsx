import { useTranslation } from 'react-i18next';

import { useCan } from '@/entities/session';
import { type User, UserStatusBadge } from '@/entities/user';

import { Switch } from '@/shared/ui/switch';

import { useToggleUserStatus } from '../model/use-toggle-user-status';

/** Có quyền sửa thì thêm công tắc bật/tắt cạnh nhãn trạng thái. */
export function UserStatusCell({ user }: { user: User }) {
  const { t } = useTranslation('userList');
  const canUpdate = useCan('user.update');
  const toggle = useToggleUserStatus(user);

  return (
    <div className="flex items-center gap-2">
      {canUpdate ? (
        <Switch
          aria-label={t('toggleStatus', { name: user.name })}
          checked={user.status === 'active'}
          disabled={toggle.isPending}
          onCheckedChange={(checked) => {
            toggle.mutate(checked ? 'active' : 'inactive');
          }}
        />
      ) : null}
      <UserStatusBadge status={user.status} />
    </div>
  );
}
