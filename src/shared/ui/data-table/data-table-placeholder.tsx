import type { ReactNode } from 'react';

import { Skeleton } from '@/shared/ui/skeleton';
import { TableCell, TableRow } from '@/shared/ui/table';

const MAX_SKELETON_ROWS = 10;

export function DataTableSkeletonRows({ columns, rows }: { columns: number; rows: number }) {
  return Array.from({ length: Math.min(rows, MAX_SKELETON_ROWS) }, (_, row) => (
    <TableRow key={row} data-testid="data-table-skeleton">
      {Array.from({ length: columns }, (_, column) => (
        <TableCell key={column}>
          <Skeleton className="h-5 w-full max-w-40" />
        </TableCell>
      ))}
    </TableRow>
  ));
}

/** Một dòng chiếm cả bảng, dùng cho trạng thái rỗng và lỗi. */
export function DataTableMessageRow({
  columns,
  children,
}: {
  columns: number;
  children: ReactNode;
}) {
  return (
    <TableRow className="hover:bg-transparent">
      <TableCell colSpan={columns} className="whitespace-normal">
        {children}
      </TableCell>
    </TableRow>
  );
}
