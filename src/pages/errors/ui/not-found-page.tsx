import { FileQuestionIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { StatusView } from '@/shared/ui/status-view';

import { HomeLinkButton } from './home-link-button';

export function NotFoundPage() {
  const { t } = useTranslation('errorPages');

  return (
    <StatusView
      className="flex-1"
      icon={<FileQuestionIcon />}
      title={t('notFound.title')}
      description={t('notFound.description')}
      action={<HomeLinkButton />}
    />
  );
}
