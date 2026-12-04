import { createFileRoute } from '@tanstack/react-router';
import i18n from 'i18next';

import { LoginPage, loginSearchSchema } from '@/pages/login';

import { redirectIfSignedIn } from '../../setup/route-guards';

export const Route = createFileRoute('/_auth/login')({
  validateSearch: loginSearchSchema,
  beforeLoad: ({ search }) => {
    redirectIfSignedIn(search.redirect);
  },
  staticData: { title: () => i18n.t('auth:login.title') },
  component: LoginPage,
});
