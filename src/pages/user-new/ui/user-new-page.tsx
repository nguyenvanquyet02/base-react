import { useNavigate } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { UserForm } from '@/features/user-upsert';

import { Card, CardContent } from '@/shared/ui/card';
import { PageHeader } from '@/shared/ui/page-header';

export function UserNewPage() {
  const { t } = useTranslation('userNew');
  const navigate = useNavigate();

  return (
    <>
      <PageHeader title={t('title')} description={t('description')} />
      <Card className="max-w-xl">
        <CardContent>
          <UserForm
            // replace: Back từ trang chi tiết không quay lại form đã gửi
            onSaved={(user) =>
              void navigate({ to: '/users/$userId', params: { userId: user.id }, replace: true })
            }
            onCancel={() => void navigate({ to: '/users' })}
          />
        </CardContent>
      </Card>
    </>
  );
}
