import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { ROUTES } from '@/shared/config';
import { Button } from '@/shared/ui/button';

export function HomeLinkButton() {
  const { t } = useTranslation();

  return (
    <Button asChild variant="outline">
      <Link to={ROUTES.home}>{t('actions.goHome')}</Link>
    </Button>
  );
}
