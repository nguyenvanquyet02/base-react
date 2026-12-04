import * as z from 'zod';

import { DEFAULT_PAGE_SIZE, PAGE_SIZES, type PageSize, SEARCH_MAX_LENGTH } from '@/shared/config';

export type SortOrder = 'asc' | 'desc';

export type TableSort = { by: string; order: SortOrder };

/** Phần search params mà mọi trang danh sách đều có. */
export type TableSearch = {
  page: number;
  pageSize: PageSize;
  q?: string | undefined;
  sortBy?: string | undefined;
  sortOrder?: SortOrder | undefined;
};

/**
 * Từ khoá tìm kiếm trên URL. TanStack Router đọc `?q=123` thành số và `?q=true` thành
 * boolean, nên phải đổi về chuỗi. Chuỗi rỗng coi như không tìm kiếm.
 */
export const searchTextParam = z
  .union([z.string(), z.number(), z.boolean()])
  .transform((value) => String(value).trim())
  .pipe(
    z
      .string()
      .max(SEARCH_MAX_LENGTH)
      .transform((value) => (value === '' ? undefined : value)),
  )
  .optional()
  .catch(undefined);

/**
 * Trải vào `z.object` của từng trang, rồi khai báo thêm `sortBy` (enum theo entity) và
 * các filter riêng. Giá trị sai trên URL luôn rơi về mặc định thay vì làm hỏng trang.
 */
export const tableSearchShape = {
  page: z.number().int().min(1).default(1).catch(1),
  pageSize: z.literal(PAGE_SIZES).default(DEFAULT_PAGE_SIZE).catch(DEFAULT_PAGE_SIZE),
  q: searchTextParam,
  sortOrder: z.enum(['asc', 'desc']).optional().catch(undefined),
};

/** Dùng với `stripSearchParams` để URL không hiện giá trị mặc định. */
export const tableSearchDefaults = { page: 1 as number, pageSize: DEFAULT_PAGE_SIZE };
