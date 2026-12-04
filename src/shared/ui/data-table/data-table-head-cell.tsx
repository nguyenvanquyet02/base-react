import { ArrowDownIcon, ArrowUpIcon, ChevronsUpDownIcon } from 'lucide-react';
import type { ReactNode } from 'react';

import type { SortOrder } from '@/shared/lib/url-state';
import { Button } from '@/shared/ui/button';
import { TableHead } from '@/shared/ui/table';

type DataTableHeadCellProps = {
  children: ReactNode;
  sortable: boolean;
  sorted: SortOrder | false;
  onToggleSort: ((event: unknown) => void) | undefined;
  className?: string | undefined;
};

const ARIA_SORT = { asc: 'ascending', desc: 'descending' } as const;

export function DataTableHeadCell({
  children,
  sortable,
  sorted,
  onToggleSort,
  className,
}: DataTableHeadCellProps) {
  if (!sortable) return <TableHead className={className}>{children}</TableHead>;

  const Icon = sorted === 'asc' ? ArrowUpIcon : sorted === 'desc' ? ArrowDownIcon : null;

  return (
    <TableHead className={className} aria-sort={sorted ? ARIA_SORT[sorted] : 'none'}>
      <Button type="button" variant="ghost" size="sm" className="-ml-2.5" onClick={onToggleSort}>
        {children}
        {Icon ? <Icon aria-hidden /> : <ChevronsUpDownIcon aria-hidden className="opacity-50" />}
      </Button>
    </TableHead>
  );
}
