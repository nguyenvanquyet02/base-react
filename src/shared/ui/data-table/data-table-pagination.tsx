import { useId } from 'react';
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsLeftIcon,
  ChevronsRightIcon,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { PAGE_SIZES, type PageSize } from '@/shared/config';
import { getPageCount } from '@/shared/lib/url-state';
import { Button } from '@/shared/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select';

export type DataTablePaginationProps = {
  page: number;
  pageSize: PageSize;
  total: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: PageSize) => void;
};

export function DataTablePagination({
  page,
  pageSize,
  total,
  onPageChange,
  onPageSizeChange,
}: DataTablePaginationProps) {
  const { t } = useTranslation('dataTable');
  const sizeLabelId = useId();
  const pageCount = getPageCount(total, pageSize);
  const from = total === 0 ? 0 : Math.min((page - 1) * pageSize + 1, total);
  const to = Math.min(page * pageSize, total);

  const buttons = [
    { label: t('pagination.first'), icon: ChevronsLeftIcon, target: 1, disabled: page <= 1 },
    {
      label: t('pagination.previous'),
      icon: ChevronLeftIcon,
      target: page - 1,
      disabled: page <= 1,
    },
    {
      label: t('pagination.next'),
      icon: ChevronRightIcon,
      target: page + 1,
      disabled: page >= pageCount,
    },
    {
      label: t('pagination.last'),
      icon: ChevronsRightIcon,
      target: pageCount,
      disabled: page >= pageCount,
    },
  ];

  return (
    <nav
      aria-label={t('pagination.label')}
      className="flex flex-wrap items-center justify-between gap-3 text-sm"
    >
      <p className="text-muted-foreground">{t('pagination.range', { from, to, total })}</p>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <div className="flex items-center gap-2">
          <span id={sizeLabelId}>{t('pagination.rowsPerPage')}</span>
          <Select
            value={String(pageSize)}
            onValueChange={(value) => {
              const next = PAGE_SIZES.find((size) => String(size) === value);
              if (next) onPageSizeChange(next);
            }}
          >
            <SelectTrigger size="sm" aria-labelledby={sizeLabelId}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent position="popper">
              {PAGE_SIZES.map((size) => (
                <SelectItem key={size} value={String(size)}>
                  {size}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center gap-1">
          <span className="mr-2">{t('pagination.page', { page, pageCount })}</span>
          {buttons.map(({ label, icon: Icon, target, disabled }) => (
            <Button
              key={label}
              type="button"
              variant="outline"
              size="icon-sm"
              aria-label={label}
              disabled={disabled}
              onClick={() => {
                onPageChange(target);
              }}
            >
              <Icon />
            </Button>
          ))}
        </div>
      </div>
    </nav>
  );
}
