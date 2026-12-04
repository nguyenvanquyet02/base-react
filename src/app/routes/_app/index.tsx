import { createFileRoute } from '@tanstack/react-router';
import i18n from 'i18next';

import { DashboardPage } from '@/pages/dashboard';

export const Route = createFileRoute('/_app/')({
  staticData: { title: () => i18n.t('dashboard:title') },
  component: DashboardPage,
});
