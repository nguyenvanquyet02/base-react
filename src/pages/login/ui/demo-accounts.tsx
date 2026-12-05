import { useTranslation } from 'react-i18next';

import { env } from '@/shared/config';

/** Gợi ý tài khoản mock cho dev mới. Bản production loại bỏ hoàn toàn. */
export function DemoAccounts() {
  const { t } = useTranslation('login');
  if (!import.meta.env.DEV || !env.ENABLE_MOCKS) return null;

  return (
    <div className="rounded-lg border border-dashed p-3 text-xs text-muted-foreground">
      <p className="font-medium">{t('demoTitle')}</p>
      <p>admin@example.com · staff@example.com · sales@example.com</p>
      <p>
        {t('demoPassword')}: <code>Password123</code>
      </p>
    </div>
  );
}
