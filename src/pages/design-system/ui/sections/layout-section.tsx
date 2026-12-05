import { InboxIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { BackButton } from '@/shared/ui/back-button';
import { Button } from '@/shared/ui/button';
import { PageHeader } from '@/shared/ui/page-header';
import { PageLoader } from '@/shared/ui/page-loader';
import { Skeleton } from '@/shared/ui/skeleton';
import { Spinner } from '@/shared/ui/spinner';
import { StatusView } from '@/shared/ui/status-view';

import { Demo, Section } from '../showcase';

export function LayoutSection() {
  const { t } = useTranslation('designSystem');

  return (
    <Section id="layout">
      <Demo id="pageHeader" wide>
        <div className="w-full">
          <PageHeader
            title={t('sample.heading')}
            description={t('sample.content')}
            actions={<Button>{t('sample.add')}</Button>}
          />
        </div>
      </Demo>
      <Demo id="backButton">
        <BackButton onClick={() => undefined} />
      </Demo>
      <Demo id="statusView">
        <StatusView
          className="w-full"
          icon={<InboxIcon />}
          title={t('sample.emptyTitle')}
          description={t('sample.content')}
          action={<Button variant="outline">{t('sample.add')}</Button>}
        />
      </Demo>
      <Demo id="pageLoader">
        <PageLoader className="w-full" />
      </Demo>
      <Demo id="spinner">
        <Spinner />
        <Spinner className="size-6 text-muted-foreground" />
      </Demo>
      <Demo id="skeleton">
        <div className="flex w-full flex-col gap-2">
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-20 w-full" />
        </div>
      </Demo>
      <Demo id="sidebar" />
    </Section>
  );
}
