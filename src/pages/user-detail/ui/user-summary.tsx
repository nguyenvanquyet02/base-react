import { useTranslation } from 'react-i18next';

import type { User } from '@/entities/user';

import { formatDateTime } from '@/shared/lib/format';

/** Thông tin chỉ đọc, dành cho người không có quyền sửa. */
export function UserSummary({ user }: { user: User }) {
  const { t } = useTranslation('user');
  const rows = [
    [t('fields.name'), user.name],
    [t('fields.email'), user.email],
    [t('fields.role'), t(`roles.${user.role}`)],
    [t('fields.status'), t(`statuses.${user.status}`)],
    [t('fields.createdAt'), formatDateTime(user.createdAt)],
    [t('fields.updatedAt'), formatDateTime(user.updatedAt)],
  ];

  return (
    <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-[max-content_1fr]">
      {rows.map(([label, value]) => (
        <div key={label} className="contents">
          <dt className="text-muted-foreground">{label}</dt>
          <dd className="break-words">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
