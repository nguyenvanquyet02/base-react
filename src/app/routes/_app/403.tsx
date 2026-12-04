import { createFileRoute } from '@tanstack/react-router';
import i18n from 'i18next';

import { ForbiddenPage } from '@/pages/errors';

export const Route = createFileRoute('/_app/403')({
  staticData: { title: () => i18n.t('errorPages:forbidden.title') },
  component: ForbiddenPage,
});
