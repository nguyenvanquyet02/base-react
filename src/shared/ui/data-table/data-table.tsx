import { type RowData, type SortingState, type Updater, useTable } from '@tanstack/react-table';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import type { TableSort } from '@/shared/lib/url-state';
import { cn } from '@/shared/lib/utils';
import { Button } from '@/shared/ui/button';
import { StatusView } from '@/shared/ui/status-view';
import { Table, TableBody, TableCell, TableHeader, TableRow } from '@/shared/ui/table';

import { DataTableHeadCell } from './data-table-head-cell';
import { DataTablePagination, type DataTablePaginationProps } from './data-table-pagination';
import { DataTableMessageRow, DataTableSkeletonRows } from './data-table-placeholder';
import { type DataTableColumns, dataTableFeatures } from './features';

type DataTableProps<TData extends RowData> = {
  /** Tên bảng cho trình đọc màn hình */
  label: string;
  columns: DataTableColumns<TData>;
  /** `undefined` khi chưa có dữ liệu: đang tải hoặc lỗi */
  data: TData[] | undefined;
  getRowId: (row: TData) => string;
  isFetching?: boolean;
  isError?: boolean;
  onRetry?: () => void;
  sort?: TableSort | undefined;
  onSortChange?: (sort: TableSort | undefined) => void;
  /** Phân trang phía server. `total` chưa có thì ẩn thanh phân trang. */
  pagination?: Omit<DataTablePaginationProps, 'total'> & { total: number | undefined };
  emptyState?: ReactNode;
  onRowClick?: (row: TData) => void;
};

const SKELETON_ROWS = 5;

const NO_ROWS: never[] = [];

/**
 * Bảng cho dữ liệu mà server đã lọc, sort và phân trang. Component không giữ state: trang
 * truyền trạng thái từ URL vào và nhận thay đổi qua callback.
 */
export function DataTable<TData extends RowData>({
  label,
  columns,
  data,
  getRowId,
  isFetching = false,
  isError = false,
  onRetry,
  sort,
  onSortChange,
  pagination,
  emptyState,
  onRowClick,
}: DataTableProps<TData>) {
  const { t } = useTranslation(['dataTable', 'common']);
  const sorting: SortingState = sort ? [{ id: sort.by, desc: sort.order === 'desc' }] : [];

  const table = useTable({
    features: dataTableFeatures,
    columns,
    data: data ?? NO_ROWS,
    getRowId,
    defaultColumn: { enableSorting: false },
    manualSorting: true,
    enableMultiSort: false,
    sortDescFirst: false,
    state: { sorting },
    onSortingChange: (updater: Updater<SortingState>) => {
      const [first] = typeof updater === 'function' ? updater(sorting) : updater;
      onSortChange?.(first ? { by: first.id, order: first.desc ? 'desc' : 'asc' } : undefined);
    },
  });

  const columnCount = table.getAllLeafColumns().length;
  const hasData = data !== undefined;
  const refreshing = hasData && isFetching;

  const renderBody = () => {
    if (!hasData && isError) {
      return (
        <DataTableMessageRow columns={columnCount}>
          <StatusView
            title={t('dataTable:loadError')}
            action={
              onRetry ? <Button onClick={onRetry}>{t('common:actions.retry')}</Button> : undefined
            }
          />
        </DataTableMessageRow>
      );
    }
    if (!hasData) return <DataTableSkeletonRows columns={columnCount} rows={SKELETON_ROWS} />;
    if (data.length === 0) {
      return (
        <DataTableMessageRow columns={columnCount}>
          {emptyState ?? <StatusView title={t('common:states.empty')} />}
        </DataTableMessageRow>
      );
    }
    return table.getRowModel().rows.map((row) => (
      <TableRow
        key={row.id}
        className={onRowClick ? 'cursor-pointer' : undefined}
        onClick={
          onRowClick
            ? (e) => {
                if (
                  e.target instanceof Element &&
                  e.target.closest('a, button, [role="button"], input, select, textarea')
                ) {
                  return;
                }
                onRowClick(row.original);
              }
            : undefined
        }
      >
        {row.getAllCells().map((cell) => (
          <TableCell key={cell.id} className={cell.column.columnDef.meta?.className}>
            <table.FlexRender cell={cell} />
          </TableCell>
        ))}
      </TableRow>
    ));
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="relative overflow-hidden rounded-lg border">
        {refreshing ? (
          <div aria-hidden className="absolute inset-x-0 top-0 h-0.5 animate-pulse bg-primary" />
        ) : null}
        <Table aria-label={label} aria-busy={isFetching}>
          <TableHeader>
            {table.getHeaderGroups().map((group) => (
              <TableRow key={group.id} className="hover:bg-transparent">
                {group.headers.map((header) => (
                  <DataTableHeadCell
                    key={header.id}
                    sortable={onSortChange !== undefined && header.column.getCanSort()}
                    sorted={header.column.getIsSorted()}
                    onToggleSort={header.column.getToggleSortingHandler()}
                    className={header.column.columnDef.meta?.className}
                  >
                    {header.isPlaceholder ? null : <table.FlexRender header={header} />}
                  </DataTableHeadCell>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          {/* Giữ dữ liệu cũ và làm mờ trong lúc tải trang hoặc bộ lọc mới */}
          <TableBody className={cn('transition-opacity', refreshing && 'opacity-60')}>
            {renderBody()}
          </TableBody>
        </Table>
      </div>
      {pagination?.total !== undefined ? (
        <DataTablePagination {...pagination} total={pagination.total} />
      ) : null}
    </div>
  );
}
