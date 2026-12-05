import { useState } from 'react';

import type { PageSize } from '@/shared/config';
import type { TableSort } from '@/shared/lib/url-state';

export type DemoRow = { id: string; name: string; quantity: number };

const ROWS: DemoRow[] = Array.from({ length: 23 }, (_, index) => ({
  id: String(index + 1),
  name: `#${String(index + 1).padStart(2, '0')}`,
  quantity: ((index * 7) % 23) + 1,
}));

/**
 * Đóng vai server cho bảng mẫu. State nằm trong component vì đây chỉ là demo; trang thật giữ
 * trên URL bằng `useTableSearch`.
 */
export function useDemoTable() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<PageSize>(10);
  const [sort, setSort] = useState<TableSort | undefined>();

  const direction = sort?.order === 'desc' ? -1 : 1;
  const sorted = sort ? [...ROWS].sort((a, b) => (a.quantity - b.quantity) * direction) : ROWS;

  return {
    rows: sorted.slice((page - 1) * pageSize, page * pageSize),
    sort,
    setSort: (next: TableSort | undefined) => {
      setPage(1);
      setSort(next);
    },
    pagination: {
      page,
      pageSize,
      total: ROWS.length,
      onPageChange: setPage,
      onPageSizeChange: (next: PageSize) => {
        setPage(1);
        setPageSize(next);
      },
    },
  };
}
