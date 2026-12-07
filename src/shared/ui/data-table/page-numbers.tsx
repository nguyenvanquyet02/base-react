import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/shared/ui/button';

import { getPageItems } from './get-page-items';

type PageNumbersProps = {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
};

export function PageNumbers({ page, pageCount, onPageChange }: PageNumbersProps) {
  const { t } = useTranslation('dataTable');

  return (
    <div className="flex flex-wrap items-center gap-1">
      <span className="sr-only">{t('pagination.page', { page, pageCount })}</span>
      <Button
        type="button"
        variant="outline"
        size="icon-sm"
        aria-label={t('pagination.previous')}
        disabled={page <= 1}
        onClick={() => {
          onPageChange(page - 1);
        }}
      >
        <ChevronLeftIcon />
      </Button>
      {getPageItems(page, pageCount).map((item) =>
        typeof item === 'number' ? (
          <Button
            key={item}
            type="button"
            variant={item === page ? 'default' : 'outline'}
            size="sm"
            className="min-w-7 tabular-nums"
            aria-label={t('pagination.goTo', { page: item })}
            aria-current={item === page ? 'page' : undefined}
            onClick={() => {
              if (item !== page) onPageChange(item);
            }}
          >
            {item}
          </Button>
        ) : (
          <span key={item} aria-hidden className="px-1 text-muted-foreground">
            …
          </span>
        ),
      )}
      <Button
        type="button"
        variant="outline"
        size="icon-sm"
        aria-label={t('pagination.next')}
        disabled={page >= pageCount}
        onClick={() => {
          onPageChange(page + 1);
        }}
      >
        <ChevronRightIcon />
      </Button>
    </div>
  );
}
