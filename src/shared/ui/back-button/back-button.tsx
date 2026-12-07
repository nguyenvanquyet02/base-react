import { ChevronLeftIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/shared/ui/button';

export function BackButton({ onClick }: { onClick: () => void }) {
  const { t } = useTranslation('common');

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      aria-label={t('actions.back')}
      onClick={onClick}
    >
      <ChevronLeftIcon />
    </Button>
  );
}
