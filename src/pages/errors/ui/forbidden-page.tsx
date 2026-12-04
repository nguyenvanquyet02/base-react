import { ShieldAlertIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { StatusView } from '@/shared/ui/status-view';

import { HomeLinkButton } from './home-link-button';

export function ForbiddenPage() {
  const { t } = useTranslation('errorPages');

  return (
    <StatusView
      className="flex-1"
      icon={<ShieldAlertIcon />}
      title={t('forbidden.title')}
      description={t('forbidden.description')}
      action={<HomeLinkButton />}
    />
  );
}
