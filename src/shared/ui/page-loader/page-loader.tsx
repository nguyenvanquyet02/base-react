import { useTranslation } from 'react-i18next';

import { cn } from '@/shared/lib/utils';
import { Spinner } from '@/shared/ui/spinner';

export function PageLoader({ className }: { className?: string }) {
  const { t } = useTranslation();

  return (
    <div className={cn('flex min-h-40 flex-1 items-center justify-center', className)}>
      <Spinner className="size-6 text-muted-foreground" aria-label={t('states.loading')} />
    </div>
  );
}
