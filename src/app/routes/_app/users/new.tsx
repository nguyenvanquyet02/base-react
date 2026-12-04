import { createFileRoute } from '@tanstack/react-router';
import i18n from 'i18next';

import { UserNewPage } from '@/pages/user-new';

export const Route = createFileRoute('/_app/users/new')({
  staticData: { permission: 'user.create', title: () => i18n.t('userNew:title') },
  component: UserNewPage,
});
