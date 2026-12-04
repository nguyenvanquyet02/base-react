import { useEffect, useEffectEvent } from 'react';

import type { PageSize } from '@/shared/config';

import { getPageCount } from './page-count';
import type { TableSearch, TableSort } from './table-search';

type NavigateOptions = { replace?: boolean };

type UseTableSearchOptions<TSearch extends TableSearch> = {
  /** Search params đã được route validate */
  search: TSearch;
  /** `navigate` của route hiện tại */
  navigate: (options: { search: (previous: TSearch) => TSearch; replace?: boolean }) => unknown;
  /**
   * Tổng số bản ghi khớp bộ lọc hiện tại. Truyền `undefined` khi chưa có hoặc đang giữ dữ
   * liệu của bộ lọc cũ (`isPlaceholderData`).
   */
  total?: number | undefined;
};

type FilterKeys<TSearch> = Exclude<keyof TSearch, 'page' | 'pageSize' | 'sortBy' | 'sortOrder'>;

/**
 * Đọc và ghi trạng thái bảng (phân trang, sort, filter) trên URL. URL là nơi lưu duy nhất,
 * hook không giữ state riêng. Đổi filter, sort hoặc số dòng thì quay về trang 1.
 */
export function useTableSearch<TSearch extends TableSearch>({
  search,
  navigate,
  total,
}: UseTableSearchOptions<TSearch>) {
  const patch = (changes: Partial<TableSearch> | Partial<TSearch>, options?: NavigateOptions) => {
    void navigate({
      search: (previous) => ({ ...previous, ...changes }),
      ...options,
    });
  };

  // Trang vượt quá trang cuối (xoá bản ghi cuối của trang, URL cũ): lùi về trang cuối
  const lastPage = total === undefined ? undefined : getPageCount(total, search.pageSize);
  const overflowTarget = lastPage !== undefined && search.page > lastPage ? lastPage : undefined;
  const moveToPage = useEffectEvent((page: number) => {
    patch({ page }, { replace: true });
  });
  useEffect(() => {
    if (overflowTarget !== undefined) moveToPage(overflowTarget);
  }, [overflowTarget]);

  const sort: TableSort | undefined = search.sortBy
    ? { by: search.sortBy, order: search.sortOrder ?? 'asc' }
    : undefined;

  return {
    page: search.page,
    pageSize: search.pageSize,
    keyword: search.q,
    sort,
    setPage: (page: number) => {
      patch({ page });
    },
    setPageSize: (pageSize: PageSize) => {
      patch({ page: 1, pageSize });
    },
    setSort: (next: TableSort | undefined) => {
      patch({ page: 1, sortBy: next?.by, sortOrder: next?.order });
    },
    /** Gõ từ khoá thay thế entry hiện tại để nút Back không đi qua từng lần gõ. */
    setKeyword: (keyword: string) => {
      patch({ page: 1, q: keyword || undefined }, { replace: true });
    },
    setFilter: (filters: Partial<Pick<TSearch, FilterKeys<TSearch>>>) => {
      patch({ ...filters, page: 1 });
    },
    /** Bỏ mọi từ khoá, filter và sort; giữ số dòng mỗi trang. */
    resetFilters: () => {
      void navigate({
        search: (previous) => ({ page: 1, pageSize: previous.pageSize }) as TSearch,
      });
    },
  };
}
