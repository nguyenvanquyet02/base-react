import { TriangleAlertIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { getErrorMessage } from '@/shared/api';
import { Button } from '@/shared/ui/button';
import { StatusView } from '@/shared/ui/status-view';

import { HomeLinkButton } from './home-link-button';

type ServerErrorPageProps = {
  error: unknown;
  onRetry: () => void;
};

export function ServerErrorPage({ error, onRetry }: ServerErrorPageProps) {
  const { t } = useTranslation(['errorPages', 'common']);

  return (
    <StatusView
      className="flex-1"
      icon={<TriangleAlertIcon />}
      title={t('serverError.title')}
      description={getErrorMessage(error)}
      action={
        <>
          <Button onClick={onRetry}>{t('common:actions.retry')}</Button>
          <HomeLinkButton />
        </>
      }
    />
  );
}
