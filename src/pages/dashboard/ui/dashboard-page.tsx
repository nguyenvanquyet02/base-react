import { LayoutDashboardIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Card } from '@/shared/ui/card';
import { PageHeader } from '@/shared/ui/page-header';
import { StatusView } from '@/shared/ui/status-view';

export function DashboardPage() {
  const { t } = useTranslation('dashboard');

  return (
    <>
      <PageHeader title={t('title')} description={t('description')} />
      <Card>
        <StatusView
          icon={<LayoutDashboardIcon />}
          title={t('emptyTitle')}
          description={t('emptyDescription')}
        />
      </Card>
    </>
  );
}
