import { getRouteApi, useRouter } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { LoginForm } from '@/features/auth';

import { env, ROUTES } from '@/shared/config';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card';

import { DemoAccounts } from './demo-accounts';

const routeApi = getRouteApi('/_auth/login');

export function LoginPage() {
  const { t } = useTranslation('auth');
  const { redirect } = routeApi.useSearch();
  const router = useRouter();

  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <p className="text-center font-heading text-lg font-semibold">{env.APP_NAME}</p>
      <Card>
        <CardHeader>
          <CardTitle>
            <h1>{t('login.title')}</h1>
          </CardTitle>
          <CardDescription>{t('login.description')}</CardDescription>
        </CardHeader>
        <CardContent>
          <LoginForm
            onSuccess={() => {
              router.history.replace(redirect ?? ROUTES.home);
            }}
          />
        </CardContent>
      </Card>
      <DemoAccounts />
    </div>
  );
}
