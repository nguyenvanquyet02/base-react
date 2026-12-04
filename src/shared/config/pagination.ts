export const PAGE_SIZES = [10, 20, 50, 100] as const;
export type PageSize = (typeof PAGE_SIZES)[number];
export const DEFAULT_PAGE_SIZE: PageSize = 20;

/** Độ dài tối đa của từ khoá tìm kiếm, khớp với `q.maxLength` trong openapi.yaml. */
export const SEARCH_MAX_LENGTH = 100;
